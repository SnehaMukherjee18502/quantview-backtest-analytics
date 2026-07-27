import type { Decimal } from "@prisma/client/runtime/client";
import { HTTP_STATUS } from "../constants/http.js";
import { DailyReturnRepository } from "../repositories/daily-return.repository.js";
import { DisclosureRepository } from "../repositories/disclosure.repository.js";
import { DrawdownRepository } from "../repositories/drawdown.repository.js";
import { EquityRepository } from "../repositories/equity.repository.js";
import { PerformanceMetricRepository } from "../repositories/performance-metric.repository.js";
import { PortfolioRepository } from "../repositories/portfolio.repository.js";
import { StrategyRepository } from "../repositories/strategy.repository.js";
import { TradeRepository } from "../repositories/trade.repository.js";
import type { TradeQuery } from "../schemas/query.schemas.js";
import { AppError } from "../utils/app-error.js";

const number = (value: Decimal) => value.toNumber();
const date = (value: Date) => value.toISOString().slice(0, 10);
const status = (value: string) =>
  value
    .split("_")
    .map((part) => part[0]! + part.slice(1).toLowerCase())
    .join("-");

export class ContextService {
  private readonly strategies = new StrategyRepository();
  private readonly portfolios = new PortfolioRepository();
  async resolve(strategyId?: string, portfolioId?: string) {
    if (portfolioId) {
      const portfolio = await this.portfolios.findById(portfolioId);
      if (!portfolio)
        throw new AppError({
          message: "Portfolio not found",
          statusCode: HTTP_STATUS.NOT_FOUND,
          code: "PORTFOLIO_NOT_FOUND",
          details: "The requested portfolio does not exist.",
        });
      return portfolio;
    }
    const strategy = strategyId
      ? await this.strategies.findById(strategyId)
      : await this.strategies.findDefault();
    if (!strategy)
      throw new AppError({
        message: "Strategy not found",
        statusCode: HTTP_STATUS.NOT_FOUND,
        code: "STRATEGY_NOT_FOUND",
        details: "No eligible strategy is available.",
      });
    const portfolio = await this.portfolios.findFirstByStrategy(strategy.id);
    if (!portfolio)
      throw new AppError({
        message: "Portfolio not found",
        statusCode: HTTP_STATUS.NOT_FOUND,
        code: "PORTFOLIO_NOT_FOUND",
        details: "The strategy has no portfolio.",
      });
    return portfolio;
  }
}

export class StrategyService {
  private readonly repository = new StrategyRepository();
  async list() {
    const strategies = await this.repository.findAll();
    return strategies.map((item) => ({
      id: item.id,
      name: item.name,
      code: item.code,
      version: item.version,
      status: status(item.status),
      description: item.description,
      universe: item.universe,
      timeframe: item.timeframe,
      inception: date(item.inceptionDate),
      lastUpdated: item.updatedAt.toISOString(),
    }));
  }
}

export class PortfolioService {
  private readonly context = new ContextService();
  private readonly portfolios = new PortfolioRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const latest = await this.portfolios.findLatestEquity(portfolio.id);
    const endingCapital = latest ? number(latest.netAssetValue) : number(portfolio.initialCapital);
    const initialCapital = number(portfolio.initialCapital);
    return {
      id: portfolio.id,
      strategyId: portfolio.strategyId,
      name: portfolio.name,
      currency: portfolio.currency,
      initialCapital,
      endingCapital,
      netProfit: endingCapital - initialCapital,
      totalReturn: (endingCapital / initialCapital - 1) * 100,
      asOf: latest ? date(latest.valuationDate) : null,
    };
  }
}

export class EquityService {
  private readonly context = new ContextService();
  private readonly repository = new EquityRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const points = await this.repository.findAll(portfolio.id);
    return {
      portfolioId: portfolio.id,
      points: points.map((point) => ({
        date: date(point.valuationDate),
        equity: number(point.netAssetValue),
      })),
    };
  }
}
export class DrawdownService {
  private readonly context = new ContextService();
  private readonly repository = new DrawdownRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const points = await this.repository.findAll(portfolio.id);
    return {
      portfolioId: portfolio.id,
      points: points.map((point) => ({
        date: date(point.equityHistory.valuationDate),
        drawdown: number(point.drawdownValue),
      })),
    };
  }
}
export class DailyReturnService {
  private readonly context = new ContextService();
  private readonly repository = new DailyReturnRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const points = await this.repository.findAll(portfolio.id);
    return {
      portfolioId: portfolio.id,
      points: points.map((point) => ({
        date: date(point.equityHistory.valuationDate),
        ret: number(point.returnRate),
      })),
    };
  }
}

