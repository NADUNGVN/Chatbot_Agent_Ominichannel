const dotenv = require("dotenv");

dotenv.config();

const config = {
  port: Number.parseInt(process.env.PORT || "3000", 10),
  graphApiVersion: process.env.GRAPH_API_VERSION || "v25.0",
  graphApiBaseUrl: process.env.GRAPH_API_BASE_URL || "https://graph.facebook.com",
  webhookVerifyToken:
    process.env.WEBHOOK_VERIFY_TOKEN || process.env.VERIFY_TOKEN || "",
  appSecret: process.env.APP_SECRET || "",
  appId: process.env.APP_ID || "",
  pageId: process.env.PAGE_ID || "",
  pageAccessToken: process.env.PAGE_ACCESS_TOKEN || "",
  sendRepliesEnabled:
    (process.env.SEND_REPLIES_ENABLED || "true").toLowerCase() === "true",
  payloadCaptureEnabled:
    (process.env.PAYLOAD_CAPTURE_ENABLED || "false").toLowerCase() === "true",
  payloadCaptureFile:
    process.env.PAYLOAD_CAPTURE_FILE || "./captures/inbound-webhook-events.jsonl",
};

function getStartupWarnings() {
  const warnings = [];

  if (!config.webhookVerifyToken) {
    warnings.push("WEBHOOK_VERIFY_TOKEN is missing. Webhook verification will fail.");
  }

  if (!config.appSecret) {
    warnings.push(
      "APP_SECRET is missing. X-Hub-Signature-256 validation is disabled."
    );
  }

  if (!config.pageId || !config.pageAccessToken) {
    warnings.push(
      "PAGE_ID or PAGE_ACCESS_TOKEN is missing. The bot can receive events but cannot send replies."
    );
  }

  if (!config.sendRepliesEnabled) {
    warnings.push(
      "SEND_REPLIES_ENABLED is false. The bot will capture/process events but skip Send API replies."
    );
  }

  if (config.payloadCaptureEnabled) {
    warnings.push(
      `PAYLOAD_CAPTURE_ENABLED is true. Inbound webhook events will be written to ${config.payloadCaptureFile}.`
    );
  }

  if (!Number.isFinite(config.port) || config.port <= 0) {
    warnings.push("PORT is invalid. Falling back to 3000 is recommended.");
  }

  return warnings;
}

module.exports = {
  config,
  getStartupWarnings,
};
