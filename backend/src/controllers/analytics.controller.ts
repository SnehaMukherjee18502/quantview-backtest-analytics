import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { HTTP_STATUS } from "../constants/http.js";
import {
  historyQuerySchema,
  portfolioQuerySchema,
  strategyQuerySchema,
  tradeQuerySchema,
} from "../schemas/query.schemas.js";
import {
  AllocationService,
  DailyReturnService,
  DisclosureService,
  DrawdownService,
  EquityService,
  MetricsService,
  PortfolioService,
  StrategyService,
  TradeService,
} from "../services/dashboard.services.js";
import { AppError } from "../utils/app-error.js";
import { sendPaginated, sendSuccess } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

function query<T>(schema: ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    throw new AppError({
      message: "Invalid query parameters",
      statusCode: HTTP_STATUS.BAD_REQUEST,
      code: "VALIDATION_ERROR",
      details: parsed.error.issues.map((issue) => issue.message).join("; "),
    });
  return parsed.data;
}
const strategies = new StrategyService();
const portfolios = new PortfolioService();
const equity = new EquityService();
const drawdowns = new DrawdownService();
const returns = new DailyReturnService();
const metrics = new MetricsService();
const trades = new TradeService();
const disclosures = new DisclosureService();
const allocation = new AllocationService();

export const getStrategies: RequestHandler = asyncHandler(async (request, response) => {
  sendSuccess(response, request.requestId, await strategies.list());
});
export const getPortfolio: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(portfolioQuerySchema, request.query);
  sendSuccess(response, request.requestId, await portfolios.get(value.strategyId, value.portfolioId));
});
export const getEquity: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(historyQuerySchema, request.query);
  sendSuccess(response, request.requestId, await equity.get(undefined, value.portfolioId));
});
export const getDrawdowns: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(historyQuerySchema, request.query);
  sendSuccess(response, request.requestId, await drawdowns.get(undefined, value.portfolioId));
});
export const getReturns: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(historyQuerySchema, request.query);
  sendSuccess(response, request.requestId, await returns.get(undefined, value.portfolioId));
});
export const getMetrics: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(historyQuerySchema, request.query);
  sendSuccess(response, request.requestId, await metrics.get(undefined, value.portfolioId));
});
export const getTrades: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(tradeQuerySchema, request.query);
  const result = await trades.get(value);
  sendPaginated(response, request.requestId, result.data, result.pagination);
});
export const getDisclosures: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(strategyQuerySchema, request.query);
  sendSuccess(response, request.requestId, await disclosures.get(value.strategyId));
});
export const getAllocation: RequestHandler = asyncHandler(async (request, response) => {
  const value = query(portfolioQuerySchema, request.query);
  sendSuccess(response, request.requestId, await allocation.get(value.strategyId, value.portfolioId));
});
