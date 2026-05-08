const crypto = require("node:crypto");

const { config } = require("./config");

let hasWarnedAboutReplyConfig = false;

function validateRequestSignature(rawBody, signatureHeader) {
  if (!config.appSecret) {
    return true;
  }

  if (!rawBody || !signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }

  const receivedSignature = signatureHeader.slice("sha256=".length);
  const expectedSignature = crypto
    .createHmac("sha256", config.appSecret)
    .update(rawBody)
    .digest("hex");

  const receivedBuffer = Buffer.from(receivedSignature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (receivedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
}

async function sendMessage(recipientId, message) {
  if (!config.sendRepliesEnabled) {
    if (!hasWarnedAboutReplyConfig) {
      console.warn(
        "Skipping Messenger reply because SEND_REPLIES_ENABLED is false."
      );
      hasWarnedAboutReplyConfig = true;
    }

    return {
      skipped: true,
      reason: "SEND_REPLIES_ENABLED is false",
    };
  }

  if (!config.pageId || !config.pageAccessToken) {
    if (!hasWarnedAboutReplyConfig) {
      console.warn(
        "Skipping Messenger reply because PAGE_ID or PAGE_ACCESS_TOKEN is missing."
      );
      hasWarnedAboutReplyConfig = true;
    }

    return {
      skipped: true,
      reason: "Missing PAGE_ID or PAGE_ACCESS_TOKEN",
    };
  }

  const endpoint = new URL(
    `${config.graphApiBaseUrl}/${config.graphApiVersion}/${config.pageId}/messages`
  );
  endpoint.searchParams.set("access_token", config.pageAccessToken);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_type: "RESPONSE",
      recipient: {
        id: recipientId,
      },
      message,
    }),
  });

  const rawText = await response.text();
  let payload = {};

  if (rawText) {
    try {
      payload = JSON.parse(rawText);
    } catch (error) {
      payload = { rawText };
    }
  }

  if (!response.ok) {
    throw new Error(
      `Messenger Send API error ${response.status}: ${JSON.stringify(payload)}`
    );
  }

  return payload;
}

module.exports = {
  sendMessage,
  validateRequestSignature,
};
