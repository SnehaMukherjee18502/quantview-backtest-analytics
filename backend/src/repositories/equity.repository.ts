import { prisma } from "../lib/prisma.js";
export class EquityRepository {
  findAll(portfolioId: string) {
    return prisma.equityHistory.findMany({ where: { portfolioId }, orderBy: { valuationDate: "asc" } });
  }
}
