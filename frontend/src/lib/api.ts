import type {
  Backtest,
  DailyReturn,
  Disclosure,
  EquityPoint,
  Metrics,
  Trade,
} from "./backtest-data";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:3000/api/v1";
type Envelope<T> =
  | { success: true; data: T; pagination?: { totalItems: number } }
  | { success: false; message: string };

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  const payload = (await response.json()) as Envelope<T>;
  if (!response.ok || !payload.success)
    throw new Error("message" in payload ? payload.message : "API request failed");
  return payload.data;
}

export async function loadBacktest(): Promise<Backtest> {
  const strategies = await get<Backtest["strategy"][]>("/strategies");
  const strategy = strategies[0];
  if (!strategy) throw new Error("No strategy is available.");
  const portfolio = await get<{ id: string }>(
    `/portfolio?strategyId=${encodeURIComponent(strategy.id)}`,
  );
  const [equity, drawdowns, daily, metrics, trades, disclosures] = await Promise.all([
    get<{ points: Array<Omit<EquityPoint, "drawdown">> }>(`/equity?portfolioId=${portfolio.id}`),
    get<{ points: Array<Pick<EquityPoint, "date" | "drawdown">> }>(
      `/drawdowns?portfolioId=${portfolio.id}`,
    ),
    get<{ points: DailyReturn[] }>(`/returns?portfolioId=${portfolio.id}`),
    get<Metrics>(`/metrics?portfolioId=${portfolio.id}`),
    get<Trade[]>(`/trades?portfolioId=${portfolio.id}&limit=200`),
    get<Disclosure[]>(`/disclosures?strategyId=${strategy.id}`),
  ]);
  const drawdownByDate = new Map(drawdowns.points.map((point) => [point.date, point.drawdown]));
  return {
    strategy,
    metrics,
    equity: equity.points.map((point) => ({
      ...point,
      drawdown: drawdownByDate.get(point.date) ?? 0,
    })),
    daily: daily.points,
    trades,
    disclosures,
  };
}
