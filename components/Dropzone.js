import { useDropzone } from "react-dropzone";
import { useCallback } from "react";
import { Upload, FolderOpen, ImagePlus } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

export default function Dropzone({
  setFiles,
  resetResults,
  inputType,
  accept,
  title,
  description,
  formats,
  limitsText,
  disabled,
  onDisabledClick,
  className,
  maxFiles,
  currentFileCount = 0,
  compact = false,
  browseLabel = "Browse files",
  hero = false,
}) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (disabled) {
        if (onDisabledClick) onDisabledClick();
        return;
      }

      if (maxFiles !== undefined && maxFiles !== null && maxFiles > 0) {
        const totalFiles = currentFileCount + acceptedFiles.length;
        if (totalFiles > maxFiles) {
          toast.error(
            `Maximum ${maxFiles} files allowed. You have ${currentFileCount} files and trying to add ${acceptedFiles.length}.`
          );
          if (onDisabledClick) onDisabledClick();
          return;
        }
        if (acceptedFiles.length > maxFiles) {
          toast.error(`Cannot upload more than ${maxFiles} files at once.`);
          if (onDisabledClick) onDisabledClick();
          return;
        }
      }

      const fixedFiles = acceptedFiles.map((f) => {
        if (!f.type && f.name) {
          const ext = f.name.split(".").pop().toLowerCase();
          const mimeTypes = {
            heic: "image/heic",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            webp: "image/webp",
            avif: "image/avif",
            ico: "image/x-icon",
            tiff: "image/tiff",
            tif: "image/tiff",
            mp4: "video/mp4",
            mov: "video/quicktime",
            avi: "video/x-msvideo",
            mkv: "video/x-matroska",
            webm: "video/webm",
            gif: "image/gif",
            mp3: "audio/mpeg",
          };
          if (mimeTypes[ext]) {
            return new File([f], f.name, { type: mimeTypes[ext] });
          }
        }
        return f;
      });

      if (resetResults) resetResults();
      setFiles(fixedFiles);
    },
    [setFiles, resetResults, disabled, onDisabledClick, maxFiles, currentFileCount]
  );

  const getAcceptObject = () => {
    if (accept) return accept;
    if (!inputType) return undefined;
    const types = {
      heic: { "image/heic": [".heic", ".HEIC"] },
      jpg: { "image/jpeg": [".jpg", ".jpeg", ".JPG", ".JPEG"] },
      png: { "image/png": [".png", ".PNG"] },
      webp: { "image/webp": [".webp", ".WEBP"] },
    };
    return types[inputType] || {};
  };

  const onDropRejected = useCallback(
    (rejectedFiles) => {
      if (!rejectedFiles?.length) return;
      if (rejectedFiles.some((r) => r.errors?.some((e) => e.code === "too-many-files"))) {
        toast.error(`Cannot upload more than ${maxFiles} files.`);
      } else if (rejectedFiles[0]?.errors?.[0]) {
        toast.error(rejectedFiles[0].errors[0].message || "File upload rejected");
      }
    },
    [maxFiles]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: getAcceptObject(),
    multiple: true,
    maxFiles: maxFiles !== undefined && maxFiles > 0 ? maxFiles - currentFileCount : undefined,
    onDrop,
    onDropRejected,
    disabled,
    noClick: disabled,
    noKeyboard: false,
  });

  const handleRootClick = (e) => {
    if (disabled) {
      e.stopPropagation();
      if (onDisabledClick) onDisabledClick();
    }
  };

  const handleBrowse = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) {
      if (onDisabledClick) onDisabledClick();
      return;
    }
    open();
  };

  const displayTitle = title || "Drag & drop files here";
  const formatChips =
    Array.isArray(formats) && formats.length > 0
      ? formats
      : description
        ? description
            .split(/[,•|/]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

  const rootProps = getRootProps();
  const isHero = hero && !compact;

  return (
    <div
      {...rootProps}
      onClick={disabled ? handleRootClick : rootProps.onClick}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-label={isDragActive ? "Drop files now" : displayTitle}
      className={cn(
        "group relative w-full overflow-hidden transition-all duration-200",
        "flex flex-col items-center justify-center text-center",
        "border border-dashed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        isDragActive && !disabled
          ? "border-primary bg-accent scale-[1.01]"
          : "border-border-strong hover:border-primary/60 bg-card",
        isHero
          ? "min-h-[320px] sm:min-h-[380px] rounded-2xl py-12 px-6"
          : compact
            ? "min-h-[88px] rounded-xl py-4 px-3"
            : "min-h-[180px] sm:min-h-[200px] rounded-2xl py-8 px-5",
        className
      )}
    >
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 cm-dot-grid opacity-40" />
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            isDragActive
              ? "opacity-100 bg-accent/80"
              : "opacity-100 bg-[radial-gradient(ellipse_at_center,hsl(var(--accent)/0.55),transparent_70%)]"
          )}
        />
        {/* Corner accents */}
        <div className="absolute left-4 top-4 h-6 w-6 border-l-2 border-t-2 border-primary/40 rounded-tl-md" />
        <div className="absolute right-4 top-4 h-6 w-6 border-r-2 border-t-2 border-primary/40 rounded-tr-md" />
        <div className="absolute bottom-4 left-4 h-6 w-6 border-b-2 border-l-2 border-primary/40 rounded-bl-md" />
        <div className="absolute bottom-4 right-4 h-6 w-6 border-b-2 border-r-2 border-primary/40 rounded-br-md" />
      </div>

      <input {...getInputProps()} />

      <div
        className={cn(
          "relative z-10 flex flex-col items-center w-full max-w-lg mx-auto",
          isHero ? "gap-5" : compact ? "gap-2" : "gap-4"
        )}
      >
        <div
          className={cn(
            "rounded-2xl flex items-center justify-center border transition-all duration-200",
            isHero ? "h-16 w-16" : compact ? "h-10 w-10 rounded-xl" : "h-14 w-14",
            isDragActive
              ? "bg-primary text-primary-foreground border-primary scale-110 shadow-glow"
              : "bg-background border-border text-primary-text group-hover:border-primary/50 group-hover:bg-accent"
          )}
          aria-hidden
        >
          {isDragActive ? (
            <ImagePlus className={isHero ? "h-7 w-7" : "h-5 w-5"} strokeWidth={2} />
          ) : (
            <Upload className={isHero ? "h-7 w-7" : "h-5 w-5"} strokeWidth={2} />
          )}
        </div>

        <div className="space-y-1.5">
          <h3
            className={cn(
              "font-bold tracking-tight text-foreground",
              isHero ? "text-2xl sm:text-3xl" : compact ? "text-sm" : "text-lg sm:text-xl"
            )}
          >
            {isDragActive ? "Release to upload" : displayTitle}
          </h3>
          {!compact && !isDragActive && (
            <p className="text-sm text-muted-foreground">
              Drag &amp; drop, or pick files from your device
            </p>
          )}
        </div>

        {!disabled && (
          <Button
            type="button"
            size={isHero ? "lg" : "default"}
            onClick={handleBrowse}
            className={cn(
              "bg-primary hover:bg-primary-hover text-primary-foreground font-semibold",
              isHero && "h-12 min-w-[180px] text-base shadow-glow-sm",
              compact && "h-9"
            )}
          >
            <FolderOpen className="mr-2 h-4 w-4" aria-hidden />
            {browseLabel}
          </Button>
        )}

        {!isDragActive && formatChips.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md pt-1">
            {formatChips.slice(0, 8).map((fmt) => (
              <span
                key={fmt}
                className="inline-flex items-center rounded-md border border-border bg-background/80 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {fmt}
              </span>
            ))}
          </div>
        )}

        {limitsText && !isDragActive && (
          <p className="font-mono text-xs text-muted-foreground">{limitsText}</p>
        )}
      </div>
    </div>
  );
}
