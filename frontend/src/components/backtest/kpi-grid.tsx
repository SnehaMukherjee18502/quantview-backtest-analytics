import { KPICard } from "./kpi-card";
import { fmtNum, fmtPct, fmtUSD, fmtUSDc } from "@/lib/format";
import type { Backtest } from "@/lib/backtest-data";

export function KPIGrid({ m }: { m: Backtest["metrics"] }) {
  const items = [
    {
      label: "Net Profit",
      value: m.netProfit,
      format: fmtUSD,
      tone: "pos" as const,
      accent: "primary" as const,
      delta: m.totalReturn,
    },
    {
      label: "Total Return",
      value: m.totalReturn,
      format: (v: number) => fmtPct(v),
      tone: "pos" as const,
      accent: "info" as const,
    },
    { label: "Initial Capital", value: m.initialCapital, format: fmtUSD },
    { label: "Ending Capital", value: m.endingCapital, format: fmtUSD, accent: "primary" as const },
    {
      label: "Sharpe Ratio",
      value: m.sharpe,
      format: (v: number) => fmtNum(v, 2),
      accent: "info" as const,
      hint: "annualized",
    },
    {
      label: "Sortino Ratio",
      value: m.sortino,
      format: (v: number) => fmtNum(v, 2),
      accent: "info" as const,
      hint: "downside vol",
    },
    {
      label: "Calmar Ratio",
      value: m.calmar,
      format: (v: number) => fmtNum(v, 2),
      accent: "info" as const,
    },
    {
      label: "Win Rate",
      value: m.winRate,
      format: (v: number) => fmtPct(v, 1),
      accent: "accent" as const,
    },
    {
      label: "Profit Factor",
      value: m.profitFactor,
      format: (v: number) => fmtNum(v, 2),
      accent: "accent" as const,
    },
    {
      label: "Recovery Factor",
      value: m.recovery,
      format: (v: number) => fmtNum(v, 2),
      accent: "accent" as const,
    },
    {
      label: "Max Drawdown",
      value: m.maxDrawdown,
      format: (v: number) => fmtPct(v, 2),
      tone: "neg" as const,
      accent: "warn" as const,
    },
    {
      label: "Expectancy",
      value: m.expectancy,
      format: (v: number) => fmtUSDc(v),
      tone: m.expectancy >= 0 ? ("pos" as const) : ("neg" as const),
    },
    { label: "Avg Win", value: m.avgWin, format: fmtUSDc, tone: "pos" as const },
    { label: "Avg Loss", value: m.avgLoss, format: fmtUSDc, tone: "neg" as const },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
      {items.map((it, i) => (
        <KPICard key={it.label} {...it} delay={i * 30} />
      ))}
    </div>
  );
}
