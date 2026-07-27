import { prisma } from "../lib/prisma.js";

export class PortfolioRepository {
  findById(id: string) {
    return prisma.portfolio.findUnique({ where: { id }, include: { strategy: true } });
  }
  findFirstByStrategy(strategyId: string) {
    return prisma.portfolio.findFirst({
      where: { strategyId },
      include: { strategy: true },
      orderBy: { createdAt: "asc" },
    });
  }
  findLatestEquity(portfolioId: string) {
    return prisma.equityHistory.findFirst({ where: { portfolioId }, orderBy: { valuationDate: "desc" } });
  }
}
