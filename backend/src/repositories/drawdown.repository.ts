import { prisma } from "../lib/prisma.js";
export class DrawdownRepository {
  findAll(portfolioId: string) {
    return prisma.drawdownHistory.findMany({
      where: { equityHistory: { portfolioId } },
      include: { equityHistory: { select: { valuationDate: true } } },
      orderBy: { equityHistory: { valuationDate: "asc" } },
    });
  }
}
