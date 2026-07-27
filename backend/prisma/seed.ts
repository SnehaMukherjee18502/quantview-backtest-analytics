import "dotenv/config";

import { randomUUID } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";
import {
  DisclosureCategory,
  Prisma,
  PrismaClient,
  StrategyStatus,
  TradeSide,
  TradeStatus,
} from "@prisma/client";

const TRADING_DAYS = 252;
const TRADES_PER_PORTFOLIO = 96;
const COMMISSION_PER_SHARE = 0.005;
const SLIPPAGE_RATE = 0.0008;
const ANNUALIZATION_DAYS = 252;

type Allocation = {
  symbol: string;
  weight: number;
  side: TradeSide;
  referencePrice: number;
};

type StrategySeed = {
  code: string;
  name: string;
  version: string;
  description: string;
  universe: string;
  timeframe: string;
  portfolioName: string;
  initialCapital: number;
  allocation: readonly Allocation[];
  returnProfile: ReturnProfile;
};

type ReturnProfile = {
  dailyDrift: number;
  cycleAmplitude: number;
  secondaryAmplitude: number;
  pullbackAmplitude: number;
  phase: number;
  shocks: ReadonlyMap<number, number>;
};

type DailyPoint = {
  date: Date;
  returnRate: number;
  netAssetValue: number;
  drawdown: number;
};

type TradePoint = {
  tradeReference: string;
  symbol: string;
  side: TradeSide;
  status: TradeStatus;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  returnRate: number;
  commission: number;
  slippage: number;
  entryAt: Date;
  exitAt: Date;
};

type MetricPoint = {
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  winRate: number;
  profitFactor: number;
  recoveryFactor: number;
  maxDrawdown: number;
  expectancy: number;
  averageWin: number;
  averageLoss: number;
};

const strategySeeds: readonly StrategySeed[] = [
  {
    code: "MCM-ALPHA",
    name: "Meridian Cross-Sectional Momentum",
    version: "4.2.1",
    description:
      "Cross-sectional momentum on liquid US large-cap equities with volatility-scaled long and short baskets, daily rebalance discipline, and intraday risk gates.",
    universe: "US large-cap equities and liquid index ETFs",
    timeframe: "Daily signals with intraday exits",
    portfolioName: "MCM Alpha Institutional Paper Portfolio",
    initialCapital: 1_000_000,
    allocation: [
      { symbol: "NVDA", weight: 0.16, side: TradeSide.LONG, referencePrice: 132 },
      { symbol: "MSFT", weight: 0.14, side: TradeSide.LONG, referencePrice: 418 },
      { symbol: "META", weight: 0.12, side: TradeSide.LONG, referencePrice: 512 },
      { symbol: "AVGO", weight: 0.11, side: TradeSide.LONG, referencePrice: 186 },
      { symbol: "AMZN", weight: 0.1, side: TradeSide.LONG, referencePrice: 218 },
      { symbol: "GOOGL", weight: 0.09, side: TradeSide.LONG, referencePrice: 192 },
      { symbol: "AAPL", weight: 0.08, side: TradeSide.LONG, referencePrice: 238 },
      { symbol: "TSLA", weight: 0.08, side: TradeSide.SHORT, referencePrice: 355 },
      { symbol: "XOM", weight: 0.07, side: TradeSide.SHORT, referencePrice: 112 },
      { symbol: "JPM", weight: 0.05, side: TradeSide.SHORT, referencePrice: 244 },
    ],
    returnProfile: {
      dailyDrift: 0.00046,
      cycleAmplitude: 0.0048,
      secondaryAmplitude: 0.0024,
      pullbackAmplitude: 0.0019,
      phase: 0.35,
      shocks: new Map([
        [31, -0.018],
        [32, -0.011],
        [76, -0.026],
        [77, 0.009],
        [128, -0.019],
        [174, -0.031],
        [175, 0.012],
        [218, -0.014],
      ]),
    },
  },
  {
    code: "ODT-CORE",
    name: "Orion Defensive Trend",
    version: "2.7.0",
    description:
      "Diversified defensive trend allocation across liquid index, duration, commodity, and dollar exposures with volatility targeting and drawdown-aware de-risking.",
    universe: "Liquid US index, treasury, commodity, and currency ETFs",
    timeframe: "Daily trend signals with end-of-day execution",
    portfolioName: "Orion Defensive Trend Model Portfolio",
    initialCapital: 750_000,
    allocation: [
      { symbol: "GLD", weight: 0.2, side: TradeSide.LONG, referencePrice: 242 },
      { symbol: "IEF", weight: 0.16, side: TradeSide.LONG, referencePrice: 95 },
      { symbol: "TLT", weight: 0.13, side: TradeSide.LONG, referencePrice: 91 },
      { symbol: "UUP", weight: 0.11, side: TradeSide.LONG, referencePrice: 29 },
      { symbol: "XLE", weight: 0.1, side: TradeSide.LONG, referencePrice: 88 },
      { symbol: "SPY", weight: 0.1, side: TradeSide.LONG, referencePrice: 602 },
      { symbol: "QQQ", weight: 0.08, side: TradeSide.SHORT, referencePrice: 516 },
      { symbol: "HYG", weight: 0.07, side: TradeSide.SHORT, referencePrice: 79 },
      { symbol: "EEM", weight: 0.05, side: TradeSide.SHORT, referencePrice: 44 },
    ],
    returnProfile: {
      dailyDrift: 0.00029,
      cycleAmplitude: 0.0027,
      secondaryAmplitude: 0.0015,
      pullbackAmplitude: 0.0011,
      phase: 1.2,
      shocks: new Map([
        [45, -0.009],
        [102, -0.014],
        [103, 0.005],
        [169, -0.011],
        [209, -0.016],
        [210, 0.007],
      ]),
    },
  },
];

