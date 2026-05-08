#!/usr/bin/env node
/**
 * check-connection.js
 * Kiểm tra kết nối với Meta Graph API
 * Chạy: node exploration/scripts/check-connection.js
 */

const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || "";
const PAGE_ID = process.env.PAGE_ID || "";
const APP_ID = process.env.APP_ID || "";
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION || "v25.0";
const BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

// ─── color helpers ────────────────────────────────────────────────────────────
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
};

function ok(label, detail = "") {
  console.log(`  ${c.green}✅ ${c.bold}${label}${c.reset}${detail ? `  ${c.dim}${detail}${c.reset}` : ""}`);
}
function fail(label, detail = "") {
  console.log(`  ${c.red}❌ ${c.bold}${label}${c.reset}${detail ? `\n     ${c.dim}${detail}${c.reset}` : ""}`);
}
function warn(label, detail = "") {
  console.log(`  ${c.yellow}⚠️  ${c.bold}${label}${c.reset}${detail ? `\n     ${c.dim}${detail}${c.reset}` : ""}`);
}
function info(label, detail = "") {
  console.log(`  ${c.cyan}ℹ️  ${label}${c.reset}${detail ? `: ${c.dim}${detail}${c.reset}` : ""}`);
}

// ─── fetch helper ─────────────────────────────────────────────────────────────
async function graphGet(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("access_token", PAGE_ACCESS_TOKEN);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString());
  const json = await res.json();
  return { status: res.status, ok: res.ok, json };
}

// ─── checks ───────────────────────────────────────────────────────────────────

async function checkConfig() {
  console.log(`\n${c.bold}[1/5] Kiểm tra cấu hình .env${c.reset}`);
  let allOk = true;

  if (PAGE_ACCESS_TOKEN) {
    ok("PAGE_ACCESS_TOKEN", `${PAGE_ACCESS_TOKEN.slice(0, 12)}...`);
  } else {
    fail("PAGE_ACCESS_TOKEN", "Thiếu — không thể tiếp tục");
    allOk = false;
  }

  if (PAGE_ID) {
    ok("PAGE_ID", PAGE_ID);
  } else {
    fail("PAGE_ID", "Thiếu");
    allOk = false;
  }

  if (APP_ID) {
    ok("APP_ID", APP_ID);
  } else {
    warn("APP_ID", "Thiếu — một số check sẽ bị bỏ qua");
  }

  info("GRAPH_API_VERSION", GRAPH_API_VERSION);
  return allOk;
}

async function checkTokenDebug() {
  console.log(`\n${c.bold}[2/5] Debug token (GET /debug_token)${c.reset}`);

  if (!APP_ID) {
    warn("Bỏ qua", "Thiếu APP_ID");
    return null;
  }

  // Dùng token tự debug chính nó (app token không có sẵn nên dùng page token)
  const url = new URL(`${BASE}/debug_token`);
  url.searchParams.set("input_token", PAGE_ACCESS_TOKEN);
  url.searchParams.set("access_token", PAGE_ACCESS_TOKEN);

  try {
    const res = await fetch(url.toString());
    const json = await res.json();

    if (json?.data) {
      const d = json.data;
      if (d.is_valid) {
        ok("Token hợp lệ", `app_id=${d.app_id || "?"}`);
        if (d.expires_at) {
          const exp = new Date(d.expires_at * 1000);
          const now = new Date();
          if (exp < now) {
            fail("Token đã hết hạn", exp.toISOString());
          } else {
            ok("Hạn sử dụng", exp.toISOString());
          }
        } else {
          ok("Hạn sử dụng", "Never expires (long-lived)");
        }
        if (d.scopes?.length) {
          info("Scopes", d.scopes.join(", "));
        }
      } else {
        fail("Token không hợp lệ", d.error?.message || JSON.stringify(d));
      }
      return d;
    } else if (json?.error) {
      fail("Lỗi debug_token", json.error.message);
    }
  } catch (e) {
    fail("Network error", e.message);
  }
  return null;
}

