import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

const app = createApp();

const server = app.listen(env.port, env.host, () => {
  logger.info({ host: env.host, port: env.port }, "QuantView backend started");
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info({ signal }, "shutdown signal received");
  server.close((error) => {
    if (error !== undefined) {
      logger.error({ err: error }, "server shutdown failed");
      process.exitCode = 1;
    }
    logger.info("server stopped");
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
