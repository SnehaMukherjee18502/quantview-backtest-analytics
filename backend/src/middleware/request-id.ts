import { randomUUID } from "node:crypto";

import type { RequestHandler } from "express";

import { logger } from "../config/logger.js";

const REQUEST_ID_HEADER = "x-request-id";

function getRequestId(headerValue: string | string[] | undefined): string {
  if (typeof headerValue === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(headerValue)) {
    return headerValue;
  }

  return randomUUID();
}

export const requestContext: RequestHandler = (request, response, next) => {
  const requestId = getRequestId(request.headers[REQUEST_ID_HEADER]);
  const start = process.hrtime.bigint();

  request.requestId = requestId;
  response.setHeader("X-Request-Id", requestId);
  response.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    logger.info(
      {
        requestId,
        method: request.method,
        path: request.originalUrl,
        status: response.statusCode,
        durationMs: Number(durationMs.toFixed(3)),
      },
      "request completed",
    );
  });

  next();
};
