import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Search, X, ArrowRight } from "lucide-react";
import { ALL_TOOLS, MAIN_CATEGORIES, OTHER_TOOLS_SECTIONS } from "../lib/toolsConfig";
import { cn } from "@/lib/utils";

function categoryForHref(href) {
  for (const cat of MAIN_CATEGORIES) {
    if (cat.items.some((i) => i.href === href)) return cat.label;
  }
  for (const section of OTHER_TOOLS_SECTIONS) {
    if (section.items.some((i) => i.href === href)) return section.title;
  }
  return "Tools";
}

export default function ToolSearch({ open, onClose }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const featured = ALL_TOOLS.filter((t) => t.badge === "popular" || t.badge === "new");
      if (featured.length) return featured.slice(0, 8);
      return ALL_TOOLS.filter((t) => t.popular).slice(0, 8);
    }
    return ALL_TOOLS.filter((t) => {
      const hay = `${t.label} ${t.href} ${categoryForHref(t.href)}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 12);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery("");
    setActiveIndex(0);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const go = (href) => {
    onClose();
    router.push(href);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex].href);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-foreground/40 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search tools"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-xl animate-in fade-in-0 zoom-in-95 duration-200">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search tools…"
            className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            aria-label="Search tools"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-[50vh] overflow-y-auto p-1.5" role="listbox">
          {results.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">
              No tools match “{query}”
            </li>
          ) : (
            results.map((tool, i) => (
              <li key={tool.href} role="option" aria-selected={i === activeIndex}>
                <button
                  type="button"
                  onClick={() => go(tool.href)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                    i === activeIndex ? "bg-accent text-foreground" : "text-foreground hover:bg-muted"
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{tool.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {categoryForHref(tool.href)}
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono">↑↓</kbd> navigate
          <span className="mx-2">·</span>
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono">Enter</kbd> open
          <span className="mx-2">·</span>
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono">Esc</kbd> close
        </div>
      </div>
    </div>
  );
}
