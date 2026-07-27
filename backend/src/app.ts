import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import responseTime from "response-time";

import { env } from "./config/env.js";
import { swaggerHandler, swaggerMiddleware } from "./config/swagger.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { requestContext } from "./middleware/request-id.js";
import { apiRouter } from "./routes/api.routes.js";
import { healthRouter } from "./routes/health.routes.js";

function isAllowedOrigin(
  origin: string | undefined,
  callback: (error: Error | null, allow?: boolean) => void,
): void {
  if (origin === undefined || env.corsOrigins.includes(origin)) {
    callback(null, true);
    return;
  }

  callback(new Error("Origin is not permitted by CORS policy."));
}

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(responseTime({ digits: 3, header: "X-Response-Time", suffix: true }));
  app.use(helmet());
  app.use(cors({ origin: isAllowedOrigin, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));

  app.use("/docs", swaggerMiddleware, swaggerHandler);
  app.use(healthRouter);
  app.use("/api/v1", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
