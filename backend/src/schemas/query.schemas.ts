import { z } from "zod";

const uuid = z.string().uuid();
const optionalUuid = uuid.optional();

export const strategyQuerySchema = z.object({ strategyId: optionalUuid });
export const portfolioQuerySchema = z.object({ strategyId: optionalUuid, portfolioId: optionalUuid });
export const historyQuerySchema = z.object({ portfolioId: optionalUuid });
export const tradeQuerySchema = z.object({
  portfolioId: optionalUuid,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  q: z.string().trim().max(64).optional(),
  side: z.enum(["LONG", "SHORT"]).optional(),
  status: z.enum(["CLOSED", "STOPPED", "TARGET"]).optional(),
  sortBy: z
    .enum([
      "tradeReference",
      "symbol",
      "entryPrice",
      "exitPrice",
      "quantity",
      "pnl",
      "returnRate",
      "entryAt",
      "exitAt",
    ])
    .default("exitAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type TradeQuery = z.infer<typeof tradeQuerySchema>;