async function checkMeEndpoint() {
  console.log(`\n${c.bold}[3/5] Kiểm tra token qua GET /me${c.reset}`);

  try {
    // Chỉ dùng id,name — tránh field category chỉ có trên Page token
    const { ok: isOk, status, json } = await graphGet("/me", { fields: "id,name" });

    if (isOk && json.id) {
      // Phát hiện loại token: Page token thường trả id trùng PAGE_ID
      const isPageToken = PAGE_ID && json.id === PAGE_ID;
      const isUserToken = !isPageToken;

      ok("Token còn hiệu lực");
      info("/me id",   json.id);
      info("/me name", json.name || "(không có)");

      if (isPageToken) {
        ok("Loại token: PAGE ACCESS TOKEN ✓");
      } else {
        fail(
          "Loại token: USER ACCESS TOKEN — SAI LOẠI",
          `id trả về là ${json.id}, không khớp PAGE_ID=${PAGE_ID}`
        );
        console.log(`\n  ${c.yellow}→ Cần lấy đúng Page Access Token:${c.reset}`);
        console.log(`    ${c.dim}Trong Graph API Explorer, đổi dropdown${c.reset}`);
        console.log(`    ${c.dim}"Người dùng hoặc Trang" → chọn TÊN PAGE (không phải "Mã người dùng")${c.reset}`);
        console.log(`    ${c.dim}Sau đó bấm "Generate Access Token" lại${c.reset}`);
        return false;
      }

      return true;
    } else {
      const err = json?.error;
      if (err?.code === 190) {
        fail("Token hết hạn (OAuthException code 190)", err.message);
        console.log(`\n  ${c.yellow}→ Cần lấy token mới:${c.reset}`);
        console.log(`    ${c.dim}Meta for Developers → App Dashboard → Messenger → Page Access Token → Generate${c.reset}`);
      } else {
        fail(`HTTP ${status}`, JSON.stringify(err || json));
      }
      return false;
    }
  } catch (e) {
    fail("Network error", e.message);
    return false;
  }
}


async function checkSubscribedApps() {
  console.log(`\n${c.bold}[4/5] Kiểm tra Page subscription (GET /${PAGE_ID}/subscribed_apps)${c.reset}`);

  try {
    const { ok: isOk, status, json } = await graphGet(`/${PAGE_ID}/subscribed_apps`);

    if (isOk && json.data !== undefined) {
      if (json.data.length === 0) {
        warn("Page chưa subscribe bất kỳ app nào");
        console.log(`\n  ${c.yellow}→ Cần subscribe:${c.reset}`);
        console.log(`    ${c.dim}POST /${PAGE_ID}/subscribed_apps?access_token=... hoặc qua Meta Dashboard${c.reset}`);
      } else {
        ok(`Page đã subscribe ${json.data.length} app`);
        for (const app of json.data) {
          info("App", `id=${app.id || "?"} name=${app.name || "?"}`);
          if (app.subscribed_fields?.length) {
            info("Fields", app.subscribed_fields.join(", "));
            if (app.subscribed_fields.includes("messages")) {
              ok('Field "messages" đã được subscribe ✓');
            } else {
              warn('Field "messages" CHƯA trong danh sách subscribed_fields');
            }
          }
        }
      }
      return true;
    } else {
      const err = json?.error;
      fail(`HTTP ${status}`, JSON.stringify(err || json));
      return false;
    }
  } catch (e) {
    fail("Network error", e.message);
    return false;
  }
}

