import { useMemo, useState } from "react";
import type { Trade } from "@/lib/backtest-data";
import { fmtDateTime, fmtNum, fmtUSDc } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";

type SortKey = keyof Pick<
  Trade,
  | "id"
  | "symbol"
  | "side"
  | "entry"
  | "exit"
  | "quantity"
  | "pnl"
  | "returnPct"
  | "status"
  | "entryTime"
  | "exitTime"
  | "holdingPeriodH"
  | "commission"
  | "slippage"
>;

const columns: Array<{ key: SortKey; label: string; align?: "right"; className?: string }> = [
  { key: "id", label: "Trade" },
  { key: "symbol", label: "Symbol" },
  { key: "side", label: "Side" },
  { key: "entry", label: "Entry", align: "right" },
  { key: "exit", label: "Exit", align: "right" },
  { key: "quantity", label: "Qty", align: "right" },
  { key: "pnl", label: "PnL", align: "right" },
  { key: "returnPct", label: "Return %", align: "right" },
  { key: "status", label: "Status" },
  { key: "entryTime", label: "Entered" },
  { key: "exitTime", label: "Exited" },
  { key: "holdingPeriodH", label: "Hold (h)", align: "right" },
  { key: "commission", label: "Comm.", align: "right" },
  { key: "slippage", label: "Slip.", align: "right" },
];

const statuses = ["All", "Closed", "Target", "Stopped"] as const;
const sides = ["All", "Long", "Short"] as const;

export function TradeTable({ trades }: { trades: Trade[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [side, setSide] = useState<(typeof sides)[number]>("All");
  const [sortKey, setSortKey] = useState<SortKey>("exitTime");
  const [asc, setAsc] = useState(false);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const rows = trades.filter((t) => {
      if (status !== "All" && t.status !== status) return false;
      if (side !== "All" && t.side !== side) return false;
      if (!term) return true;
      return t.symbol.toLowerCase().includes(term) || t.id.toLowerCase().includes(term);
    });
    rows.sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      if (typeof va === "number" && typeof vb === "number") return asc ? va - vb : vb - va;
      return asc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
    return rows;
  }, [trades, q, status, side, sortKey, asc]);

  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setAsc((s) => !s);
    else {
      setSortKey(k);
      setAsc(false);
    }
  };

  return (
    <div data-reveal className="glass-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-[color:var(--hairline)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Trade History
          </h3>
          <div className="mt-1 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums text-foreground">{filtered.length}</span> of{" "}
            <span className="font-mono tabular-nums">{trades.length}</span> trades
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search symbol or ID"
              className="h-9 w-full min-w-[180px] rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-[color:var(--primary)]/50 focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)] sm:w-52"
            />
          </div>
          <Segmented value={side} onChange={setSide} options={sides as unknown as string[]} />
          <Segmented
            value={status}
            onChange={setStatus}
            options={statuses as unknown as string[]}
          />
        </div>
      </div>

      {/* Desktop table */}
      <div className="scrollbar-thin hidden max-h-[560px] overflow-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-xs">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[color:var(--surface-2)]/85 backdrop-blur">
              {columns.map((c) => (
                <th
                  key={c.key}
                  onClick={() => toggleSort(c.key)}
                  className={cn(
                    "cursor-pointer select-none whitespace-nowrap border-b border-[color:var(--hairline)] px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:text-foreground",
                    c.align === "right" ? "text-right" : "text-left",
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.label}
                    {sortKey === c.key ? (
                      asc ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr
                key={t.id}
                className="group transition-colors hover:bg-[color:var(--surface-2)]/50"
              >
                <td className="whitespace-nowrap border-b border-[color:var(--hairline)]/60 px-3 py-2 font-mono text-muted-foreground">
                  {t.id}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 font-medium">
                  {t.symbol}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2">
                  <SideBadge side={t.side} />
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums">
                  {fmtUSDc(t.entry)}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums">
                  {fmtUSDc(t.exit)}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                  {t.quantity}
                </td>
                <td
                  className={cn(
                    "border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono font-medium tabular-nums",
                    t.pnl >= 0 ? "text-pos" : "text-neg",
                  )}
                >
                  {t.pnl >= 0 ? "+" : ""}
                  {fmtUSDc(t.pnl)}
                </td>
                <td
                  className={cn(
                    "border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums",
                    t.returnPct >= 0 ? "text-pos" : "text-neg",
                  )}
                >
                  {t.returnPct >= 0 ? "+" : ""}
                  {fmtNum(t.returnPct, 2)}%
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2">
                  <StatusBadge status={t.status} />
                </td>
                <td className="whitespace-nowrap border-b border-[color:var(--hairline)]/60 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                  {fmtDateTime(t.entryTime)}
                </td>
                <td className="whitespace-nowrap border-b border-[color:var(--hairline)]/60 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                  {fmtDateTime(t.exitTime)}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                  {t.holdingPeriodH}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                  {fmtUSDc(t.commission)}
                </td>
                <td className="border-b border-[color:var(--hairline)]/60 px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                  {fmtUSDc(t.slippage)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                >
                  No trades match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="scrollbar-thin max-h-[560px] space-y-2 overflow-auto p-3 md:hidden">
        {filtered.map((t) => (
          <div key={t.id} className="glass-panel p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{t.symbol}</span>
                  <SideBadge side={t.side} />
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
                  {t.id} · {fmtDateTime(t.entryTime)}
                </div>
              </div>
              <div
                className={cn(
                  "shrink-0 text-right font-mono text-sm font-semibold tabular-nums",
                  t.pnl >= 0 ? "text-pos" : "text-neg",
                )}
              >
                {t.pnl >= 0 ? "+" : ""}
                {fmtUSDc(t.pnl)}
                <div className="text-[11px] font-normal">
                  {t.returnPct >= 0 ? "+" : ""}
                  {fmtNum(t.returnPct, 2)}%
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
              <MiniStat label="Entry" value={fmtUSDc(t.entry)} />
              <MiniStat label="Exit" value={fmtUSDc(t.exit)} />
              <MiniStat label="Qty" value={String(t.quantity)} />
              <MiniStat label="Hold" value={`${t.holdingPeriodH}h`} />
              <MiniStat label="Comm." value={fmtUSDc(t.commission)} />
              <MiniStat label="Slip." value={fmtUSDc(t.slippage)} />
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No trades match those filters.
          </div>
        )}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: string[];
}) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 p-0.5 text-[11px]">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o as T)}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium transition-colors",
            value === o
              ? "bg-[color:var(--surface-2)] text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function SideBadge({ side }: { side: Trade["side"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        side === "Long"
          ? "border-[color:var(--pos)]/25 bg-[color:var(--pos)]/10 text-pos"
          : "border-[color:var(--neg)]/25 bg-[color:var(--neg)]/10 text-neg",
      )}
    >
      {side}
    </span>
  );
}

function StatusBadge({ status }: { status: Trade["status"] }) {
  const map: Record<Trade["status"], string> = {
    Closed: "border-[color:var(--hairline)] bg-[color:var(--surface-2)] text-muted-foreground",
    Target: "border-[color:var(--pos)]/25 bg-[color:var(--pos)]/10 text-pos",
    Stopped: "border-[color:var(--warn)]/30 bg-[color:var(--warn)]/10 text-[color:var(--warn)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        map[status],
      )}
    >
      {status}
    </span>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-[color:var(--surface-2)]/50 px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-mono tabular-nums">{value}</div>
    </div>
  );
}
