import { prisma } from "../lib/prisma.js";
export class PerformanceMetricRepository {
  findLatest(portfolioId: string) {
    return prisma.performanceMetric.findFirst({ where: { portfolioId }, orderBy: { calculatedAt: "desc" } });
  }
}
