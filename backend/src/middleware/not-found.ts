import type { RequestHandler } from "express";

import { HTTP_STATUS } from "../constants/http.js";
import { AppError } from "../utils/app-error.js";

export const notFoundHandler: RequestHandler = (request, _response, next) => {
  next(
    new AppError({
      message: "Route not found",
      statusCode: HTTP_STATUS.NOT_FOUND,
      code: "ROUTE_NOT_FOUND",
      details: `No route matches ${request.method} ${request.originalUrl}.`,
    }),
  );
};
