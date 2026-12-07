import { Children } from "react";
import { cn } from "@/lib/utils";

/**
 * Two-column workspace: settings + files.
 * variant="settings-first" (default): sidebar | files
 * variant="files-first": files | sidebar (better for convert flows)
 */
export default function ToolWorkspace({
  children,
  className,
  sidebarWidth = "320px",
  variant = "settings-first",
}) {
  const filesFirst = variant === "files-first";

  return (
    <div
      className={cn(
        "flex w-full min-w-0 max-w-full flex-col gap-4 overflow-x-hidden",
        filesFirst
          ? "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,var(--tool-sidebar))] md:items-start md:gap-5 md:overflow-x-visible"
          : "md:grid md:grid-cols-[minmax(0,var(--tool-sidebar))_minmax(0,1fr)] md:items-start md:gap-5 md:overflow-x-visible",
        className
      )}
      style={{ "--tool-sidebar": sidebarWidth }}
    >
      {Children.map(children, (child, index) => (
        <div
          key={index}
          className={cn(
            "w-full min-w-0 max-w-full",
            filesFirst && index === 1 && "md:sticky md:top-20"
          )}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
