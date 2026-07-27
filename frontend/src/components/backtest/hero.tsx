import { useEffect, useMemo, useRef } from "react";
import { animate } from "animejs";
import { Activity, ArrowUpRight, CircleDot, Clock } from "lucide-react";
import type { Backtest } from "@/lib/backtest-data";
import { fmtDate, fmtDateTime, fmtUSD } from "@/lib/format";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

export function Hero({ bt }: { bt: Backtest }) {
  const spark = useMemo(
    () => bt.equity.filter((_, i) => i % 6 === 0).map((e) => ({ v: e.equity })),
    [bt.equity],
  );
  const now = useTicker();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[color:var(--hairline)] bg-radial-accent">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-70" />
      <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10 lg:p-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--pos)]/30 bg-[color:var(--pos)]/10 px-2.5 py-1 font-medium text-pos">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--pos)] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--pos)]" />
              </span>
              {bt.strategy.status}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--hairline)] bg-[color:var(--surface)]/50 px-2.5 py-1 font-mono text-muted-foreground">
              <CircleDot className="h-3 w-3" /> {bt.strategy.code} · {bt.strategy.version}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--hairline)] bg-[color:var(--surface)]/50 px-2.5 py-1 font-mono text-muted-foreground">
              <Clock className="h-3 w-3" /> {now}
            </span>
          </div>
          <h1 className="mt-5 text-balance text-[clamp(1.75rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-tight">
            {bt.strategy.name}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {bt.strategy.description}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetaCell label="Universe" value={bt.strategy.universe} />
            <MetaCell label="Timeframe" value={bt.strategy.timeframe} />
            <MetaCell label="Inception" value={fmtDate(bt.strategy.inception)} />
            <MetaCell label="Last Updated" value={fmtDateTime(bt.strategy.lastUpdated)} />
          </div>
        </div>

        <div className="glass-card relative overflow-hidden p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Portfolio Summary
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[color:var(--pos)]/25 bg-[color:var(--pos)]/10 px-2 py-0.5 text-[11px] font-medium text-pos">
              <ArrowUpRight className="h-3 w-3" />
              {bt.metrics.totalReturn.toFixed(2)}%
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <TickingNumber value={bt.metrics.endingCapital} />
            <span className="text-xs text-muted-foreground">NAV</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
            Net {bt.metrics.netProfit >= 0 ? "+" : ""}
            {fmtUSD(bt.metrics.netProfit)} since inception
          </div>
          <div className="mt-4 h-[110px] w-full">
            <ResponsiveContainer>
              <AreaChart data={spark} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="var(--primary)"
                  strokeWidth={1.75}
                  fill="url(#hero-fill)"
                  isAnimationActive
                  animationDuration={1400}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
            <PillStat label="Sharpe" value={bt.metrics.sharpe.toFixed(2)} />
            <PillStat label="Max DD" value={`${bt.metrics.maxDrawdown.toFixed(1)}%`} tone="neg" />
            <PillStat label="Win" value={`${bt.metrics.winRate.toFixed(0)}%`} tone="pos" />
          </div>
        </div>
      </div>
    </section>
  );
}

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-panel px-3 py-2.5">
      <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 truncate text-[13px] font-medium">{value}</div>
    </div>
  );
}

function PillStat({ label, value, tone }: { label: string; value: string; tone?: "pos" | "neg" }) {
  return (
    <div className="rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface-2)]/60 px-2 py-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
        <Activity className="h-2.5 w-2.5 text-muted-foreground" />
      </div>
      <div
        className={`mt-0.5 font-mono text-sm tabular-nums ${tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function TickingNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useRef({ v: 0 });
  useEffect(() => {
    state.current.v = 0;
    const anim = animate(state.current, {
      v: value,
      duration: 1600,
      ease: "outExpo",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = fmtUSD(state.current.v);
      },
    });
    return () => {
      anim.pause();
    };
  }, [value]);
  return (
    <span
      ref={ref}
      className="bg-gradient-to-r from-white via-white to-[color:var(--primary)] bg-clip-text font-mono text-3xl font-semibold tracking-tight tabular-nums text-transparent sm:text-4xl"
    >
      $0
    </span>
  );
}

function useTicker() {
  const ref = useRef<string>(
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }) + " UTC",
  );
  const [, setV] = useForceUpdate();
  useEffect(() => {
    const id = setInterval(() => {
      ref.current =
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }) + " UTC";
      setV((x) => x + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [setV]);
  return ref.current;
}

import { useState as useForceState } from "react";
function useForceUpdate() {
  return useForceState(0);
}
