import { Files } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Files area — workbench style with optional thumbnail grid.
 */
export default function ToolFilesPanel({
  title = "Files",
  icon: Icon = Files,
  total = 0,
  completed = 0,
  processing = 0,
  showStats = true,
  actions,
  children,
  className,
  headerExtra,
  layout = "list",
}) {
  return (
    <div className={cn("w-full min-w-0 max-w-full space-y-3", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            {title}
          </h2>
          {showStats && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <Stat label="total" value={total} />
              <Stat label="done" value={completed} tone="ok" />
              <Stat label="busy" value={processing} tone="busy" />
            </div>
          )}
          {headerExtra}
        </div>
        {actions && (
          <div className="flex w-full min-w-0 shrink-0 flex-col gap-2 sm:w-auto sm:items-end">
            {actions}
          </div>
        )}
      </div>

      <div
        className={cn(
          "w-full min-w-0",
          layout === "grid"
            ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
            : "space-y-2.5"
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-muted-foreground">
      <span className="uppercase tracking-wider">{label}</span>
      <span
        className={cn(
          "font-semibold tabular-nums text-foreground",
          tone === "ok" && "text-primary-text",
          tone === "busy" && "text-warning"
        )}
      >
        {value}
      </span>
    </span>
  );
}