async function checkAppMode() {
  console.log(`\n${c.bold}[5/5] Kiểm tra App Mode (GET /${APP_ID})${c.reset}`);

  if (!APP_ID) {
    warn("Bỏ qua", "Thiếu APP_ID");
    return;
  }

  try {
    const { ok: isOk, status, json } = await graphGet(`/${APP_ID}`, { fields: "name,status,app_domains" });

    if (isOk && json.id) {
      info("App Name", json.name || "?");

      // Note: mode field cần app access token để đọc, page token không có quyền
      // Nhưng ta có thể xem status để infer
      ok("App ID hợp lệ", json.id);
      warn("App Mode", "Cần App Access Token để đọc — kiểm tra thủ công trên Meta Dashboard");
      console.log(`    ${c.dim}→ Meta for Developers → App Settings → Status${c.reset}`);
    } else {
      const err = json?.error;
      fail(`HTTP ${status}`, JSON.stringify(err || json));
    }
  } catch (e) {
    fail("Network error", e.message);
  }
}

// ─── summary ──────────────────────────────────────────────────────────────────

async function printSummary(results) {
  console.log(`\n${"─".repeat(60)}`);
  console.log(`${c.bold}TỔNG KẾT KẾT NỐI${c.reset}`);
  console.log("─".repeat(60));

  const { configOk, tokenOk, subscribedOk } = results;

  if (configOk && tokenOk && subscribedOk) {
    console.log(`\n${c.green}${c.bold}✅ Tất cả check PASSED — Sẵn sàng nhận message từ Messenger!${c.reset}`);
    console.log(`\n  Bước tiếp theo:`);
    console.log(`  1. Chạy server: ${c.cyan}npm start${c.reset}`);
    console.log(`  2. Mở public tunnel (nếu local): ${c.cyan}cloudflared tunnel hoặc ngrok${c.reset}`);
    console.log(`  3. Gửi tin nhắn từ Messenger vào Page`);
    console.log(`  4. Quan sát dashboard: ${c.cyan}http://localhost:3000/dashboard${c.reset}`);
  } else if (!configOk || !tokenOk) {
    console.log(`\n${c.red}${c.bold}❌ Kết nối THẤT BẠI — Cần fix token trước${c.reset}`);
    console.log(`\n  Hướng dẫn:`);
    console.log(`  1. Vào ${c.cyan}https://developers.facebook.com${c.reset}`);
    console.log(`  2. Chọn App → Messenger → Settings → Generate Page Access Token`);
    console.log(`  3. Copy token mới vào ${c.yellow}.env${c.reset} → PAGE_ACCESS_TOKEN=...`);
    console.log(`  4. Chạy lại: ${c.cyan}node exploration/scripts/check-connection.js${c.reset}`);
  } else {
    console.log(`\n${c.yellow}${c.bold}⚠️  Token OK nhưng subscription chưa đủ${c.reset}`);
    console.log(`\n  Hướng dẫn subscribe:`);
    console.log(`  ${c.cyan}curl -X POST \\`);
    console.log(`    "https://graph.facebook.com/v25.0/${PAGE_ID}/subscribed_apps" \\`);
    console.log(`    -d "subscribed_fields=messages,messaging_postbacks,messaging_reads" \\`);
    console.log(`    -d "access_token=${PAGE_ACCESS_TOKEN.slice(0, 20)}..."${c.reset}`);
  }

  console.log(`\n${"─".repeat(60)}\n`);
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`${c.bold}${c.cyan}  MESSENGER CONNECTION CHECK${c.reset}`);
  console.log(`  ${c.dim}${new Date().toLocaleString("vi-VN")}${c.reset}`);
  console.log("═".repeat(60));

  const configOk = await checkConfig();

  if (!configOk) {
    await printSummary({ configOk: false, tokenOk: false, subscribedOk: false });
    process.exit(1);
  }

  await checkTokenDebug();
  const tokenOk = await checkMeEndpoint();
  const subscribedOk = tokenOk ? await checkSubscribedApps() : false;
  if (tokenOk) await checkAppMode();

  await printSummary({ configOk, tokenOk, subscribedOk });
  process.exit(tokenOk ? 0 : 1);
}

main().catch((e) => {
  console.error("Fatal error:", e);
  process.exit(1);
});
