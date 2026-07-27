import { useCounter } from "@/hooks/use-counter";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type Props = {
  label: string;
  value: number;
  format: (v: number) => string;
  hint?: string;
  delta?: number; // percentage change vs baseline
  tone?: "neutral" | "pos" | "neg";
  accent?: "primary" | "accent" | "info" | "warn";
  delay?: number;
};

export function KPICard({
  label,
  value,
  format,
  hint,
  delta,
  tone = "neutral",
  accent = "primary",
  delay = 0,
}: Props) {
  const animated = useCounter(value, 1400, delay);
  const toneClass = tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : "text-foreground";
  const accentBg =
    accent === "accent"
      ? "from-[color:var(--accent)]/25"
      : accent === "info"
        ? "from-[color:var(--info)]/25"
        : accent === "warn"
          ? "from-[color:var(--warn)]/25"
          : "from-[color:var(--primary)]/25";

  return (
    <div
      data-reveal
      className="glass-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_60px_-20px_oklch(0_0_0/60%)]"
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br to-transparent opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-90",
          accentBg,
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </div>
          <div
            className={cn(
              "mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-[26px]",
              toneClass,
            )}
          >
            {format(animated)}
          </div>
          {hint && <div className="mt-1 text-xs text-muted-foreground/90">{hint}</div>}
        </div>
        {typeof delta === "number" && (
          <div
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium tabular-nums",
              delta >= 0
                ? "border-[color:var(--pos)]/25 bg-[color:var(--pos)]/10 text-pos"
                : "border-[color:var(--neg)]/25 bg-[color:var(--neg)]/10 text-neg",
            )}
          >
            {delta >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(delta).toFixed(2)}%
          </div>
        )}
      </div>
    </div>
  );
}
