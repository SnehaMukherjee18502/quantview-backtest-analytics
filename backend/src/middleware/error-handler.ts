import type { ErrorRequestHandler } from "express";

import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { HTTP_STATUS } from "../constants/http.js";
import { AppError } from "../utils/app-error.js";
import { sendError } from "../utils/api-response.js";

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response) => {
  if (response.headersSent) return;

  const appError =
    error instanceof AppError
      ? error
      : new AppError({
          message: "Internal server error",
          statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
          code: "INTERNAL_SERVER_ERROR",
          details: "An unexpected error occurred while processing the request.",
          isOperational: false,
        });

  logger.error(
    {
      err: error,
      requestId: request.requestId,
      method: request.method,
      path: request.originalUrl,
      status: appError.statusCode,
      operational: appError.isOperational,
    },
    "request failed",
  );

  const details =
    appError.isOperational || env.nodeEnv !== "production"
      ? appError.details
      : "An unexpected error occurred while processing the request.";

  sendError(response, request.requestId, appError.statusCode, appError.message, appError.code, details);
};
