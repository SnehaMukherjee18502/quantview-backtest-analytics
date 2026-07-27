import pino from "pino";

import { env } from "./env.js";

export const logger = pino({
  level: env.logLevel,
  base: null,
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "authorization", "cookie"],
    censor: "[REDACTED]",
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