const disclosureTemplates: ReadonlyArray<{
  category: DisclosureCategory;
  title: string;
  content: string;
}> = [
  {
    category: DisclosureCategory.RISK,
    title: "Risk Notice",
    content:
      "Backtested performance is hypothetical and does not represent actual client trading. Market liquidity, borrow availability, execution latency, and behavioral effects can materially change realised returns.",
  },
  {
    category: DisclosureCategory.DATA,
    title: "Data Methodology",
    content:
      "Prices are represented as split- and corporate-action-adjusted liquid-market observations. The strategy universe applies liquidity, price, and tradability constraints before signal construction.",
  },
  {
    category: DisclosureCategory.BACKTEST,
    title: "Execution Assumptions",
    content:
      "Trade economics include a five-mill per-share commission and four basis points of modeled slippage on price movement. Positions are volatility-scaled and risk-controlled at the portfolio level.",
  },
  {
    category: DisclosureCategory.SOURCES,
    title: "Reference Sources",
    content:
      "Benchmark and risk-free comparisons use broad US equity total-return and three-month Treasury reference series. Results should be evaluated with the full investment methodology and limitations.",
  },
];

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function asDecimal(value: number, decimals = 8): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(decimals));
}

function businessDays(startDate: Date, count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date(startDate);

  while (days.length < count) {
    const dayOfWeek = cursor.getUTCDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) days.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

function returnForDay(day: number, profile: ReturnProfile): number {
  const cyclicalSignal =
    profile.cycleAmplitude * Math.sin(day * 0.31 + profile.phase) +
    profile.secondaryAmplitude * Math.cos(day * 0.113 + profile.phase * 1.7) +
    profile.pullbackAmplitude * Math.sin(day * 0.71 + profile.phase * 2.3);
  const regimeTilt = day < 58 ? 0.00016 : day < 124 ? -0.00009 : day < 190 ? 0.00011 : 0.00002;
  const shock = profile.shocks.get(day) ?? 0;
  const recovery =
    profile.shocks.get(day - 1) !== undefined ? Math.abs(profile.shocks.get(day - 1) ?? 0) * 0.18 : 0;

  return round(clamp(profile.dailyDrift + cyclicalSignal + regimeTilt + shock + recovery, -0.045, 0.04), 8);
}

function buildDailyPoints(
  initialCapital: number,
  profile: ReturnProfile,
  dates: readonly Date[],
): DailyPoint[] {
  let netAssetValue = initialCapital;
  let peak = initialCapital;

  return dates.map((date, index) => {
    const returnRate = returnForDay(index, profile);
    netAssetValue = round(netAssetValue * (1 + returnRate), 4);
    peak = Math.max(peak, netAssetValue);
    return {
      date,
      returnRate,
      netAssetValue,
      drawdown: round(netAssetValue / peak - 1, 8),
    };
  });
}

function intervalLengths(totalDays: number, tradeCount: number): number[] {
  const baseLength = Math.floor(totalDays / tradeCount);
  const extraDays = totalDays % tradeCount;

  return Array.from(
    { length: tradeCount },
    (_, index) => baseLength + ((index * 37) % tradeCount < extraDays ? 1 : 0),
  );
}

function timeOnDate(date: Date, hours: number, minutes: number): Date {
  const timestamp = new Date(date);
  timestamp.setUTCHours(hours, minutes, 0, 0);
  return timestamp;
}

function buildTrades(seed: StrategySeed, points: readonly DailyPoint[]): TradePoint[] {
  const lengths = intervalLengths(points.length, TRADES_PER_PORTFOLIO);
  let startIndex = 0;

  return lengths.map((length, index) => {
    const endIndex = startIndex + length - 1;
    const startNav = startIndex === 0 ? seed.initialCapital : points[startIndex - 1]!.netAssetValue;
    const endNav = points[endIndex]!.netAssetValue;
    const pnl = round(endNav - startNav, 4);
    const allocation = seed.allocation[index % seed.allocation.length]!;
    const entryPrice = round(
      allocation.referencePrice * (1 + 0.06 * Math.sin(index * 0.49 + allocation.weight * 10)),
      6,
    );
    const targetNotional = startNav * clamp(allocation.weight * 3, 0.15, 0.62);
    const quantity = round(targetNotional / entryPrice, 6);
    const commission = round(quantity * COMMISSION_PER_SHARE, 4);
    const pnlMagnitude = Math.abs(pnl);
    const priceDifference =
      pnl >= 0
        ? (pnlMagnitude + commission) / (quantity * (1 - SLIPPAGE_RATE))
        : Math.max(0.000001, (pnlMagnitude - commission) / (quantity * (1 + SLIPPAGE_RATE)));
    const priceDirection = (pnl >= 0 ? 1 : -1) * (allocation.side === TradeSide.LONG ? 1 : -1);
    const exitPrice = round(entryPrice + priceDirection * priceDifference, 6);
    const slippage = round(Math.abs(exitPrice - entryPrice) * quantity * SLIPPAGE_RATE, 4);
    const returnRate = round(pnl / targetNotional, 8);
    const status =
      returnRate >= 0.018
        ? TradeStatus.TARGET
        : returnRate <= -0.012
          ? TradeStatus.STOPPED
          : TradeStatus.CLOSED;
    const trade = {
      tradeReference: `${seed.code}-${String(index + 1).padStart(3, "0")}`,
      symbol: allocation.symbol,
      side: allocation.side,
      status,
      entryPrice,
      exitPrice,
      quantity,
      pnl,
      returnRate,
      commission,
      slippage,
      entryAt: timeOnDate(points[startIndex]!.date, 14, 35),
      exitAt: timeOnDate(points[endIndex]!.date, 20, 55),
    };
    startIndex = endIndex + 1;
    return trade;
  });
}

function mean(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function standardDeviation(values: readonly number[], average: number): number {
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

function buildMetrics(
  initialCapital: number,
  points: readonly DailyPoint[],
  trades: readonly TradePoint[],
): MetricPoint {
  const returns = points.map((point) => point.returnRate);
  const averageReturn = mean(returns);
  const volatility = standardDeviation(returns, averageReturn);
  const downsideDeviation = Math.sqrt(mean(returns.map((value) => (value < 0 ? value ** 2 : 0))));
  const endingCapital = points[points.length - 1]!.netAssetValue;
  const totalReturn = endingCapital / initialCapital - 1;
  const annualizedReturn = (1 + totalReturn) ** (ANNUALIZATION_DAYS / returns.length) - 1;
  const maxDrawdown = Math.min(...points.map((point) => point.drawdown));
  const wins = trades.filter((trade) => trade.pnl > 0);
  const losses = trades.filter((trade) => trade.pnl <= 0);
  const grossWin = wins.reduce((total, trade) => total + trade.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((total, trade) => total + trade.pnl, 0));
  const averageWin = grossWin / Math.max(wins.length, 1);
  const averageLoss = -grossLoss / Math.max(losses.length, 1);
  const winRate = wins.length / trades.length;
  const expectancy = winRate * averageWin + (1 - winRate) * averageLoss;

  return {
    sharpeRatio: round((averageReturn / volatility) * Math.sqrt(ANNUALIZATION_DAYS), 8),
    sortinoRatio: round((averageReturn / downsideDeviation) * Math.sqrt(ANNUALIZATION_DAYS), 8),
    calmarRatio: round(annualizedReturn / Math.abs(maxDrawdown), 8),
    winRate: round(winRate, 8),
    profitFactor: round(grossWin / grossLoss, 8),
    recoveryFactor: round((endingCapital - initialCapital) / Math.abs(maxDrawdown * initialCapital), 8),
    maxDrawdown: round(maxDrawdown, 8),
    expectancy: round(expectancy, 4),
    averageWin: round(averageWin, 4),
    averageLoss: round(averageLoss, 4),
  };
}

function assertConsistent(
  initialCapital: number,
  points: readonly DailyPoint[],
  trades: readonly TradePoint[],
): void {
  const compoundedEndingValue = points.reduce(
    (value, point) => round(value * (1 + point.returnRate), 4),
    initialCapital,
  );
  const endingValue = points[points.length - 1]!.netAssetValue;
  const tradePnl = round(
    trades.reduce((total, trade) => total + trade.pnl, 0),
    4,
  );
  const portfolioPnl = round(endingValue - initialCapital, 4);

  if (compoundedEndingValue !== endingValue) {
    throw new Error("Daily returns do not reproduce the seeded equity curve.");
  }
  if (tradePnl !== portfolioPnl) {
    throw new Error("Seeded trade PnL does not reconcile to portfolio equity change.");
  }
  if (points.some((point) => point.drawdown > 0)) {
    throw new Error("Drawdown cannot be positive.");
  }
}

function decimalData(value: number, decimals: number): Prisma.Decimal {
  return asDecimal(value, decimals);
}

function requireDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required to seed the database.");
  return databaseUrl;
}

async function removeExistingSeedData(prisma: PrismaClient, codes: readonly string[]): Promise<void> {
  const existingStrategies = await prisma.strategy.findMany({
    where: { code: { in: [...codes] } },
    include: { portfolios: { select: { id: true } } },
  });
  const strategyIds = existingStrategies.map((strategy) => strategy.id);
  const portfolioIds = existingStrategies.flatMap((strategy) =>
    strategy.portfolios.map((portfolio) => portfolio.id),
  );

  if (portfolioIds.length > 0) {
    await prisma.trade.deleteMany({ where: { portfolioId: { in: portfolioIds } } });
    await prisma.performanceMetric.deleteMany({ where: { portfolioId: { in: portfolioIds } } });
    const equityIds = await prisma.equityHistory.findMany({
      where: { portfolioId: { in: portfolioIds } },
      select: { id: true },
    });
    const ids = equityIds.map((record) => record.id);
    await prisma.drawdownHistory.deleteMany({ where: { equityHistoryId: { in: ids } } });
    await prisma.dailyReturn.deleteMany({ where: { equityHistoryId: { in: ids } } });
    await prisma.equityHistory.deleteMany({ where: { portfolioId: { in: portfolioIds } } });
    await prisma.portfolio.deleteMany({ where: { id: { in: portfolioIds } } });
  }

  if (strategyIds.length > 0) {
    await prisma.disclosure.deleteMany({ where: { strategyId: { in: strategyIds } } });
    await prisma.strategy.deleteMany({ where: { id: { in: strategyIds } } });
  }
}

async function createStrategyDataset(
  prisma: PrismaClient,
  seed: StrategySeed,
  dates: readonly Date[],
): Promise<void> {
  const strategyId = randomUUID();
  const portfolioId = randomUUID();
  const points = buildDailyPoints(seed.initialCapital, seed.returnProfile, dates);
  const trades = buildTrades(seed, points);
  const metrics = buildMetrics(seed.initialCapital, points, trades);
  assertConsistent(seed.initialCapital, points, trades);

  await prisma.strategy.create({
    data: {
      id: strategyId,
      code: seed.code,
      name: seed.name,
      version: seed.version,
      status: StrategyStatus.LIVE_PAPER,
      description: seed.description,
      universe: seed.universe,
      timeframe: seed.timeframe,
      inceptionDate: dates[0]!,
    },
  });
  await prisma.portfolio.create({
    data: {
      id: portfolioId,
      strategyId,
      name: seed.portfolioName,
      currency: "USD",
      initialCapital: decimalData(seed.initialCapital, 4),
    },
  });
  await prisma.equityHistory.createMany({
    data: points.map((point) => ({
      id: randomUUID(),
      portfolioId,
      valuationDate: point.date,
      netAssetValue: decimalData(point.netAssetValue, 4),
    })),
  });
  const equityRecords = await prisma.equityHistory.findMany({
    where: { portfolioId },
    select: { id: true, valuationDate: true },
  });
  const equityByDate = new Map(
    equityRecords.map((record) => [record.valuationDate.toISOString().slice(0, 10), record.id]),
  );

  await prisma.drawdownHistory.createMany({
    data: points.map((point) => ({
      equityHistoryId: equityByDate.get(point.date.toISOString().slice(0, 10))!,
      drawdownValue: decimalData(point.drawdown, 8),
    })),
  });
  await prisma.dailyReturn.createMany({
    data: points.map((point) => ({
      equityHistoryId: equityByDate.get(point.date.toISOString().slice(0, 10))!,
      returnRate: decimalData(point.returnRate, 8),
    })),
  });
  await prisma.trade.createMany({
    data: trades.map((trade) => ({
      id: randomUUID(),
      portfolioId,
      tradeReference: trade.tradeReference,
      symbol: trade.symbol,
      side: trade.side,
      status: trade.status,
      entryPrice: decimalData(trade.entryPrice, 6),
      exitPrice: decimalData(trade.exitPrice, 6),
      quantity: decimalData(trade.quantity, 6),
      pnl: decimalData(trade.pnl, 4),
      returnRate: decimalData(trade.returnRate, 8),
      commission: decimalData(trade.commission, 4),
      slippage: decimalData(trade.slippage, 4),
      entryAt: trade.entryAt,
      exitAt: trade.exitAt,
    })),
  });
  await prisma.performanceMetric.create({
    data: {
      portfolioId,
      sharpeRatio: decimalData(metrics.sharpeRatio, 8),
      sortinoRatio: decimalData(metrics.sortinoRatio, 8),
      calmarRatio: decimalData(metrics.calmarRatio, 8),
      winRate: decimalData(metrics.winRate, 8),
      profitFactor: decimalData(metrics.profitFactor, 8),
      recoveryFactor: decimalData(metrics.recoveryFactor, 8),
      maxDrawdown: decimalData(metrics.maxDrawdown, 8),
      expectancy: decimalData(metrics.expectancy, 4),
      averageWin: decimalData(metrics.averageWin, 4),
      averageLoss: decimalData(metrics.averageLoss, 4),
    },
  });
  await prisma.disclosure.createMany({
    data: disclosureTemplates.map((disclosure, index) => ({
      id: randomUUID(),
      strategyId,
      category: disclosure.category,
      title: disclosure.title,
      content: disclosure.content,
      displayOrder: index + 1,
    })),
  });
}

async function main(): Promise<void> {
  const dates = businessDays(new Date("2025-01-02T00:00:00.000Z"), TRADING_DAYS);

  if (process.env.SEED_DRY_RUN === "true") {
    for (const seed of strategySeeds) {
      const points = buildDailyPoints(seed.initialCapital, seed.returnProfile, dates);
      const trades = buildTrades(seed, points);
      buildMetrics(seed.initialCapital, points, trades);
      assertConsistent(seed.initialCapital, points, trades);
    }
    process.stdout.write("QuantView seed dry run completed: all portfolio reconciliations passed.\n");
    return;
  }

  const adapter = new PrismaPg({ connectionString: requireDatabaseUrl() });
  const prisma = new PrismaClient({ adapter });

  try {
    await removeExistingSeedData(
      prisma,
      strategySeeds.map((seed) => seed.code),
    );
    for (const seed of strategySeeds) await createStrategyDataset(prisma, seed, dates);
    process.stdout.write(
      "QuantView seed completed: 2 strategies, 2 portfolios, 504 valuation days, and 192 reconciled trades.\n",
    );
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`);
  process.exitCode = 1;
});
