import { prisma } from "../lib/prisma.js";
export class DailyReturnRepository {
  findAll(portfolioId: string) {
    return prisma.dailyReturn.findMany({
      where: { equityHistory: { portfolioId } },
      include: { equityHistory: { select: { valuationDate: true } } },
      orderBy: { equityHistory: { valuationDate: "asc" } },
    });
  }
}
