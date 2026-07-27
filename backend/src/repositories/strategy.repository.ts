import { prisma } from "../lib/prisma.js";

export class StrategyRepository {
  findAll() {
    return prisma.strategy.findMany({ orderBy: { code: "asc" } });
  }
  findById(id: string) {
    return prisma.strategy.findUnique({ where: { id } });
  }
  findDefault() {
    return prisma.strategy.findFirst({ where: { status: { not: "ARCHIVED" } }, orderBy: { code: "asc" } });
  }
}
