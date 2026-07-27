import { Router } from "express";
import {
  getAllocation,
  getDisclosures,
  getDrawdowns,
  getEquity,
  getMetrics,
  getPortfolio,
  getReturns,
  getStrategies,
  getTrades,
} from "../controllers/analytics.controller.js";

export const analyticsRouter = Router();
analyticsRouter.get("/strategies", getStrategies);
analyticsRouter.get("/portfolio", getPortfolio);
analyticsRouter.get("/allocation", getAllocation);
analyticsRouter.get("/equity", getEquity);
analyticsRouter.get("/drawdowns", getDrawdowns);
analyticsRouter.get("/returns", getReturns);
analyticsRouter.get("/trades", getTrades);
analyticsRouter.get("/metrics", getMetrics);
analyticsRouter.get("/disclosures", getDisclosures);
