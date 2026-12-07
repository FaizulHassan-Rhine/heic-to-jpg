import { Settings2 } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";

/**
 * Sticky settings card: title, scrollable body, optional pinned footer.
 */
export default function ToolSettingsPanel({
  title = "Output Settings",
  icon: Icon = Settings2,
  headerExtra,
  notice,
  children,
  footer,
  className,
  bodyClassName,
}) {
  return (
    <Card
      className={cn(
        "flex h-fit w-full min-w-0 max-w-full flex-col overflow-x-hidden rounded-xl border border-border-strong shadow-sm",
        "md:sticky md:top-20 md:max-h-[min(90vh,calc(100vh-5.5rem))] md:overflow-hidden",
        className
      )}
    >
      <CardContent className="flex min-h-0 flex-1 flex-col gap-0 p-0">
        <div className="shrink-0 space-y-2 border-b border-border bg-muted/30 px-4 pb-3 pt-4">
          <div className="flex items-center gap-2 w-full">
            <div className="flex items-center gap-2.5 font-semibold text-sm text-foreground flex-1 min-w-0">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Icon className="w-4 h-4" aria-hidden />
              </span>
              <span className="truncate">{title}</span>
            </div>
            {headerExtra}
          </div>
          {notice}
        </div>

        <div
          className={cn(
            "w-full min-w-0 space-y-4 px-4 py-4 pb-24 md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain md:pb-4",
            "[scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent]",
            bodyClassName
          )}
        >
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-border bg-card px-4 py-3 pb-20 md:pb-3">
            {footer}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ToolSettingsNotice({ title, children, variant = "muted" }) {
  return (
    <div
      className={cn(
        "rounded-md px-3 py-2 border",
        variant === "sky" || variant === "accent"
          ? "bg-accent border-border"
          : "bg-muted/60 border-border"
      )}
    >
      {title && (
        <div
          className={cn(
            "text-xs font-medium mb-0.5",
            variant === "sky" || variant === "accent"
              ? "text-primary-text"
              : "text-muted-foreground"
          )}
        >
          {title}
        </div>
      )}
      <div
        className={cn(
          "text-sm",
          variant === "sky" || variant === "accent"
            ? "font-semibold text-foreground truncate"
            : "text-muted-foreground"
        )}
      >
        {children}
      </div>
    </div>
  );
}
