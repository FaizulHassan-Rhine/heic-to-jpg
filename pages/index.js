import { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { buttonVariants } from "../components/ui/button";
import {
  Shield, Image, Video, FileText, Music, ArrowRight, Lock, Globe,
  FileImage, ScanLine, Type, Minimize2, Merge, QrCode, Link2, Archive,
  Mail, Phone, Database, Server, Calculator, ChevronDown, Hash, Pipette,
  Braces, Binary, Sparkles, Search, EyeOff, Zap, MapPin, Crop,
  FileSignature, Receipt, ShieldCheck, Gauge, Fingerprint, Check,
  Upload, Download, MousePointerClick,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { TOOL_DIRECTORY_CATEGORIES } from "../lib/toolsConfig";
import { organizationSchema, websiteSchema, faqPageSchema, combineSchemas } from "../lib/structuredData";

const ICON_MAP = {
  Image, FileText, Video, Music, QrCode, Link2, Archive, Lock, Shield, Globe,
  Mail, Phone, Database, Server, FileImage, ScanLine, Type, Minimize2, Merge, Calculator,
  Hash, Pipette, Braces, Binary, Sparkles, MapPin, Crop, FileSignature, Receipt,
  ShieldCheck, Gauge, Fingerprint,
};

const POPULAR_TOOLS = [
  { href: "/ai-paraphraser", label: "AI Paraphraser", iconKey: "Sparkles", blurb: "Rewrite text clearly and naturally", tone: "ai", tag: "AI" },
  { href: "/ai-summarizer", label: "AI Summarizer", iconKey: "Sparkles", blurb: "Condense long text into key points", tone: "ai", tag: "AI" },
  { href: "/convert", label: "Image Converter", iconKey: "Image", blurb: "HEIC, WebP, AVIF, JPG, PNG", tone: "image", tag: "Popular" },
  { href: "/compress", label: "Image Compressor", iconKey: "Minimize2", blurb: "Shrink images without the fuss", tone: "image", tag: "Popular" },
  { href: "/pdf-to-image", label: "PDF to JPG/PNG", iconKey: "FileImage", blurb: "Turn every page into an image", tone: "doc", tag: "PDF" },
  { href: "/ai-image-upscaler", label: "AI Upscaler", iconKey: "Sparkles", blurb: "Sharpen images 2× in-browser", tone: "ai", tag: "AI" },
  { href: "/merge-pdf", label: "Merge PDF", iconKey: "Merge", blurb: "Combine multiple PDFs into one", tone: "doc", tag: "PDF" },
  { href: "/password-generator", label: "Password Generator", iconKey: "Lock", blurb: "Strong passwords, private by default", tone: "security", tag: "Security" },
];

const TONE_STYLES = {
  ai: "bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-violet-500/20",
  image: "bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-sky-500/20",
  doc: "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/20",
  security: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/20",
  video: "bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-rose-500/20",
  audio: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 ring-fuchsia-500/20",
  util: "bg-primary/15 text-primary-text ring-primary/20",
  maps: "bg-teal-500/15 text-teal-700 dark:text-teal-300 ring-teal-500/20",
};

const CATEGORY_TONES = {
  "image-tools": "image",
  "document-tools": "doc",
  "ai-tools": "ai",
  "security-and-privacy": "security",
  "video-tools": "video",
  "audio-tools": "audio",
  utilities: "util",
  "maps-location": "maps",
};

const FORMAT_PIPELINES = [
  {
    href: "/convert",
    label: "Images",
    iconKey: "Image",
    from: "HEIC",
    to: "WebP",
    via: ["JPG", "PNG", "AVIF"],
    accent: "from-sky-500/20 via-primary/10 to-transparent",
    chip: "bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-sky-500/25",
  },
  {
    href: "/doc-to-pdf",
    label: "Documents",
    iconKey: "FileText",
    from: "DOCX",
    to: "PDF",
    via: ["JPG", "TXT"],
    accent: "from-amber-500/20 via-primary/10 to-transparent",
    chip: "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/25",
  },
  {
    href: "/mp4-to-mp3",
    label: "Media",
    iconKey: "Video",
    from: "MP4",
    to: "MP3",
    via: ["WAV", "WebM"],
    accent: "from-rose-500/20 via-fuchsia-500/10 to-transparent",
    chip: "bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-rose-500/25",
  },
];

const HOME_FAQS = [
  { q: "Is ConvertMastery really free?", a: "Yes. Core converters, PDF tools, and AI tools (paraphraser, summarizer, email writer, image upscaler) are free to use. AI text tools include a fair daily quota. Optional sign-in unlocks advanced settings only — we never store your files." },
  { q: "Are my files uploaded to your servers?", a: "Most converters and the AI image upscaler process in your browser. AI text tools send only the text you paste to generate a response — files are not saved to a database or My Orders." },
  { q: "What AI tools do you offer?", a: "Free AI Paraphraser, AI Summarizer (text or PDF extract), AI Email Writer, AI Image Upscaler (browser-based), and Hermes AI chat." },
  { q: "What formats can I convert?", a: "Images (HEIC, JPG, PNG, WebP), videos (MP4, WebM), documents (PDF, DOCX), and audio (MP3, WAV, OGG), plus PDF and security utilities." },
  { q: "Do I need to install software?", a: "No. ConvertMastery runs entirely in your web browser on any modern device." },
];

const HOW_IT_WORKS = [
  { icon: MousePointerClick, title: "Pick a tool", desc: "Search or browse 60+ converters, PDF, AI, and privacy tools." },
  { icon: Upload, title: "Drop your file", desc: "Most processing stays in your browser — no install, no wait." },
  { icon: Download, title: "Download instantly", desc: "Get the result and move on. Nothing saved to a file vault." },
];

function openToolSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cm:open-tool-search"));
  }
}

