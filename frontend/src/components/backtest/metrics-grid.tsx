import type { Backtest } from "@/lib/backtest-data";
import { fmtNum, fmtPct, fmtUSDc } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Activity,
  Gauge,
  LineChart,
  Shield,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Metric = {
  label: string;
  value: string;
  desc: string;
  icon: LucideIcon;
  score: number; // 0-100 for mini bar
  tone: "pos" | "neg" | "neutral";
};

export function MetricsGrid({ m }: { m: Backtest["metrics"] }) {
  const items: Metric[] = [
    {
      label: "Sharpe",
      value: fmtNum(m.sharpe, 2),
      desc: "Risk-adjusted return per unit of total volatility.",
      icon: Gauge,
      score: clamp((m.sharpe / 3) * 100),
      tone: "pos",
    },
    {
      label: "Sortino",
      value: fmtNum(m.sortino, 2),
      desc: "Downside-only variant of Sharpe; penalizes losses.",
      icon: Shield,
      score: clamp((m.sortino / 4) * 100),
      tone: "pos",
    },
    {
      label: "Calmar",
      value: fmtNum(m.calmar, 2),
      desc: "Annualized return relative to max drawdown.",
      icon: Activity,
      score: clamp((m.calmar / 4) * 100),
      tone: "pos",
    },
    {
      label: "Profit Factor",
      value: fmtNum(m.profitFactor, 2),
      desc: "Gross wins divided by gross losses.",
      icon: TrendingUp,
      score: clamp(((m.profitFactor - 1) / 2) * 100),
      tone: "pos",
    },
    {
      label: "Win Rate",
      value: fmtPct(m.winRate, 1),
      desc: "Fraction of trades closed profitably.",
      icon: Target,
      score: m.winRate,
      tone: "pos",
    },
    {
      label: "Recovery Factor",
      value: fmtNum(m.recovery, 2),
      desc: "Net profit divided by max drawdown in dollars.",
      icon: Zap,
      score: clamp((m.recovery / 6) * 100),
      tone: "pos",
    },
    {
      label: "Max Drawdown",
      value: fmtPct(m.maxDrawdown, 2),
      desc: "Worst peak-to-trough equity decline.",
      icon: TrendingDown,
      score: clamp(100 - Math.abs(m.maxDrawdown) * 6),
      tone: "neg",
    },
    {
      label: "Expectancy",
      value: fmtUSDc(m.expectancy),
      desc: "Average PnL expected per trade.",
      icon: LineChart,
      score: clamp(50 + m.expectancy / 40),
      tone: m.expectancy >= 0 ? "pos" : "neg",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {items.map((it) => (
        <div data-reveal key={it.label} className="glass-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[color:var(--hairline)] bg-[color:var(--surface-2)]/60">
              <it.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div
              className={cn(
                "font-mono text-lg font-semibold tabular-nums",
                it.tone === "pos" ? "text-pos" : it.tone === "neg" ? "text-neg" : "text-foreground",
              )}
            >
              {it.value}
            </div>
          </div>
          <div className="mt-3 text-sm font-medium">{it.label}</div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{it.desc}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-700",
                it.tone === "neg"
                  ? "bg-gradient-to-r from-[color:var(--warn)] to-[color:var(--neg)]"
                  : "bg-gradient-to-r from-[color:var(--primary)] to-[color:var(--pos)]",
              )}
              style={{ width: `${it.score}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function clamp(v: number) {
  return Math.max(4, Math.min(100, v));
}
