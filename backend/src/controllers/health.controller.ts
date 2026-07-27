import type { RequestHandler } from "express";

import { env } from "../config/env.js";
import { sendSuccess } from "../utils/api-response.js";

export const getHealth: RequestHandler = (request, response) => {
  sendSuccess(response, request.requestId, {
    service: "quantview-backend",
    status: "healthy",
    environment: env.nodeEnv,
    version: env.appVersion,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: "pending",
  });
};