export class MetricsService {
  private readonly context = new ContextService();
  private readonly metrics = new PerformanceMetricRepository();
  private readonly portfolios = new PortfolioRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const [metric, equity] = await Promise.all([
      this.metrics.findLatest(portfolio.id),
      this.portfolios.findLatestEquity(portfolio.id),
    ]);
    if (!metric)
      throw new AppError({
        message: "Metrics not found",
        statusCode: HTTP_STATUS.NOT_FOUND,
        code: "METRICS_NOT_FOUND",
        details: "The portfolio has no calculated metrics.",
      });
    const initialCapital = number(portfolio.initialCapital);
    const endingCapital = equity ? number(equity.netAssetValue) : initialCapital;
    return {
      portfolioId: portfolio.id,
      initialCapital,
      endingCapital,
      netProfit: endingCapital - initialCapital,
      totalReturn: (endingCapital / initialCapital - 1) * 100,
      sharpe: number(metric.sharpeRatio),
      sortino: number(metric.sortinoRatio),
      calmar: number(metric.calmarRatio),
      winRate: number(metric.winRate) * 100,
      profitFactor: number(metric.profitFactor),
      recovery: number(metric.recoveryFactor),
      maxDrawdown: number(metric.maxDrawdown) * 100,
      expectancy: number(metric.expectancy),
      avgWin: number(metric.averageWin),
      avgLoss: number(metric.averageLoss),
      calculatedAt: metric.calculatedAt.toISOString(),
    };
  }
}

export class TradeService {
  private readonly context = new ContextService();
  private readonly repository = new TradeRepository();
  async get(query: TradeQuery) {
    const portfolio = await this.context.resolve(undefined, query.portfolioId);
    const [trades, totalItems] = await this.repository.findPage(portfolio.id, query);
    return {
      data: trades.map((trade) => ({
        id: trade.tradeReference,
        symbol: trade.symbol,
        side: status(trade.side),
        entry: number(trade.entryPrice),
        exit: number(trade.exitPrice),
        quantity: number(trade.quantity),
        pnl: number(trade.pnl),
        returnPct: number(trade.returnRate) * 100,
        status: status(trade.status),
        entryTime: trade.entryAt.toISOString(),
        exitTime: trade.exitAt.toISOString(),
        holdingPeriodH: Math.round((trade.exitAt.getTime() - trade.entryAt.getTime()) / 3_600_000),
        commission: number(trade.commission),
        slippage: number(trade.slippage),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages: Math.ceil(totalItems / query.limit),
        hasNextPage: query.page * query.limit < totalItems,
        hasPrevPage: query.page > 1,
      },
    };
  }
}

export class DisclosureService {
  private readonly context = new ContextService();
  private readonly repository = new DisclosureRepository();
  async get(strategyId?: string) {
    const portfolio = await this.context.resolve(strategyId);
    const disclosures = await this.repository.findAll(portfolio.strategyId);
    return disclosures.map((item) => ({
      id: item.id,
      category: item.category.toLowerCase(),
      title: item.title,
      body: item.content,
      order: item.displayOrder,
    }));
  }
}
export class AllocationService {
  private readonly context = new ContextService();
  private readonly trades = new TradeRepository();
  async get(strategyId?: string, portfolioId?: string) {
    const portfolio = await this.context.resolve(strategyId, portfolioId);
    const trades = await this.trades.findAll(portfolio.id);
    const totals = new Map<string, { symbol: string; side: string; notional: number }>();
    for (const trade of trades) {
      const notional = Math.abs(number(trade.exitPrice) * number(trade.quantity));
      const current = totals.get(trade.symbol) ?? {
        symbol: trade.symbol,
        side: status(trade.side),
        notional: 0,
      };
      current.notional += notional;
      totals.set(trade.symbol, current);
    }
    const total = [...totals.values()].reduce((sum, item) => sum + item.notional, 0);
    return {
      portfolioId: portfolio.id,
      allocations: [...totals.values()]
        .map((item) => ({ ...item, weight: total === 0 ? 0 : item.notional / total }))
        .sort((a, b) => b.weight - a.weight),
    };
  }
}
