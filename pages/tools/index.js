import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search, Image, FileText, Video, Music, QrCode, Link2, Archive, Lock, Shield,
  Globe, Mail, Phone, Database, Server, FileImage, ScanLine, Type, Minimize2,
  Merge, Calculator, Hash, Pipette, Braces, Binary, Sparkles, MapPin, Crop,
  FileSignature, Receipt, ShieldCheck, Gauge, Fingerprint, ArrowRight,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import { ALL_TOOLS, TOOL_DIRECTORY_CATEGORIES } from "../../lib/toolsConfig";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  Image, FileText, Video, Music, QrCode, Link2, Archive, Lock, Shield, Globe,
  Mail, Phone, Database, Server, FileImage, ScanLine, Type, Minimize2, Merge, Calculator,
  Hash, Pipette, Braces, Binary, Sparkles, MapPin, Crop, FileSignature, Receipt,
  ShieldCheck, Gauge, Fingerprint,
};

function ToolBadge({ tool }) {
  const kind = tool.badge || (tool.popular ? "popular" : null);
  if (!kind) return null;
  return (
    <span
      className={cn(
        "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        kind === "new"
          ? "bg-muted text-muted-foreground"
          : "bg-primary text-primary-foreground"
      )}
    >
      {kind === "new" ? "New" : "Popular"}
    </span>
  );
}

export default function ToolsDirectoryPage() {
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOL_DIRECTORY_CATEGORIES;

    return TOOL_DIRECTORY_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((tool) => {
        const hay = `${tool.label} ${tool.href} ${cat.label}`.toLowerCase();
        return hay.includes(q);
      }),
    })).filter((cat) => cat.items.length > 0);
  }, [query]);

  const matchCount = useMemo(
    () => filteredCategories.reduce((n, cat) => n + cat.items.length, 0),
    [filteredCategories]
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="All Tools – Free Converters, AI & Utilities"
        description="Browse every ConvertMastery tool: image and PDF converters, AI paraphraser and summarizer, security checkers, video/audio utilities, and more — free and private."
        keywords="all tools, free online tools directory, file converter tools, AI tools, PDF tools, security tools"
        url="/tools"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border bg-muted/40">
          <div className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Tools" },
              ]}
              className="mb-5"
            />
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
              Tool directory
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">All tools</h1>
            <p className="mt-2 max-w-2xl text-sm md:text-base text-muted-foreground leading-relaxed">
              Search and browse {ALL_TOOLS.length}+ free converters, AI utilities, and privacy tools.
            </p>

            <div className="relative mt-6 max-w-xl">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter tools by name…"
                className="input-theme w-full rounded-lg border border-border-strong bg-card py-2.5 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Filter tools"
              />
            </div>
            {query.trim() && (
              <p className="mt-2 text-xs text-muted-foreground">
                {matchCount} match{matchCount === 1 ? "" : "es"}
              </p>
            )}
          </div>
        </div>

        <div className="container mx-auto max-w-6xl space-y-12 px-4 py-12 md:py-16">
          {filteredCategories.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              No tools match &ldquo;{query.trim()}&rdquo;. Try another search.
            </p>
          ) : (
            filteredCategories.map((cat) => {
              const CatIcon = ICON_MAP[cat.iconKey] || FileText;
              return (
                <section key={cat.slug} aria-labelledby={`cat-${cat.slug}`}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <CatIcon className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <h2
                          id={`cat-${cat.slug}`}
                          className="text-xl font-bold tracking-tight text-foreground md:text-2xl"
                        >
                          {cat.label}
                        </h2>
                        <p className="text-xs font-medium text-muted-foreground">
                          {cat.items.length} tool{cat.items.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/tools/${cat.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                    >
                      View category <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>

                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {cat.items.map((tool) => {
                      const Icon = ICON_MAP[tool.iconKey] || FileText;
                      return (
                        <li key={tool.href}>
                          <Link
                            href={tool.href}
                            target={tool.newTab ? "_blank" : undefined}
                            rel={tool.newTab ? "noopener noreferrer" : undefined}
                            className={cn(
                              "group flex items-center gap-3 rounded-xl border border-border-strong bg-card px-3.5 py-3",
                              "transition-all duration-200 ease-out",
                              "hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md hover:shadow-primary/10",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            )}
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Icon className="h-4 w-4" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary-text">
                              {tool.label}
                            </span>
                            <ToolBadge tool={tool} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
