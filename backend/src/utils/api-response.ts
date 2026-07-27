import type { Response } from "express";

export interface SuccessEnvelope<TData> {
  success: true;
  message: string;
  timestamp: string;
  requestId: string;
  data: TData;
}

export interface ErrorEnvelope {
  success: false;
  message: string;
  timestamp: string;
  requestId: string;
  error: {
    code: string;
    details: string;
  };
}
export interface Pagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function sendSuccess<TData>(
  response: Response,
  requestId: string,
  data: TData,
  statusCode = 200,
): Response<SuccessEnvelope<TData>> {
  return response.status(statusCode).json({
    success: true,
    message: "Success",
    timestamp: new Date().toISOString(),
    requestId,
    data,
  });
}
export function sendPaginated<TData>(
  response: Response,
  requestId: string,
  data: TData,
  pagination: Pagination,
): Response<SuccessEnvelope<TData> & { pagination: Pagination }> {
  return response
    .status(200)
    .json({
      success: true,
      message: "Success",
      timestamp: new Date().toISOString(),
      requestId,
      data,
      pagination,
    });
}

export function sendError(
  response: Response,
  requestId: string,
  statusCode: number,
  message: string,
  code: string,
  details: string,
): Response<ErrorEnvelope> {
  return response.status(statusCode).json({
    success: false,
    message,
    timestamp: new Date().toISOString(),
    requestId,
    error: { code, details },
  });
}
