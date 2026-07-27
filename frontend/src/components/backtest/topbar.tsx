import { Bell, Command, Download, Search } from "lucide-react";

export function TopBar({ strategyCode }: { strategyCode: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--hairline)] bg-[color:var(--background)]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--info)] font-mono text-xs font-bold text-[color:var(--primary-foreground)] shadow-lg shadow-[color:var(--primary)]/25">
            M
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-none">Meridian</div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Quant · Backtest Viewer
            </div>
          </div>
        </div>
        <nav className="ml-6 hidden items-center gap-1 text-xs md:flex">
          {["Overview", "Trades", "Risk", "Attribution", "Logs"].map((n, i) => (
            <button
              key={n}
              className={`rounded-full px-3 py-1.5 font-medium transition-colors ${i === 0 ? "bg-[color:var(--surface-2)] text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {n}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder={`Search ${strategyCode}`}
              className="h-9 w-56 rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 pl-8 pr-16 text-xs text-foreground placeholder:text-muted-foreground focus:border-[color:var(--primary)]/40 focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)]"
              aria-label="Search"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded border border-[color:var(--hairline)] bg-[color:var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </div>
          <button
            aria-label="Notifications"
            className="grid h-9 w-9 place-items-center rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button className="hidden h-9 items-center gap-1.5 rounded-lg border border-[color:var(--hairline)] bg-[color:var(--surface)]/60 px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[color:var(--accent)] to-[color:var(--primary)] font-mono text-[11px] font-semibold text-[color:var(--primary-foreground)]">
            AR
          </div>
        </div>
      </div>
    </header>
  );
}