function FaqAccordion({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, i) => {
        const open = openIndex === i;
        return (
          <div
            key={faq.q}
            className={cn(
              "rounded-2xl border bg-card transition-all duration-200",
              open
                ? "border-primary/40 shadow-md shadow-primary/5"
                : "border-border hover:border-border-strong"
            )}
          >
            <button
              type="button"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-2xl"
              onClick={() => setOpenIndex(open ? -1 : i)}
              aria-expanded={open}
            >
              <span className="font-semibold text-sm md:text-[15px] text-foreground pr-2">{faq.q}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200",
                  open && "rotate-180 text-primary"
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-200 ease-out",
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed m-0">
                  {faq.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ToolCard({ tool, className }) {
  const Icon = ICON_MAP[tool.iconKey] || FileText;
  const tone = TONE_STYLES[tool.tone] || TONE_STYLES.util;

  return (
    <Link
      href={tool.href}
      className={cn(
        "cm-tool-card group relative flex flex-col rounded-2xl border border-border bg-card p-5",
        "shadow-sm shadow-foreground/[0.03] dark:shadow-black/20",
        "transition-all duration-200 ease-out",
        "hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg hover:shadow-primary/10",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105",
            tone
          )}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        {tool.tag && (
          <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {tool.tag}
          </span>
        )}
      </div>
      <h3 className="text-[15px] font-bold tracking-tight text-foreground group-hover:text-primary-text transition-colors">
        {tool.label}
      </h3>
      <p className="mt-1.5 text-sm leading-snug text-muted-foreground flex-1">
        {tool.blurb}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary-text opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
        Open tool <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

function CategoryCard({ cat }) {
  const Icon = ICON_MAP[cat.iconKey] || FileText;
  const toneKey = CATEGORY_TONES[cat.slug] || "util";
  const tone = TONE_STYLES[toneKey];
  const preview = cat.items.slice(0, 3);

  return (
    <Link
      href={`/tools/${cat.slug}`}
      className={cn(
        "cm-tool-card group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card",
        "shadow-sm shadow-foreground/[0.03] dark:shadow-black/20",
        "transition-all duration-200 ease-out",
        "hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg hover:shadow-primary/10",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4 flex items-center gap-3">
          <span
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset",
              tone
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold tracking-tight text-foreground group-hover:text-primary-text transition-colors">
              {cat.label}
            </h3>
            <p className="text-xs font-medium text-muted-foreground">
              {cat.items.length} tools
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>

        <ul className="mt-auto space-y-1.5 border-t border-border pt-3">
          {preview.map((item) => (
            <li
              key={item.href}
              className="truncate text-xs text-muted-foreground"
            >
              <span className="mr-1.5 inline-block h-1 w-1 rounded-full bg-primary/70 align-middle" aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

function HeroPreview() {
  return (
    <div className="relative cm-animate-in cm-animate-in-delay-4">
      <div className="absolute -inset-6 rounded-[2rem] bg-primary/15 blur-3xl cm-pulse-soft dark:bg-primary/20" aria-hidden />
      <div className="relative overflow-hidden rounded-2xl border border-border-strong bg-card shadow-2xl shadow-foreground/10 dark:shadow-black/50">
        <div className="flex items-center gap-2 border-b border-border bg-muted/70 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          <div className="ml-3 flex-1 rounded-md border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground truncate">
            convertmastery.com/convert
          </div>
        </div>

        <div className="grid md:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-3 border-b border-border p-5 md:border-b-0 md:border-r">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Queue</p>
                <p className="text-sm font-semibold text-foreground">3 images ready</p>
              </div>
              <span className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground shadow-glow-sm">
                Convert All
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {["HEIC", "PNG", "JPG"].map((fmt, i) => (
                <div
                  key={fmt}
                  className={cn(
                    "overflow-hidden rounded-xl border bg-muted",
                    i === 0 ? "border-primary ring-2 ring-primary/30" : "border-border"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-20 items-end p-2.5 cm-float",
                      i === 0 && "bg-gradient-to-br from-accent to-muted",
                      i === 1 && "bg-gradient-to-br from-muted to-secondary",
                      i === 2 && "bg-gradient-to-br from-secondary to-accent"
                    )}
                    style={{ animationDelay: `${i * 0.4}s` }}
                  >
                    <span className="rounded-md bg-background/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-sm">
                      {fmt}
                    </span>
                  </div>
                  <div className="border-t border-border px-2.5 py-2">
                    <div className="h-1.5 w-3/4 rounded-full bg-border" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3.5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Output</p>
            <div className="grid grid-cols-2 gap-2">
              {["JPG", "PNG", "WebP", "AVIF"].map((fmt, i) => (
                <div
                  key={fmt}
                  className={cn(
                    "rounded-xl border px-2.5 py-2.5 text-center font-mono text-xs font-semibold transition-colors",
                    i === 2
                      ? "border-primary bg-accent text-foreground shadow-sm"
                      : "border-border bg-background text-muted-foreground"
                  )}
                >
                  {fmt}
                  {i === 2 && <Check className="ml-1 inline h-3 w-3 text-primary" />}
                </div>
              ))}
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Quality</span>
                <span className="font-semibold tabular-nums text-primary-text">85%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[85%] rounded-full bg-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const structuredData = combineSchemas(
    organizationSchema(),
    websiteSchema(),
    faqPageSchema(HOME_FAQS)
  );

  const [activeFilter, setActiveFilter] = useState("all");

  const filterChips = useMemo(
    () => [
      { id: "all", label: "All popular" },
      { id: "ai", label: "AI" },
      { id: "image", label: "Images" },
      { id: "doc", label: "Documents" },
      { id: "security", label: "Security" },
    ],
    []
  );

  const filteredPopular = useMemo(
    () =>
      activeFilter === "all"
        ? POPULAR_TOOLS
        : POPULAR_TOOLS.filter((t) => t.tone === activeFilter),
    [activeFilter]
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Free File Converter, AI Tools & PDF Utilities – ConvertMastery"
        description="Convert and compress files for free. Use AI paraphraser, summarizer, email writer, and image upscaler. Image, video, PDF, and privacy tools — nothing saved to our servers."
        keywords="free file converter, AI paraphraser, AI summarizer, AI email writer, AI image upscaler, image converter, HEIC converter, PDF tools, video converter, password generator, online file tools"
        url="/"
        structuredData={structuredData}
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section
          className="relative overflow-hidden border-b border-border"
          aria-label="ConvertMastery"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute inset-0 cm-dot-grid opacity-40 dark:opacity-20" />
            <div className="cm-orb absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/15 blur-3xl dark:bg-primary/20" />
            <div
              className="cm-orb absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-accent blur-3xl dark:bg-primary/10"
              style={{ animationDelay: "2s" }}
            />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
          </div>

          <div className="relative z-10 container mx-auto px-4 pb-12 pt-12 md:pb-16 md:pt-16 lg:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <div className="max-w-xl">
                <div className="cm-animate-in mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                  <span className="relative flex h-2 w-2 shrink-0 overflow-visible" aria-hidden>
                    <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
                    <span className="relative block h-2 w-2 rounded-full bg-primary" />
                  </span>
                  <span className="leading-none">Free</span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" aria-hidden />
                  <span className="leading-none">Private</span>
                  <span className="h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" aria-hidden />
                  <span className="leading-none">60+ tools</span>
                </div>

                <h1 className="cm-animate-in cm-animate-in-delay-1 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[3.85rem] lg:leading-[1.05]">
                  <span className="block">Every file tool</span>
                  <span className="relative mt-1 inline-block text-primary-text">
                    in one place
                    <span
                      className="cm-underline-draw absolute -bottom-1 left-0 h-1 w-full rounded-full bg-primary/70"
                      aria-hidden
                    />
                  </span>
                </h1>

                <p className="cm-animate-in cm-animate-in-delay-2 mt-5 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
                  Convert, compress, merge, and create with AI — free in your browser. Download instantly. Nothing saved.
                </p>

                <div className="cm-animate-in cm-animate-in-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/convert"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-12 min-w-[180px] text-base font-semibold shadow-glow-sm"
                    )}
                  >
                    Start converting
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={openToolSearch}
                    className={cn(
                      buttonVariants({ size: "lg", variant: "outline" }),
                      "h-12 min-w-[180px] text-base font-semibold"
                    )}
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search tools
                    <kbd className="ml-2 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
                      ⌘K
                    </kbd>
                  </button>
                </div>

                <div className="cm-animate-in cm-animate-in-delay-5 mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-primary" /> Browser-first
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-primary" /> No install
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <EyeOff className="h-3.5 w-3.5 text-primary" /> No file vault
                  </span>
                </div>
              </div>

              <div className="hidden md:block lg:pl-2">
                <HeroPreview />
              </div>
            </div>
          </div>

          {/* Format conversion pipelines — replaces marquee */}
          <div className="relative z-10 border-t border-border bg-background">
            <div className="container mx-auto px-4 py-6 md:py-8 max-w-6xl">
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Convert any format · free in browser
                </p>
                <p className="text-xs text-muted-foreground">
                  60+ tools · images, docs, video &amp; audio
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {FORMAT_PIPELINES.map((pipe) => {
                  const Icon = ICON_MAP[pipe.iconKey] || FileText;
                  return (
                    <Link
                      key={pipe.href}
                      href={pipe.href}
                      className={cn(
                        "group relative overflow-hidden rounded-2xl border border-border-strong bg-card p-4",
                        "transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      )}
                    >
                      <div
                        className={cn(
                          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80",
                          pipe.accent
                        )}
                        aria-hidden
                      />
                      <div className="relative">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset",
                              pipe.chip
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden />
                            {pipe.label}
                          </span>
                          <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </div>

                        <div className="flex items-center gap-2 sm:gap-2.5">
                          <span className="flex min-w-[4.25rem] flex-col items-center justify-center rounded-xl border border-border bg-background/90 px-2.5 py-3 shadow-sm">
                            <span className="font-mono text-sm font-bold tracking-wide text-foreground">
                              {pipe.from}
                            </span>
                            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                              in
                            </span>
                          </span>

                          <div className="relative flex flex-1 items-center justify-center px-1" aria-hidden>
                            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-border via-primary/50 to-border" />
                            <span className="cm-pipeline-pulse relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-primary/40 bg-primary text-primary-foreground shadow-glow-sm">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>

                          <span className="flex min-w-[4.25rem] flex-col items-center justify-center rounded-xl border border-primary/40 bg-accent px-2.5 py-3 shadow-sm ring-1 ring-primary/20">
                            <span className="font-mono text-sm font-bold tracking-wide text-primary-text">
                              {pipe.to}
                            </span>
                            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                              out
                            </span>
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {pipe.via.map((f) => (
                            <span
                              key={f}
                              className="rounded-md border border-border bg-background/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground"
                            >
                              +{f}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Popular tools — iLovePDF-style card grid */}
        <section className="py-14 md:py-20 bg-background">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-lg">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                  Popular tools
                </p>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                  Start with what people use most
                </h2>
                <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed">
                  One-click tools for images, PDFs, AI writing, and privacy — same clear card layout every time.
                </p>
              </div>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline shrink-0"
              >
                Browse all tools <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter popular tools">
              {filterChips.map((chip) => {
                const active = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(chip.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-primary text-primary-foreground shadow-glow-sm"
                        : "border border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredPopular.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
            </div>
          </div>
        </section>

        {/* Categories — universe hub cards */}
        <section className="py-14 md:py-20 border-y border-border bg-muted/40">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="mb-8 max-w-xl">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                Toolkits
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Everything in one toolkit
              </h2>
              <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed">
                Eight tool families. Open a category to see every tool with the same simple flow.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TOOL_DIRECTORY_CATEGORIES.map((cat) => (
                <CategoryCard key={cat.slug} cat={cat} />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/tools"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 font-semibold border-border-strong"
                )}
              >
                View full directory
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-14 md:py-20 bg-background">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="mb-10 text-center max-w-xl mx-auto">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                How it works
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Three steps. Done.
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {HOW_IT_WORKS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow-sm">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="font-mono text-3xl font-bold text-muted-foreground/25 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy + CTA */}
        <section className="py-14 md:py-20 border-t border-border bg-muted/40">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-card shadow-xl shadow-foreground/5 dark:shadow-black/40">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" aria-hidden />
              <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-accent blur-3xl" aria-hidden />

              <div className="relative grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="border-b border-border p-7 md:p-10 lg:border-b-0 lg:border-r">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow-sm">
                    <EyeOff className="h-5 w-5" aria-hidden />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                    Private by design
                  </h2>
                  <p className="mt-3 max-w-md text-sm md:text-base leading-relaxed text-muted-foreground">
                    Most conversions run locally in your browser. We don&apos;t keep a permanent file vault — download and you&apos;re done.
                  </p>
                  <Link
                    href="/privacy-policy"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                  >
                    Read the Privacy Policy <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex flex-col justify-center gap-3 p-7 md:p-10">
                  {[
                    { icon: Shield, title: "Browser-first processing", desc: "Heavy lifting stays on your device whenever possible." },
                    { icon: Lock, title: "No permanent file storage", desc: "Results aren’t saved to My Orders or a file vault." },
                    { icon: Zap, title: "Free core tools, no install", desc: "Open a tool and go — works on any modern browser." },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex gap-3.5 rounded-xl border border-border bg-background/80 p-4 transition-colors hover:border-primary/40"
                      >
                        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary-text">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="relative flex flex-col gap-4 border-t border-border bg-accent/50 px-7 py-7 md:flex-row md:items-center md:justify-between md:px-10">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
                    Drop a file. Get it done.
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Image converter, compressor, PDF tools, and AI utilities — ready when you are.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row shrink-0">
                  <Link
                    href="/convert"
                    className={cn(buttonVariants({ size: "lg" }), "h-11 font-semibold shadow-glow-sm")}
                  >
                    Open Image Converter
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={openToolSearch}
                    className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-11 font-semibold bg-card")}
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search tools
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-14 md:py-20 bg-background">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="mb-8 text-center">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                FAQ
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Frequently asked questions
              </h2>
            </div>
            <FaqAccordion faqs={HOME_FAQS} />
            <p className="text-center mt-8 text-muted-foreground text-sm">
              More guides in our{" "}
              <Link href="/blog" className="text-link hover:underline font-medium">
                Blog &amp; Guides
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
