import Navbar from "./Navbar";
import Footer from "./Footer";
import Breadcrumbs from "./Breadcrumbs";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import { getToolBreadcrumbs } from "../lib/toolsConfig";

/**
 * Shared shell for tool pages — keeps Navbar/Footer/background consistent sitewide.
 */
export default function ToolPageShell({
  children,
  className,
  mainClassName,
  containerClassName = "max-w-7xl",
  wide = false,
  workbench = false,
}) {
  return (
    <div className={cn("min-h-screen bg-background flex flex-col", className)}>
      <Navbar />
      <main
        id="main-content"
        className={cn(
          "flex-1 container mx-auto w-full min-w-0 max-w-full overflow-x-hidden",
          workbench
            ? "px-3 py-4 md:px-5 md:py-5"
            : "px-4 py-6 md:px-6 md:py-8",
          wide || workbench ? "max-w-[1400px]" : containerClassName,
          mainClassName
        )}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}

/**
 * Tool page title — workbench (left) or marketing (center).
 * Shows breadcrumbs instead of the old status/privacy badge.
 */
export function ToolPageHeader({
  title,
  description,
  badge: _badge,
  breadcrumbs,
  showBreadcrumbs = true,
  icon: Icon,
  features,
  className,
  children,
  align = "center",
}) {
  const start = align === "start";
  const router = useRouter();
  const crumbItems =
    breadcrumbs ||
    getToolBreadcrumbs((router.asPath || router.pathname || "/").split("?")[0], title);

  return (
    <div className={cn(start ? "mb-5 md:mb-6" : "relative mb-6 md:mb-8", className)}>
      {showBreadcrumbs && crumbItems?.length > 0 && (
        <Breadcrumbs
          items={crumbItems}
          className={cn("mb-3", !start && "flex justify-center")}
        />
      )}

      <div className={cn("relative", start ? "text-left" : "text-center")}>
        <div className={cn("flex gap-3", start ? "items-start" : "flex-col items-center")}>
          {Icon && (
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary",
                start ? "h-11 w-11" : "h-12 w-12 mb-1"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </div>
          )}

          <div className={cn("min-w-0", !start && "w-full")}>
            <h1
              className={cn(
                "text-balance text-foreground font-bold tracking-tight",
                start ? "text-2xl sm:text-3xl" : "text-2xl sm:text-3xl md:text-4xl"
              )}
            >
              {title}
            </h1>

            {description && (
              <p
                className={cn(
                  "mt-1.5 text-muted-foreground leading-relaxed",
                  start ? "text-sm sm:text-base max-w-2xl" : "text-sm sm:text-base max-w-2xl mx-auto"
                )}
              >
                {description}
              </p>
            )}
          </div>
        </div>

        {Array.isArray(features) && features.length > 0 && (
          <div
            className={cn(
              "mt-4 flex flex-wrap items-center gap-2",
              !start && "justify-center"
            )}
          >
            {features.map((feat) => {
              const FeatIcon = feat.icon;
              return (
                <div
                  key={feat.label}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
                >
                  {FeatIcon ? (
                    <FeatIcon className="h-3.5 w-3.5 text-primary-text" aria-hidden />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                  )}
                  {feat.label}
                </div>
              );
            })}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
