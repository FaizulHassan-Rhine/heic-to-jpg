import { useState, useEffect, useRef } from "react";
import { ChevronDown, ChevronUp, Upload, Plus } from "lucide-react";
import Dropzone from "./Dropzone";
import { cn } from "@/lib/utils";

export default function CollapsibleDropzone({
  files = [],
  setFiles,
  resetResults,
  accept,
  title,
  description,
  formats,
  limitsText,
  disabled,
  onDisabledClick,
  className,
  borderColor = "border-border",
  hoverColor = "hover:border-primary/40",
  maxFiles,
  currentFileCount,
  hero = true,
}) {
  const [isExpanded, setIsExpanded] = useState(files.length === 0);
  const [userManuallyExpanded, setUserManuallyExpanded] = useState(false);
  const prevFileCountRef = useRef(files.length);
  const hasFiles = files.length > 0;

  useEffect(() => {
    const count = files.length;
    const prev = prevFileCountRef.current;

    if (count === 0) {
      setIsExpanded(true);
      setUserManuallyExpanded(false);
      prevFileCountRef.current = 0;
    } else if (count > prev) {
      if (!userManuallyExpanded) {
        const timer = setTimeout(() => setIsExpanded(false), 500);
        prevFileCountRef.current = count;
        return () => clearTimeout(timer);
      }
      prevFileCountRef.current = count;
    } else {
      prevFileCountRef.current = count;
    }
  }, [files.length, userManuallyExpanded]);

  const handleManualExpand = () => {
    setUserManuallyExpanded(true);
    setIsExpanded(true);
  };

  const handleManualCollapse = () => {
    setUserManuallyExpanded(false);
    setIsExpanded(false);
  };

  const collapsed = hasFiles && !isExpanded;

  // Empty state — full hero dropzone, no wrapper chrome
  if (!hasFiles) {
    return (
      <div className={cn(className)}>
        <Dropzone
          setFiles={setFiles}
          resetResults={resetResults}
          accept={accept}
          title={title}
          description={description}
          formats={formats}
          limitsText={limitsText}
          disabled={disabled}
          onDisabledClick={onDisabledClick}
          hero={hero}
          browseLabel="Browse files"
          maxFiles={maxFiles}
          currentFileCount={currentFileCount}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-card transition-all duration-200",
        borderColor,
        collapsed && hoverColor,
        className
      )}
    >
      <div
        className={cn(
          "transition-all duration-200 ease-in-out overflow-hidden",
          collapsed ? "max-h-16 opacity-100" : "max-h-0 opacity-0"
        )}
        aria-hidden={!collapsed}
      >
        <div
          role="button"
          tabIndex={collapsed ? 0 : -1}
          aria-expanded={isExpanded}
          aria-label={`${title || "Upload files"}. ${files.length} file${files.length !== 1 ? "s" : ""} uploaded. Click to add more.`}
          onClick={handleManualExpand}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleManualExpand();
            }
          }}
          className="flex items-center justify-between cursor-pointer px-4 py-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shrink-0">
              <Upload className="h-4 w-4" aria-hidden />
            </div>
            <div className="text-left min-w-0">
              <div className="text-sm font-semibold text-foreground group-hover:text-primary-text transition-colors truncate">
                {title || "Upload Files"}
              </div>
              <div className="font-mono text-xs text-muted-foreground">
                {files.length} file{files.length !== 1 ? "s" : ""} · click to add more
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleManualExpand();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-accent"
              aria-label="Add more files"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
            <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden />
          </div>
        </div>
      </div>

      <div
        className={cn(
          "transition-all duration-200 ease-in-out overflow-hidden",
          isExpanded ? "max-h-[700px] opacity-100" : "max-h-0 opacity-0"
        )}
        aria-hidden={collapsed}
      >
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            <span className="font-medium text-foreground">{files.length} ready</span>
          </div>
          <button
            type="button"
            onClick={handleManualCollapse}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Minimize upload area"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>
        <div className="px-3 pb-3">
          <Dropzone
            setFiles={setFiles}
            resetResults={resetResults}
            accept={accept}
            title={title}
            description={description}
            formats={formats}
            limitsText={limitsText}
            disabled={disabled}
            onDisabledClick={onDisabledClick}
            compact
            browseLabel="Add more files"
            className="border-0 bg-transparent shadow-none min-h-[100px]"
            maxFiles={maxFiles}
            currentFileCount={currentFileCount}
          />
        </div>
      </div>
    </div>
  );
}
