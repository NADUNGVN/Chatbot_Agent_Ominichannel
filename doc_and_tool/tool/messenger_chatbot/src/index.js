const { config, getStartupWarnings } = require("./config");
const { createApp } = require("./server");

const app = createApp();
const port = Number.isFinite(config.port) && config.port > 0 ? config.port : 3000;
const host = "127.0.0.1";

for (const warning of getStartupWarnings()) {
  console.warn("[startup warning]", warning);
}

app.listen(port, host, () => {
  console.log(`Messenger chatbot is listening on http://${host}:${port}`);
  console.log(`Webhook endpoint: http://${host}:${port}/webhook`);
});
