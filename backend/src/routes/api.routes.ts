import { Router } from "express";

import { apiRateLimiter } from "../middleware/rate-limit.js";
import { analyticsRouter } from "./analytics.routes.js";

export const apiRouter = Router();

apiRouter.use(apiRateLimiter);
apiRouter.use(analyticsRouter);
