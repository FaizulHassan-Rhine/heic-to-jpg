import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { cn } from "@/lib/utils";

/**
 * Consistent card chrome for form / lookup tool sections.
 */
export default function ToolFormCard({
  title,
  description,
  icon: Icon,
  children,
  className,
  headerClassName,
  contentClassName,
  footer,
}) {
  return (
    <Card
      className={cn(
        "rounded-xl border border-border-strong bg-card shadow-sm shadow-foreground/[0.02] dark:shadow-black/20",
        className
      )}
    >
      {(title || description) && (
        <CardHeader className={cn("border-b border-border pb-4", headerClassName)}>
          {title && (
            <CardTitle className="flex items-center gap-2.5 text-foreground">
              {Icon && (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              )}
              {title}
            </CardTitle>
          )}
          {description && <CardDescription className="mt-1.5">{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className={cn("space-y-4 pt-5", contentClassName)}>{children}</CardContent>
      {footer && (
        <div className="border-t border-border px-5 py-4">{footer}</div>
      )}
    </Card>
  );
}
