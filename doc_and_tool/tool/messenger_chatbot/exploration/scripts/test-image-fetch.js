#!/usr/bin/env node
/**
 * test-image-fetch.js
 * Lấy ảnh từ Messenger Conversations API
 *   → tải về → enhance V1 (Denoise + Sharpen) → lưu metadata
 * Chạy: node exploration/scripts/test-image-fetch.js
 */

const fs     = require("node:fs/promises");
const path   = require("node:path");
const https  = require("node:https");
const { execFile } = require("node:child_process");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const PAGE_ID           = process.env.PAGE_ID || "";
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || "";
const GRAPH_VERSION     = process.env.GRAPH_API_VERSION || "v25.0";
const BASE              = `https://graph.facebook.com/${GRAPH_VERSION}`;

const OUT_DIR        = path.resolve(__dirname, "../data/images");
const ENHANCED_DIR   = path.resolve(__dirname, "../data/images_enhanced");
const DATA_FILE      = path.resolve(__dirname, "../data/image-fetch-results.json");
const ENHANCE_SCRIPT = path.resolve(__dirname, "enhance_v1.py");

const c = {
  reset: "\x1b[0m", bold: "\x1b[1m",
  green: "\x1b[32m", red: "\x1b[31m",
  yellow: "\x1b[33m", cyan: "\x1b[36m",
  dim: "\x1b[2m", blue: "\x1b[34m",
  magenta: "\x1b[35m",
};
const ok   = (s, d="") => console.log(`  ${c.green}✅ ${c.bold}${s}${c.reset}${d ? `  ${c.dim}${d}${c.reset}`:""}`);
const fail = (s, d="") => console.log(`  ${c.red}❌ ${c.bold}${s}${c.reset}${d ? `\n     ${c.dim}${d}${c.reset}`:""}`);
const info = (s, d="") => console.log(`  ${c.cyan}ℹ️  ${s}${c.reset}${d ? `: ${c.dim}${d}${c.reset}`:""}`);
const step = (n, s)    => console.log(`\n${c.bold}[${n}] ${s}${c.reset}`);

async function graphGet(endpoint, params = {}) {
  const url = new URL(`${BASE}${endpoint}`);
  url.searchParams.set("access_token", PAGE_ACCESS_TOKEN);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url.toString());
  const json = await res.json();
  return { ok: res.ok, status: res.status, json };
}

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    const get = (u, n = 0) => {
      if (n > 5) return reject(new Error("Too many redirects"));
      https.get(u, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location)
          return get(res.headers.location, n + 1);
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        const chunks = [];
        res.on("data", chunk => chunks.push(chunk));
        res.on("end",  () => resolve({ buffer: Buffer.concat(chunks), contentType: res.headers["content-type"] || "" }));
        res.on("error", reject);
      }).on("error", reject);
    };
    get(url);
  });
}

function extFromMime(mime) {
  if (mime.includes("jpeg") || mime.includes("jpg")) return ".jpg";
  if (mime.includes("png"))  return ".png";
  if (mime.includes("gif"))  return ".gif";
  return ".bin";
}

function enhanceImage(srcPath, outDir) {
  return new Promise((resolve) => {
    execFile("python3", [ENHANCE_SCRIPT, srcPath, outDir], (err, stdout) => {
      if (err) return resolve({ ok: false, error: err.message });
      try   { resolve({ ok: true, ...JSON.parse(stdout.trim()) }); }
      catch { resolve({ ok: false, error: "Cannot parse enhance output", stdout }); }
    });
  });
}

