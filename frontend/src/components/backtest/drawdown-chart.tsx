import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { EquityPoint } from "@/lib/backtest-data";
import { fmtDate } from "@/lib/format";

export function DrawdownChart({ data }: { data: EquityPoint[] }) {
  const chart = data.map((d) => ({ date: d.date, dd: +(d.drawdown * 100).toFixed(3) }));
  const maxDD = Math.min(...chart.map((c) => c.dd));

  return (
    <div data-reveal className="glass-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Drawdown
          </h3>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-neg sm:text-3xl">
            {maxDD.toFixed(2)}%
          </div>
        </div>
        <div className="text-xs text-muted-foreground">Peak-to-trough, daily</div>
      </div>
      <div className="h-[220px] w-full sm:h-[260px]">
        <ResponsiveContainer>
          <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="dd-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--neg)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--neg)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              minTickGap={40}
              tickFormatter={(v) =>
                new Date(v).toLocaleDateString("en-US", { month: "short", year: "2-digit" })
              }
            />
            <YAxis
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              width={48}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              cursor={{ stroke: "var(--neg)", strokeOpacity: 0.4 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as { date: string; dd: number };
                return (
                  <div className="glass-panel px-3 py-2 text-xs shadow-xl">
                    <div className="text-muted-foreground">{fmtDate(p.date)}</div>
                    <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-neg">
                      {p.dd.toFixed(2)}%
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="dd"
              stroke="var(--neg)"
              strokeWidth={1.5}
              fill="url(#dd-fill)"
              isAnimationActive
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
