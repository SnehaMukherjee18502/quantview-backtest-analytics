import { rateLimit } from "express-rate-limit";

import { env } from "../config/env.js";
import { HTTP_STATUS } from "../constants/http.js";
import { AppError } from "../utils/app-error.js";

export const apiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  limit: env.rateLimitMaxRequests,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, _response, next) => {
    next(
      new AppError({
        message: "Too many requests",
        statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
        code: "RATE_LIMIT_EXCEEDED",
        details: "Request limit exceeded. Please retry after the rate-limit window resets.",
      }),
    );
  },
});
