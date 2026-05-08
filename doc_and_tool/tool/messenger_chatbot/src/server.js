const fs = require("node:fs/promises");
const path = require("node:path");
const express = require("express");

const { handleMessagingEvent } = require("./bot");
const { appendInboundWebhookCapture } = require("./capture");
const { config } = require("./config");
const { sendMessage, validateRequestSignature } = require("./messenger");

const DASHBOARD_DIR = path.resolve(__dirname, "../dashboard");
const CHECKLIST_PATH = path.resolve(__dirname, "../exploration/checklist.md");

function captureRawBody(req, res, buffer) {
  if (buffer?.length) {
    req.rawBody = Buffer.from(buffer);
  }
}

async function processWebhookBody(body, messengerClient) {
  await appendInboundWebhookCapture(body);

  const tasks = [];

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      tasks.push(handleMessagingEvent(event, messengerClient));
    }
  }

  const results = await Promise.allSettled(tasks);

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Failed to process a Messenger event:", result.reason);
    }
  }
}

function createApp(options = {}) {
  const messengerClient = options.messengerClient || { sendMessage };
  const app = express();

  app.use(express.json({ verify: captureRawBody }));

  // Serve dashboard static files
  app.use("/dashboard", express.static(DASHBOARD_DIR));

  app.get("/", (req, res) => {
    res.json({
      ok: true,
      service: "messenger-chatbot",
      webhookPath: "/webhook",
      dashboardPath: "/dashboard",
      graphApiVersion: config.graphApiVersion,
      signatureValidationEnabled: Boolean(config.appSecret),
      replyModeReady: Boolean(config.pageId && config.pageAccessToken),
    });
  });

  app.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  // ─── Dashboard API ────────────────────────────────────────────────────────────

  app.get("/api/status", (req, res) => {
    res.json({
      server: {
        uptime: Math.floor(process.uptime()),
        nodeVersion: process.version,
        timestamp: new Date().toISOString(),
      },
      config: {
        graphApiVersion: config.graphApiVersion,
        hasPageId: Boolean(config.pageId),
        hasPageAccessToken: Boolean(config.pageAccessToken),
        hasAppSecret: Boolean(config.appSecret),
        sendRepliesEnabled: config.sendRepliesEnabled,
        payloadCaptureEnabled: config.payloadCaptureEnabled,
        payloadCaptureFile: config.payloadCaptureFile,
        pageId: config.pageId || null,
      },
    });
  });

  app.get("/api/captures", async (req, res) => {
    try {
      const limit = Math.min(Number.parseInt(req.query.limit || "50", 10), 200);
      const capturePath = path.resolve(process.cwd(), config.payloadCaptureFile);

      let text = "";
      try {
        text = await fs.readFile(capturePath, "utf8");
      } catch {
        return res.json({ records: [], total: 0, captureFile: config.payloadCaptureFile, exists: false });
      }

      const lines = text.split("\n").filter(Boolean);
      const records = [];
      for (const line of lines.slice(-limit)) {
        try { records.push(JSON.parse(line)); } catch { /* skip malformed */ }
      }

      records.reverse(); // newest first
      res.json({ records, total: lines.length, captureFile: config.payloadCaptureFile, exists: true });
    } catch (err) {
      console.error("[api/captures]", err);
      res.status(500).json({ error: "Failed to read captures" });
    }
  });

  app.get("/api/checklist", async (req, res) => {
    try {
      const text = await fs.readFile(CHECKLIST_PATH, "utf8");
      // Parse status summary from markdown table rows
      const rows = text.match(/\|[^|]+\|[^|]+\|[^|]+\|[^|]+\|/g) || [];
      const items = [];
      for (const row of rows) {
        const cells = row.split("|").map(s => s.trim()).filter(Boolean);
        if (cells.length >= 3 && cells[1] && !cells[1].startsWith("#") && !cells[0].startsWith("-")) {
          const status = cells[2] || "";
          if (status.includes("PENDING") || status.includes("CONFIRMED") || status.includes("FAILED") || status.includes("TESTING") || status.includes("PARTIAL")) {
            items.push({ id: cells[0], label: cells[1], status: cells[2], doc: cells[3] || "" });
          }
        }
      }
      res.json({ items, raw: text });
    } catch (err) {
      res.status(500).json({ error: "Failed to read checklist", items: [] });
    }
  });

  app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const challenge = req.query["hub.challenge"];
    const verifyToken = req.query["hub.verify_token"];

    if (mode === "subscribe" && verifyToken === config.webhookVerifyToken) {
      console.log("[webhook] verification request accepted");
      return res.status(200).send(challenge);
    }

    console.warn("[webhook] verification request rejected");
    return res.sendStatus(403);
  });

  app.post("/webhook", (req, res) => {
    const signatureHeader = req.get("X-Hub-Signature-256");

    console.log(
      `[webhook] inbound POST received signature=${Boolean(
        signatureHeader
      )} object=${req.body?.object || "unknown"}`
    );

    if (
      config.appSecret &&
      !validateRequestSignature(req.rawBody, signatureHeader)
    ) {
      console.warn("[webhook] inbound POST rejected because signature is invalid");
      return res.status(403).json({ error: "Invalid signature" });
    }

    if (req.body.object !== "page") {
      console.warn("[webhook] inbound POST rejected because object is not page");
      return res.sendStatus(404);
    }

    res.status(200).send("EVENT_RECEIVED");
    void processWebhookBody(req.body, messengerClient);
  });

  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ error: "Invalid JSON payload" });
    }

    console.error("Unexpected server error:", error);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = {
  createApp,
  processWebhookBody,
};
