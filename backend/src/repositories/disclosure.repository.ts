import { prisma } from "../lib/prisma.js";
export class DisclosureRepository {
  findAll(strategyId: string) {
    return prisma.disclosure.findMany({ where: { strategyId }, orderBy: { displayOrder: "asc" } });
  }
}
