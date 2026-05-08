/* app.js — Messenger Exploration Dashboard */
"use strict";

// ── Config ─────────────────────────────────────────────────────
const REFRESH_INTERVAL = 5000; // ms
const MAX_NEW_TAG_MS   = 10000; // show "NEW" badge for 10s

// ── State ──────────────────────────────────────────────────────
let state = {
  captures: [],
  selectedIdx: null,
  lastSeenCount: 0,
  isOnline: false,
};

// ── DOM refs ───────────────────────────────────────────────────
const $ = id => document.getElementById(id);

// ── Utils ──────────────────────────────────────────────────────
function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 5)  return "vừa xong";
  if (s < 60) return `${s}s trước`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m trước`;
  const h = Math.floor(m / 60);
  return `${h}h trước`;
}

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m uptime`;
  if (m > 0) return `${m}m ${s}s uptime`;
  return `${s}s uptime`;
}

function toast(msg, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  $("toast-container").appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ── JSON Syntax Highlighter ────────────────────────────────────
function syntaxHighlight(json) {
  if (typeof json !== "string") json = JSON.stringify(json, null, 2);
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    match => {
      let cls = "json-num";
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? "json-key" : "json-str";
      } else if (/true|false/.test(match)) {
        cls = "json-bool";
      } else if (/null/.test(match)) {
        cls = "json-null";
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

// ── Fetch helpers ──────────────────────────────────────────────
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Connection Status ──────────────────────────────────────────
async function loadStatus() {
  const btn = $("btn-refresh-status");
  btn.classList.add("spinning");

  try {
    const data = await fetchJSON("/api/status");
    state.isOnline = true;
    renderStatus(data);

    // Update uptime
    $("uptime-display").textContent = formatUptime(data.server?.uptime || 0);

    // Update live badge
    const badge = $("live-badge");
    badge.classList.remove("offline");
    badge.querySelector("span:last-child").textContent = "LIVE";
  } catch {
    state.isOnline = false;
    const badge = $("live-badge");
    badge.classList.add("offline");
    badge.querySelector("span:last-child").textContent = "OFFLINE";
    $("uptime-display").textContent = "—";

    $("status-grid").innerHTML = `
      <div class="status-card error" style="grid-column:1/-1">
        <span class="status-card-icon">🔴</span>
        <div class="status-card-label">Server</div>
        <div class="status-card-value">Không kết nối được server</div>
      </div>`;
  } finally {
    btn.classList.remove("spinning");
  }
}

function renderStatus(data) {
  const cfg = data.config || {};
  const items = [
    {
      icon: cfg.hasPageAccessToken ? "✅" : "❌",
      label: "Page Access Token",
      value: cfg.hasPageAccessToken ? "Đã cấu hình" : "Thiếu — kiểm tra .env",
      cls: cfg.hasPageAccessToken ? "ok" : "error",
    },
    {
      icon: cfg.hasPageId ? "✅" : "❌",
      label: "Page ID",
      value: cfg.hasPageId ? (cfg.pageId || "Đã cấu hình") : "Thiếu",
      cls: cfg.hasPageId ? "ok" : "error",
    },
    {
      icon: cfg.hasAppSecret ? "✅" : "⚠️",
      label: "App Secret",
      value: cfg.hasAppSecret ? "Đã cấu hình" : "Thiếu — Signature validation tắt",
      cls: cfg.hasAppSecret ? "ok" : "warn",
    },
    {
      icon: cfg.payloadCaptureEnabled ? "✅" : "⚠️",
      label: "Payload Capture",
      value: cfg.payloadCaptureEnabled ? "ENABLED — Đang ghi captures" : "DISABLED — Bật PAYLOAD_CAPTURE_ENABLED=true",
      cls: cfg.payloadCaptureEnabled ? "ok" : "warn",
    },
    {
      icon: cfg.sendRepliesEnabled ? "✅" : "⚠️",
      label: "Send Replies",
      value: cfg.sendRepliesEnabled ? "ENABLED" : "DISABLED",
      cls: cfg.sendRepliesEnabled ? "ok" : "warn",
    },
    {
      icon: "ℹ️",
      label: "Graph API Version",
      value: cfg.graphApiVersion || "—",
      cls: "",
    },
  ];

  $("status-grid").innerHTML = items.map(it => `
    <div class="status-card ${it.cls}" style="animation:fadeIn 0.4s ease">
      <span class="status-card-icon">${it.icon}</span>
      <div class="status-card-label">${it.label}</div>
      <div class="status-card-value">${it.value}</div>
    </div>`).join("");
}

// ── Checklist ──────────────────────────────────────────────────
async function loadChecklist() {
  try {
    const data = await fetchJSON("/api/checklist");
    renderChecklist(data.items || []);
  } catch {
    $("checklist-groups").innerHTML = `<p style="padding:16px;color:var(--text-3);font-size:13px;">Không đọc được checklist</p>`;
  }
}

function getStatusClass(status) {
  if (status.includes("CONFIRMED")) return "ci-confirmed";
  if (status.includes("FAILED"))    return "ci-failed";
  if (status.includes("TESTING"))   return "ci-testing";
  if (status.includes("PARTIAL"))   return "ci-partial";
  return "ci-pending";
}

function getStatusEmoji(status) {
  if (status.includes("CONFIRMED")) return "✅ CONFIRMED";
  if (status.includes("FAILED"))    return "❌ FAILED";
  if (status.includes("TESTING"))   return "🔄 TESTING";
  if (status.includes("PARTIAL"))   return "⚠️ PARTIAL";
  return "⏳ PENDING";
}

function renderChecklist(items) {
  // Group by prefix (A, B, C, D, E, F)
  const groupNames = {
    A: "🔌 Kết nối cơ bản",
    B: "💬 Message types",
    C: "🔘 Button & Interactive",
    D: "📬 Delivery & Read",
    E: "👤 User Profile API",
    F: "📦 Payload metadata",
  };

  const groups = {};
  for (const item of items) {
    const prefix = (item.id || "?").charAt(0).toUpperCase();
    if (!groups[prefix]) groups[prefix] = [];
    groups[prefix].push(item);
  }

  const confirmed = items.filter(i => i.status.includes("CONFIRMED")).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((confirmed / total) * 100) : 0;
  $("checklist-summary").textContent = `${confirmed}/${total} confirmed (${pct}%)`;

  const html = Object.entries(groups).map(([prefix, groupItems]) => {
    const groupName = groupNames[prefix] || `Nhóm ${prefix}`;
    const itemsHtml = groupItems.map(item => {
      const cls = getStatusClass(item.status);
      const badge = getStatusEmoji(item.status);
      return `
        <div class="checklist-item ${cls}">
          <div class="ci-status-dot"></div>
          <div class="ci-content">
            <div class="ci-id">${item.id}</div>
            <div class="ci-label">${item.label}</div>
            <div class="ci-badge">${badge}</div>
          </div>
        </div>`;
    }).join("");

    return `
      <div class="checklist-group">
        <div class="checklist-group-name">${groupName}</div>
        <div class="checklist-items">${itemsHtml}</div>
      </div>`;
  }).join("");

  $("checklist-groups").innerHTML = html || `<p style="padding:16px;color:var(--text-3);font-size:13px;">Không có item nào</p>`;
}

// ── Capture Viewer ─────────────────────────────────────────────
async function loadCaptures(isManual = false) {
  const btn = $("btn-refresh-captures");
  if (isManual) btn.classList.add("spinning");

  try {
    const data = await fetchJSON("/api/captures?limit=100");
    const records = data.records || [];
    const prevCount = state.captures.length;

    state.captures = records;

    // Count new items
    const newCount = records.length - state.lastSeenCount;
    if (newCount > 0 && state.lastSeenCount > 0) {
      toast(`${newCount} record mới từ Messenger!`, "success");
    }
    state.lastSeenCount = records.length;

    $("capture-count").textContent = `${data.total || 0} records (tổng)`;
    renderCaptureList(records, newCount > 0 ? newCount : 0);

    // If none selected yet, select first
    if (state.selectedIdx === null && records.length > 0) {
      selectCapture(0);
    } else if (state.selectedIdx !== null) {
      // Re-render detail with updated index
      selectCapture(state.selectedIdx);
    }
  } catch {
    if (isManual) toast("Không đọc được captures", "error");
  } finally {
    btn.classList.remove("spinning");
  }
}

function buildPreview(record) {
  const sums = record.summaries || [];
  if (!sums.length) return record.object || "unknown";
  const s = sums[0];
  if (!s) return "unknown";
  const parts = [];
  if (s.kind) parts.push(s.kind);
  if (s.message?.textPresent) parts.push("text");
  if (s.message?.attachmentTypes?.length) parts.push(s.message.attachmentTypes.join(","));
  if (s.message?.quickReplyPayload) parts.push(`qr:${s.message.quickReplyPayload}`);
  if (s.postback?.payload) parts.push(`postback:${s.postback.payload}`);
  return parts.join(" · ") || s.kind || "unknown";
}

function renderCaptureList(records, newCount = 0) {
  const empty = $("capture-empty");
  const list  = $("capture-list");

  if (!records.length) {
    empty.classList.remove("hidden");
    list.innerHTML = "";
    return;
  }
  empty.classList.add("hidden");

  const now = Date.now();
  list.innerHTML = records.map((rec, idx) => {
    const kind = rec.summaries?.[0]?.kind || "unknown";
    const isNew = idx < newCount && (now - new Date(rec.capturedAt).getTime()) < MAX_NEW_TAG_MS;
    const preview = buildPreview(rec);
    const active = state.selectedIdx === idx ? "active" : "";
    const newItemCls = isNew ? "new-item" : "";

    return `
      <li class="capture-item ${active} ${newItemCls}" id="ci-${idx}" onclick="selectCapture(${idx})">
        ${isNew ? '<span class="new-tag">NEW</span>' : ""}
        <div class="ci-header">
          <span class="ci-kind-badge ${kind}">${kind}</span>
          <span class="ci-time">${timeAgo(rec.capturedAt)}</span>
        </div>
        <div class="ci-preview">${preview}</div>
      </li>`;
  }).join("");
}

window.selectCapture = function(idx) {
  state.selectedIdx = idx;

  // Update active class
  document.querySelectorAll(".capture-item").forEach((el, i) => {
    el.classList.toggle("active", i === idx);
  });

  const rec = state.captures[idx];
  if (!rec) return;

  const panel = $("capture-detail-panel");
  const kindList = (rec.summaries || []).map(s => s.kind).filter(Boolean).join(", ");

  const metaChips = [
    `<span class="detail-meta-chip"><span>time: </span>${new Date(rec.capturedAt).toLocaleString("vi-VN")}</span>`,
    `<span class="detail-meta-chip"><span>object: </span>${rec.object || "?"}</span>`,
    `<span class="detail-meta-chip"><span>entries: </span>${rec.entryCount || 0}</span>`,
    kindList ? `<span class="detail-meta-chip"><span>kind: </span>${kindList}</span>` : "",
  ].filter(Boolean).join("");

  const payloadJson = syntaxHighlight(JSON.stringify(rec.payload, null, 2));
  const summaryJson = syntaxHighlight(JSON.stringify(rec.summaries, null, 2));

  panel.innerHTML = `
    <div class="detail-content">
      <div class="detail-meta">${metaChips}</div>

      <div class="detail-section-title">Summary</div>
      <div class="json-viewer" style="margin-bottom:16px">${summaryJson}</div>

      <div class="detail-section-title">Full Payload</div>
      <div class="json-viewer">${payloadJson}</div>
    </div>`;
};

// ── Polling ────────────────────────────────────────────────────
let pollTimer = null;

function startPolling() {
  loadStatus();
  loadCaptures();
  loadChecklist();

  pollTimer = setInterval(() => {
    loadStatus();
    loadCaptures();
  }, REFRESH_INTERVAL);
}

// ── Event listeners ────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  $("btn-refresh-status").addEventListener("click", () => loadStatus());
  $("btn-refresh-captures").addEventListener("click", () => loadCaptures(true));

  startPolling();
});

// Stop polling if tab is hidden (battery friendly)
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearInterval(pollTimer);
  } else {
    startPolling();
  }
});