async function main() {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`${c.bold}${c.blue}  FETCH + ENHANCE — Messenger Images${c.reset}`);
  console.log(`  ${c.dim}${new Date().toLocaleString("vi-VN")}${c.reset}`);
  console.log("═".repeat(60));

  if (!PAGE_ID || !PAGE_ACCESS_TOKEN) {
    fail("Thiếu PAGE_ID hoặc PAGE_ACCESS_TOKEN trong .env"); process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(ENHANCED_DIR, { recursive: true });

  // ── Step 1 ────────────────────────────────────────────────
  step("1/5", "Lấy conversations từ Page");
  const convRes = await graphGet(`/${PAGE_ID}/conversations`, {
    fields: "messages{message,attachments,created_time,from}",
    limit: "5",
  });
  if (!convRes.ok) {
    fail("Không lấy được conversations", JSON.stringify(convRes.json?.error));
    process.exit(1);
  }
  const conversations = convRes.json.data || [];
  ok(`Tìm thấy ${conversations.length} conversation`);

  // ── Step 2 ────────────────────────────────────────────────
  step("2/5", "Tìm các tin nhắn có ảnh");
  const imageItems = [];
  for (const conv of conversations) {
    for (const msg of conv.messages?.data || []) {
      for (const att of msg.attachments?.data || []) {
        if (att.image_data) {
          imageItems.push({
            messageId: msg.id, attachmentId: att.id,
            mimeType: att.mime_type || "image/jpeg", name: att.name || att.id,
            size: att.size || null,
            width: att.image_data.width, height: att.image_data.height,
            url: att.image_data.url, previewUrl: att.image_data.preview_url || null,
            renderAsSticker: att.image_data.render_as_sticker || false,
            from: msg.from?.name || "unknown", fromId: msg.from?.id || null,
            createdTime: msg.created_time,
          });
        }
      }
    }
  }
  if (!imageItems.length) { fail("Không tìm thấy ảnh nào"); process.exit(1); }
  ok(`Tìm thấy ${imageItems.length} ảnh`);
  for (const img of imageItems)
    info(`  • ${img.name}`, `${img.width}×${img.height}  from: ${img.from}`);

  // ── Step 3: Tải gốc ──────────────────────────────────────
  step("3/5", "Tải ảnh gốc → exploration/data/images/");
  const results = [];
  for (const img of imageItems) {
    const shortId = img.attachmentId?.slice(-8) || Date.now().toString();
    process.stdout.write(`  ⬇️  ${img.name} (${img.width}×${img.height}) ... `);
    try {
      const { buffer, contentType } = await downloadBuffer(img.url);
      const filename = `${shortId}${extFromMime(contentType || img.mimeType)}`;
      const filepath = path.join(OUT_DIR, filename);
      await fs.writeFile(filepath, buffer);
      console.log(`${c.green}OK${c.reset}  →  ${filename}  (${(buffer.length/1024).toFixed(1)} KB)`);
      results.push({ ...img, downloaded: true, localFile: filename, localFilePath: filepath,
        downloadedAt: new Date().toISOString(), downloadedSizeBytes: buffer.length, enhanced: null });
    } catch (e) {
      console.log(`${c.red}FAILED${c.reset}  ${e.message}`);
      results.push({ ...img, downloaded: false, error: e.message, enhanced: null });
    }
  }

  // ── Step 4: Enhance V1 ───────────────────────────────────
  step("4/5", "Enhance V1 (Denoise + Sharpen) → exploration/data/images_enhanced/");
  for (const item of results.filter(r => r.downloaded)) {
    process.stdout.write(`  ✨ ${item.localFile} ... `);
    const er = await enhanceImage(item.localFilePath, ENHANCED_DIR);
    if (er.ok) {
      item.enhanced = { file: er.file, sizeKB: er.sizeKB,
        sharpnessBefore: er.sharpnessBefore, sharpnessAfter: er.sharpnessAfter,
        sharpnessGain: er.sharpnessGain };
      console.log(`${c.magenta}ENHANCED${c.reset}  →  ${er.file}  (${er.sizeKB} KB)  sharpness +${er.sharpnessGain}`);
    } else {
      console.log(`${c.yellow}SKIP${c.reset}  ${er.error || ""}`);
    }
  }

  // ── Step 5: Metadata ──────────────────────────────────────
  step("5/5", "Lưu metadata JSON");
  await fs.writeFile(DATA_FILE, JSON.stringify({
    fetchedAt: new Date().toISOString(), pageId: PAGE_ID,
    graphApiVersion: GRAPH_VERSION,
    totalImages: results.length,
    downloaded: results.filter(r => r.downloaded).length,
    enhanced: results.filter(r => r.enhanced).length,
    failed: results.filter(r => !r.downloaded).length,
    images: results,
  }, null, 2), "utf8");
  ok("Đã lưu data/image-fetch-results.json");

  console.log(`\n${"─".repeat(60)}\n${c.bold}KẾT QUẢ${c.reset}\n${"─".repeat(60)}`);
  console.log(`  Tổng ảnh        : ${imageItems.length}`);
  console.log(`  Tải thành công  : ${c.green}${results.filter(r=>r.downloaded).length}${c.reset}`);
  console.log(`  Enhanced (V1)   : ${c.magenta}${results.filter(r=>r.enhanced).length}${c.reset}`);
  console.log(`  Ảnh gốc        : ${c.cyan}exploration/data/images/${c.reset}`);
  console.log(`  Ảnh enhanced    : ${c.magenta}exploration/data/images_enhanced/${c.reset}`);
  console.log("─".repeat(60) + "\n");
}

main().catch(e => { console.error("Fatal:", e); process.exit(1); });
