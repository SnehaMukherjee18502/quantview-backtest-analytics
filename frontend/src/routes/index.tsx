import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/backtest/hero";
import { KPIGrid } from "@/components/backtest/kpi-grid";
import { EquityCurve } from "@/components/backtest/equity-curve";
import { DrawdownChart } from "@/components/backtest/drawdown-chart";
import { DailyReturns } from "@/components/backtest/daily-returns";
import { TradeTable } from "@/components/backtest/trade-table";
import { MetricsGrid } from "@/components/backtest/metrics-grid";
import { Disclosures } from "@/components/backtest/disclosures";
import { SectionHeader } from "@/components/backtest/section-header";
import { TopBar } from "@/components/backtest/topbar";
import { loadBacktest } from "@/lib/api";
import type { Backtest } from "@/lib/backtest-data";
import { useReveal } from "@/hooks/use-reveal";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meridian · MCM-α Backtest Results" },
      {
        name: "description",
        content:
          "Institutional-grade backtest viewer for the Meridian Cross-Sectional Momentum strategy: KPIs, equity curve, drawdown, and full trade blotter.",
      },
      { property: "og:title", content: "Meridian · MCM-α Backtest Results" },
      {
        property: "og:description",
        content: "Sharpe, Sortino, drawdown, and trade-level analytics for the MCM-α strategy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BacktestPage,
});

function BacktestPage() {
  const revealRef = useReveal("[data-reveal]", 100);
  const [bt, setBt] = useState<Backtest | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void loadBacktest()
      .then(setBt)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Unable to load backtest data."),
      );
  }, []);
  if (error)
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-4 text-sm text-muted-foreground">
        {error}
      </div>
    );
  if (!bt)
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-4 text-sm text-muted-foreground">
        Loading portfolio analytics…
      </div>
    );

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <TopBar strategyCode={bt.strategy.code} />
      <main
        ref={revealRef}
        className="mx-auto flex max-w-[1600px] flex-col gap-8 px-4 pb-16 pt-6 sm:gap-10 sm:px-6 sm:pt-8 lg:px-8"
      >
        <div data-reveal>
          <Hero bt={bt} />
        </div>

        <section className="flex flex-col gap-4">
          <SectionHeader
            eyebrow="Performance · TTD"
            title="Headline Metrics"
            description="Aggregate results for the strategy since inception, computed on a daily basis."
          />
          <KPIGrid m={bt.metrics} />
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeader eyebrow="Growth" title="Equity Curve" />
          <EquityCurve data={bt.equity} initial={bt.metrics.initialCapital} />
        </section>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="flex flex-col gap-4">
            <SectionHeader eyebrow="Risk" title="Underwater Curve" />
            <DrawdownChart data={bt.equity} />
          </div>
          <div className="flex flex-col gap-4">
            <SectionHeader eyebrow="Volatility" title="Daily Returns" />
            <DailyReturns data={bt.daily} />
          </div>
        </div>

        <section className="flex flex-col gap-4">
          <SectionHeader
            eyebrow="Blotter"
            title="Trade History"
            description="Every executed roundtrip with fill, cost, and risk attribution."
          />
          <TradeTable trades={bt.trades} />
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeader
            eyebrow="Ratios"
            title="Performance Metrics"
            description="Individual risk/reward indicators contextualized with a target-scaled bar."
          />
          <MetricsGrid m={bt.metrics} />
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeader eyebrow="Compliance" title="Assumptions &amp; Sources" />
          <Disclosures disclosures={bt.disclosures} />
        </section>

        <footer className="mt-4 flex flex-col items-start justify-between gap-2 border-t border-[color:var(--hairline)] pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <div>
            © 2026 Meridian Systematic. Backtest engine build{" "}
            <span className="font-mono">4.2.1-a3f7</span>.
          </div>
          <div className="font-mono">Data delayed for illustration. Not investment advice.</div>
        </footer>
      </main>
    </div>
  );
}
