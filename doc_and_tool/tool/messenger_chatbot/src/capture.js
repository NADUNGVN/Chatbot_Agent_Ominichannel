const fs = require("node:fs/promises");
const path = require("node:path");

const { config } = require("./config");

function summarizeMessagingEvent(event) {
  const summary = {
    senderIdPresent: Boolean(event?.sender?.id),
    recipientIdPresent: Boolean(event?.recipient?.id),
    timestampPresent: Boolean(event?.timestamp),
  };

  if (event?.message) {
    summary.kind = "message";
    summary.message = {
      midPresent: Boolean(event.message.mid),
      textPresent: typeof event.message.text === "string",
      quickReplyPayload: event.message.quick_reply?.payload || null,
      attachmentTypes: (event.message.attachments || []).map(
        (attachment) => attachment.type || "unknown"
      ),
      stickerIdPresent: Boolean(event.message.sticker_id),
      isEcho: Boolean(event.message.is_echo),
    };
    return summary;
  }

  if (event?.postback) {
    summary.kind = "postback";
    summary.postback = {
      title: event.postback.title || null,
      payload: event.postback.payload || null,
      referralPresent: Boolean(event.postback.referral),
    };
    return summary;
  }

  if (event?.read) {
    summary.kind = "read";
    return summary;
  }

  if (event?.delivery) {
    summary.kind = "delivery";
    return summary;
  }

  summary.kind = "unknown";
  return summary;
}

async function appendInboundWebhookCapture(body) {
  if (!config.payloadCaptureEnabled) {
    return;
  }

  const capturePath = path.resolve(process.cwd(), config.payloadCaptureFile);
  const captureDir = path.dirname(capturePath);

  await fs.mkdir(captureDir, { recursive: true });

  const summaries = [];
  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      summaries.push(summarizeMessagingEvent(event));
    }
  }

  const record = {
    capturedAt: new Date().toISOString(),
    object: body.object || null,
    entryCount: Array.isArray(body.entry) ? body.entry.length : 0,
    summaries,
    payload: body,
  };

  await fs.appendFile(capturePath, `${JSON.stringify(record)}\n`, "utf8");
}

module.exports = {
  appendInboundWebhookCapture,
};
