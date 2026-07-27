import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { DailyReturn } from "@/lib/backtest-data";
import { fmtDate } from "@/lib/format";

export function DailyReturns({ data }: { data: DailyReturn[] }) {
  const chart = data.slice(-120).map((d) => ({ date: d.date, ret: +(d.ret * 100).toFixed(3) }));

  return (
    <div data-reveal className="glass-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Daily Returns
          </h3>
          <div className="mt-1 text-xs text-muted-foreground">Trailing 120 sessions</div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[color:var(--pos)]" /> Gain
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[color:var(--neg)]" /> Loss
          </span>
        </div>
      </div>
      <div className="h-[220px] w-full sm:h-[260px]">
        <ResponsiveContainer>
          <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              minTickGap={30}
              tickFormatter={(v) =>
                new Date(v).toLocaleDateString("en-US", { month: "short", day: "2-digit" })
              }
            />
            <YAxis
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              cursor={{ fill: "color-mix(in oklab, white 5%, transparent)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as { date: string; ret: number };
                const pos = p.ret >= 0;
                return (
                  <div className="glass-panel px-3 py-2 text-xs shadow-xl">
                    <div className="text-muted-foreground">{fmtDate(p.date)}</div>
                    <div
                      className={`mt-1 font-mono text-sm font-semibold tabular-nums ${pos ? "text-pos" : "text-neg"}`}
                    >
                      {pos ? "+" : ""}
                      {p.ret.toFixed(2)}%
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="ret" radius={[3, 3, 0, 0]} isAnimationActive animationDuration={900}>
              {chart.map((c, i) => (
                <Cell key={i} fill={c.ret >= 0 ? "var(--pos)" : "var(--neg)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
