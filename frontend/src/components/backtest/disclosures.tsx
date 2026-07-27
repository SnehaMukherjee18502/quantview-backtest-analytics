import { AlertTriangle, Database, FileText, ShieldCheck } from "lucide-react";
import type { Disclosure } from "@/lib/backtest-data";

const presentation = {
  risk: { icon: AlertTriangle, tone: "warn" as const },
  data: { icon: Database, tone: "info" as const },
  backtest: { icon: ShieldCheck, tone: "primary" as const },
  sources: { icon: FileText, tone: "neutral" as const },
} as const;

export function Disclosures({ disclosures }: { disclosures: Disclosure[] }) {
  return (
    <div data-reveal className="glass-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Assumptions &amp; Source Disclosures
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Institutional-grade transparency on methodology, data, and modeling constraints.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {disclosures.map((disclosure) => {
          const b = presentation[disclosure.category as keyof typeof presentation] ?? {
            icon: FileText,
            tone: "neutral" as const,
          };
          return (
            <div key={disclosure.id} className="glass-panel p-4">
              <div className="flex items-start gap-3">
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border`}
                  style={{
                    borderColor: `color-mix(in oklab, var(--${b.tone === "neutral" ? "muted-foreground" : b.tone}) 30%, transparent)`,
                    background: `color-mix(in oklab, var(--${b.tone === "neutral" ? "muted-foreground" : b.tone}) 12%, transparent)`,
                  }}
                >
                  <b.icon
                    className="h-4 w-4"
                    style={{
                      color: `var(--${b.tone === "neutral" ? "muted-foreground" : b.tone})`,
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium">{disclosure.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {disclosure.body}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
