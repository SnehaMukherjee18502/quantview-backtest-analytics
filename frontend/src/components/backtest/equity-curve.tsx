import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { EquityPoint } from "@/lib/backtest-data";
import { fmtCompact, fmtDate, fmtUSD } from "@/lib/format";
import { cn } from "@/lib/utils";

const ranges = [
  { key: "1M", days: 22 },
  { key: "3M", days: 66 },
  { key: "6M", days: 132 },
  { key: "1Y", days: 252 },
  { key: "ALL", days: Infinity },
] as const;

export function EquityCurve({ data, initial }: { data: EquityPoint[]; initial: number }) {
  const [range, setRange] = useState<(typeof ranges)[number]["key"]>("ALL");
  const slice = useMemo(() => {
    const r = ranges.find((x) => x.key === range)!;
    return r.days === Infinity ? data : data.slice(-r.days);
  }, [data, range]);
  const first = slice[0]?.equity ?? initial;
  const last = slice[slice.length - 1]?.equity ?? initial;
  const change = ((last - first) / first) * 100;
  const positive = change >= 0;

  return (
    <div data-reveal className="glass-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Equity Curve
          </h3>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {fmtUSD(last)}
            </span>
            <span
              className={cn("font-mono text-sm tabular-nums", positive ? "text-pos" : "text-neg")}
            >
              {positive ? "+" : ""}
              {change.toFixed(2)}%
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-full border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 p-1 text-xs">
          {ranges.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-full px-2.5 py-1 font-medium tracking-wide transition-colors",
                range === r.key
                  ? "bg-[color:var(--surface-2)] text-foreground shadow-inner"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[280px] w-full sm:h-[340px] lg:h-[380px]">
        <ResponsiveContainer>
          <AreaChart data={slice} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="eq-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="eq-stroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--info)" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                new Date(v).toLocaleDateString("en-US", { month: "short", year: "2-digit" })
              }
              minTickGap={40}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(v) => fmtCompact(v as number)}
              tick={{ fontSize: 11 }}
              domain={["auto", "auto"]}
            />
            <ReferenceLine y={initial} stroke="var(--hairline)" strokeDasharray="2 4" />
            <Tooltip
              content={<EqTooltip />}
              cursor={{ stroke: "var(--primary)", strokeOpacity: 0.4 }}
            />
            <Area
              type="monotone"
              dataKey="equity"
              stroke="url(#eq-stroke)"
              strokeWidth={2}
              fill="url(#eq-fill)"
              isAnimationActive
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function EqTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: EquityPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="glass-panel px-3 py-2 text-xs shadow-xl">
      <div className="text-muted-foreground">{fmtDate(p.date)}</div>
      <div className="mt-1 font-mono text-sm font-semibold tabular-nums">{fmtUSD(p.equity)}</div>
      <div className="font-mono text-[11px] tabular-nums text-neg">
        DD {(p.drawdown * 100).toFixed(2)}%
      </div>
    </div>
  );
}
