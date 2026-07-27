import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type { TradeQuery } from "../schemas/query.schemas.js";
export class TradeRepository {
  findPage(portfolioId: string, query: TradeQuery) {
    const where: Prisma.TradeWhereInput = {
      portfolioId,
      ...(query.side ? { side: query.side } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.q
        ? {
            OR: [
              { symbol: { contains: query.q, mode: "insensitive" } },
              { tradeReference: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    return prisma.$transaction([
      prisma.trade.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortOrder },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.trade.count({ where }),
    ]);
  }
  findAll(portfolioId: string) {
    return prisma.trade.findMany({ where: { portfolioId }, orderBy: { exitAt: "desc" } });
  }
}
