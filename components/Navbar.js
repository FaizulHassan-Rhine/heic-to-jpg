import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/router";
import NextImage from "next/image";
import { Button } from "./ui/button";
import ThemeToggle from "./ThemeToggle";
import ToolSearch from "./ToolSearch";
import {
  Menu, X, ChevronDown, LogOut, Search, Image, FileText, Video,
  Music, QrCode, Link2, Archive, Lock, Shield, Globe, Mail, Phone,
  Database, Server, FileImage, ScanLine, Type, Minimize2, Merge, Calculator, MapPin,
  Hash, Pipette, Braces, Binary, Sparkles, Crop, FileSignature, Receipt, ShieldCheck,
  Gauge, Fingerprint, ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "../lib/authContext";
import AuthModal from "./AuthModal";
import { cn } from "@/lib/utils";
import {
  MAIN_CATEGORIES as MAIN_CATEGORIES_CONFIG,
  OTHER_TOOLS_SECTIONS as OTHER_TOOLS_SECTIONS_CONFIG,
  OTHER_TOOLS_PATHS,
} from "../lib/toolsConfig";

const ICON_MAP = {
  Image, FileText, Video, Music, QrCode, Link2, Archive, Lock, Shield, Globe,
  Mail, Phone, Database, Server, FileImage, ScanLine, Type, Minimize2, Merge, Calculator, MapPin,
  Hash, Pipette, Braces, Binary, Sparkles, Crop, FileSignature, Receipt, ShieldCheck,
  Gauge, Fingerprint,
};

function withIcons(categories) {
  return categories.map((cat) => ({
    ...cat,
    items: cat.items.map((item) => ({
      ...item,
      icon: ICON_MAP[item.iconKey] || FileText,
    })),
  }));
}

function withIconsSections(sections) {
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) => ({
      ...item,
      icon: ICON_MAP[item.iconKey] || FileText,
    })),
  }));
}

const MAIN_CATEGORIES = withIcons(MAIN_CATEGORIES_CONFIG);
const OTHER_TOOLS_SECTIONS = withIconsSections(OTHER_TOOLS_SECTIONS_CONFIG);

const CATEGORY_META = {
  "Image Tools": {
    icon: Image,
    tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-sky-500/25",
    short: "Image",
    blurb: "Convert, compress, resize & OCR",
  },
  "Document Tools": {
    icon: FileText,
    tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-500/25",
    short: "Document",
    blurb: "PDF convert, merge, split & sign",
  },
  "AI Tools": {
    icon: Sparkles,
    tone: "bg-orange-500/15 text-orange-700 dark:text-orange-300 ring-orange-500/25",
    short: "AI",
    blurb: "Paraphrase, summarize & upscale",
  },
  "Security and Privacy": {
    icon: Shield,
    tone: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 ring-emerald-500/25",
    short: "Security",
    blurb: "Passwords, SSL & privacy checks",
  },
  "Video Tools": {
    icon: Video,
    tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/25",
    short: "Video",
    blurb: "Convert, compress & trim",
  },
  "Audio Tools": {
    icon: Music,
    tone: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 ring-fuchsia-500/25",
    short: "Audio",
    blurb: "Convert, TTS & speech-to-text",
  },
  Utilities: {
    icon: Calculator,
    tone: "bg-primary/12 text-primary-text ring-primary/25",
    short: "Utilities",
    blurb: "QR, JSON, generators & more",
  },
  "Maps & Location": {
    icon: MapPin,
    tone: "bg-teal-500/15 text-teal-800 dark:text-teal-300 ring-teal-500/25",
    short: "Maps",
    blurb: "Radius maps, distance & embeds",
  },
};

const TOOL_HINTS = {
  "/convert": "HEIC, JPG, PNG, WebP & more",
  "/compress": "Shrink images without losing quality",
  "/image-resizer": "Resize and crop for any size",
  "/image-to-pdf": "Combine images into one PDF",
  "/favicon-generator": "Icons for sites and apps",
  "/extract-text": "Pull text from photos & scans",
  "/sample-files": "Free test images to try tools",
  "/merge-pdf": "Combine PDFs in any order",
  "/split-pdf": "Split PDFs by pages or ranges",
  "/compress-pdf": "Reduce PDF file size",
  "/pdf-to-doc": "Editable Word or plain text",
  "/pdf-to-image": "Export pages as JPG or PNG",
  "/pdf-sign": "Add a signature in your browser",
  "/scanner": "Photo to clean scanned PDF",
  "/ai-paraphraser": "Rewrite text in your tone",
  "/ai-summarizer": "Short summaries in seconds",
  "/ai-email-writer": "Draft clear professional emails",
  "/ai-image-upscaler": "Sharper images, on-device",
  "/password-generator": "Strong passwords, locally",
  "/password-strength-checker": "Test password strength",
  "/video-convert": "Change video formats fast",
  "/mp4-to-mp3": "Extract audio from video",
};

const FALLBACK_META = {
  icon: FileText,
  tone: "bg-primary/12 text-primary-text ring-primary/25",
  short: "Tools",
  blurb: "",
};

const MAIN_NAV_CATEGORIES = MAIN_CATEGORIES.map((c) => ({
  id: c.label,
  label: c.label,
  paths: c.paths,
  items: c.items,
  ...(CATEGORY_META[c.label] || FALLBACK_META),
}));

const OTHER_NAV_CATEGORIES = OTHER_TOOLS_SECTIONS.map((s) => ({
  id: s.title,
  label: s.title,
  paths: s.paths,
  items: s.items,
  ...(CATEGORY_META[s.title] || FALLBACK_META),
}));

const ALL_NAV_CATEGORIES = [...MAIN_NAV_CATEGORIES, ...OTHER_NAV_CATEGORIES];

function categoryShortName(cat) {
  return cat.short || cat.label.replace(" Tools", "").replace(" and Privacy", "").replace("Maps & Location", "Maps");
}

function ToolBadge({ item }) {
  const kind = item.badge || (item.popular ? "popular" : null);
  if (!kind) return null;
  const isNew = kind === "new";
  return (
    <span
      className={cn(
        "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
        isNew
          ? "bg-muted text-muted-foreground ring-1 ring-border"
          : "bg-primary/15 text-primary-text ring-1 ring-primary/25"
      )}
    >
      {isNew ? "New" : "Popular"}
    </span>
  );
}

function MegaToolLink({ item, currentPath, onNavigate, featured = false }) {
  const Icon = item.icon || FileText;
  const active = currentPath === item.href;
  const hint = TOOL_HINTS[item.href];

  return (
    <Link
      href={item.href}
      target={item.newTab ? "_blank" : undefined}
      rel={item.newTab ? "noopener noreferrer" : undefined}
      onClick={onNavigate}
      className={cn(
        "group relative flex gap-3 rounded-xl border transition-all duration-150",
        featured ? "p-3.5" : "items-start p-3",
        active
          ? "border-primary/35 bg-accent shadow-sm"
          : "border-transparent bg-transparent hover:border-border hover:bg-muted/70"
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-150 group-hover:scale-105",
          featured ? "h-11 w-11" : "h-9 w-9",
          active
            ? "bg-primary text-primary-foreground ring-primary"
            : "bg-primary/10 text-primary ring-primary/15"
        )}
      >
        <Icon className={featured ? "h-5 w-5" : "h-4 w-4"} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={cn("truncate font-semibold text-foreground", featured ? "text-sm" : "text-[13px]")}>
            {item.label}
          </span>
          <ToolBadge item={item} />
        </span>
        {hint && (
          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground line-clamp-2">
            {hint}
          </span>
        )}
      </span>
      <ArrowRight
        className={cn(
          "mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-primary",
          featured && "mt-1.5"
        )}
        aria-hidden
      />
    </Link>
  );
}

function getUserInitials(user) {
  const name = user?.displayName?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }
  return (user?.email?.[0] || "U").toUpperCase();
}

function UserAvatar({ user, className = "w-8 h-8", textClassName = "text-xs" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(user?.photoURL) && !imgFailed;

  useEffect(() => {
    setImgFailed(false);
  }, [user?.photoURL]);

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.photoURL}
        alt=""
        className={cn(className, "rounded-full object-cover ring-2 ring-border")}
        onError={() => setImgFailed(true)}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <div
      className={cn(
        className,
        "rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold",
        textClassName
      )}
      aria-hidden="true"
    >
      {getUserInitials(user)}
    </div>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaScope, setMegaScope] = useState("all"); // "main" | "more" | "all"
  const [activeCategory, setActiveCategory] = useState(ALL_NAV_CATEGORIES[0]?.id);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();
  const currentPath = router.pathname;
  const { user, logOut, loading } = useAuth();
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef(null);
  const megaRef = useRef(null);
  const megaCloseTimer = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Global shortcut: Ctrl/Cmd+K + custom event from homepage CTA
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onOpenSearch = () => setSearchOpen(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("cm:open-tool-search", onOpenSearch);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("cm:open-tool-search", onOpenSearch);
    };
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setMegaOpen(false);
    setUserMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  useEffect(() => {
    if (user && authModalOpen) setAuthModalOpen(false);
  }, [user, authModalOpen]);

  const openMega = (categoryId, scope = "all") => {
    clearTimeout(megaCloseTimer.current);
    setActiveCategory(categoryId);
    setMegaScope(scope);
    setMegaOpen(true);
  };

  const railCategories =
    megaScope === "more"
      ? OTHER_NAV_CATEGORIES
      : megaScope === "main"
        ? MAIN_NAV_CATEGORIES
        : ALL_NAV_CATEGORIES;

  const scheduleMegaClose = () => {
    clearTimeout(megaCloseTimer.current);
    megaCloseTimer.current = setTimeout(() => setMegaOpen(false), 220);
  };

  const cancelMegaClose = () => clearTimeout(megaCloseTimer.current);

  const handleSignOut = async () => {
    await logOut();
    setUserMenuOpen(false);
  };

  const activeCat = useMemo(
    () => ALL_NAV_CATEGORIES.find((c) => c.id === activeCategory) || ALL_NAV_CATEGORIES[0],
    [activeCategory]
  );
  const ActiveCatIcon = activeCat?.icon || FileText;

  const isPathInCategory = (cat) => cat.paths?.includes(currentPath);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <NextImage
                src="/logo.png"
                alt="ConvertMastery Logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-md"
                priority
              />
              <span className="text-base font-bold tracking-tight text-foreground">
                Convert<span className="text-primary-text">Mastery</span>
              </span>
            </Link>

            {/* Desktop */}
            <div className="hidden lg:flex items-center gap-0.5">
              {MAIN_CATEGORIES.map((category) => {
                const active = isPathInCategory(category);
                const open = megaOpen && megaScope === "main" && activeCategory === category.label;
                return (
                  <Button
                    key={category.label}
                    variant={active ? "secondary" : "ghost"}
                    className={cn(
                      "h-9 gap-1 text-sm font-medium",
                      open && "bg-accent text-foreground"
                    )}
                    onMouseEnter={() => openMega(category.label, "main")}
                    onMouseLeave={scheduleMegaClose}
                    onFocus={() => openMega(category.label, "main")}
                    onClick={() => openMega(category.label, "main")}
                    aria-expanded={open}
                    aria-haspopup="true"
                  >
                    {category.label.replace(" Tools", "").replace(" and Privacy", "")}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
                  </Button>
                );
              })}

              <Button
                variant={OTHER_TOOLS_PATHS.includes(currentPath) ? "secondary" : "ghost"}
                className={cn(
                  "h-9 gap-1 text-sm font-medium",
                  megaOpen && megaScope === "more" && "bg-accent"
                )}
                onMouseEnter={() => {
                  const match =
                    OTHER_NAV_CATEGORIES.find((c) => c.paths?.includes(currentPath)) ||
                    OTHER_NAV_CATEGORIES[0];
                  openMega(match.id, "more");
                }}
                onMouseLeave={scheduleMegaClose}
                onFocus={() => openMega(OTHER_NAV_CATEGORIES[0]?.id, "more")}
                onClick={() => openMega(OTHER_NAV_CATEGORIES[0]?.id, "more")}
                aria-expanded={megaOpen && megaScope === "more"}
                aria-haspopup="true"
              >
                More
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", megaOpen && megaScope === "more" && "rotate-180")} />
              </Button>

              {mounted && !loading && (
                <div className="ml-1 flex items-center gap-1 border-l border-border pl-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="rounded-md text-muted-foreground"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search tools"
                    title="Search (Ctrl+K)"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                  <ThemeToggle />
                  {user ? (
                    <div className="relative" ref={userMenuRef}>
                      <Button
                        variant="ghost"
                        className="flex items-center gap-2 rounded-full"
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        aria-expanded={userMenuOpen}
                      >
                        <UserAvatar user={user} />
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                      {userMenuOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-popover shadow-lg animate-in fade-in-0 zoom-in-95 duration-150">
                          <div className="border-b border-border bg-muted/50 p-3">
                            <div className="truncate text-sm font-semibold">{user.displayName || "User"}</div>
                            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                          </div>
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Button
                      className="text-sm font-semibold"
                      onClick={() => {
                        setAuthModalMode("signup");
                        setAuthModalOpen(true);
                      }}
                    >
                      Sign Up Free
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Mobile actions */}
            <div className="flex items-center gap-1 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-md"
                onClick={() => setSearchOpen(true)}
                aria-label="Search tools"
              >
                <Search className="h-4 w-4" />
              </Button>
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                className="rounded-md"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mega menu panel */}
          {megaOpen && (
            <>
              <div
                className="fixed inset-0 top-16 z-30 hidden bg-foreground/10 backdrop-blur-[1px] dark:bg-black/45 lg:block animate-in fade-in-0 duration-150"
                aria-hidden
                onMouseEnter={scheduleMegaClose}
              />
              <div
                ref={megaRef}
                role="menu"
                aria-label="Tools menu"
                className="absolute left-0 right-0 top-full z-40 hidden lg:block animate-in fade-in-0 slide-in-from-top-1 duration-200"
                onMouseEnter={cancelMegaClose}
                onMouseLeave={scheduleMegaClose}
              >
                <div className="container mx-auto max-w-5xl px-4 pb-5 pt-2">
                  <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-foreground/10 dark:border-border-strong dark:shadow-black/60">
                    {/* Same design for main + More: left rail + tool cards */}
                    <div className="grid grid-cols-[15.5rem_minmax(0,1fr)]">
                      <aside className="border-r border-border bg-muted/35 p-3">
                        <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                          {megaScope === "more" ? "More tools" : "Browse"}
                        </p>
                        <div className="space-y-0.5">
                          {railCategories.map((cat) => {
                            const CatIcon = cat.icon || FileText;
                            const selected = activeCategory === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onMouseEnter={() => setActiveCategory(cat.id)}
                                onFocus={() => setActiveCategory(cat.id)}
                                className={cn(
                                  "flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors",
                                  selected
                                    ? "bg-card font-semibold text-foreground shadow-sm ring-1 ring-border"
                                    : "text-muted-foreground hover:bg-card/70 hover:text-foreground"
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                                    cat.tone
                                  )}
                                >
                                  <CatIcon className="h-3.5 w-3.5" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[13px] leading-tight">
                                    {categoryShortName(cat)}
                                  </span>
                                  <span className="block text-[10px] font-medium text-muted-foreground">
                                    {cat.items?.length || 0} tools
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </aside>

                      <div className="min-w-0 overflow-x-hidden p-5">
                        {megaScope === "more" ? (
                          /* More: same card design, every Video/Audio/Utilities/Maps tool */
                          <div className="max-h-[min(58vh,26rem)] space-y-6 overflow-y-auto overflow-x-hidden pr-1">
                            {OTHER_NAV_CATEGORIES.map((cat) => {
                              const CatIcon = cat.icon || FileText;
                              return (
                                <section
                                  key={cat.id}
                                  className={cn(
                                    "min-w-0 rounded-xl transition-colors",
                                    activeCategory === cat.id && "bg-muted/30 px-2 py-2"
                                  )}
                                >
                                  <div className="mb-2 flex items-center gap-2.5">
                                    <span
                                      className={cn(
                                        "flex h-8 w-8 items-center justify-center rounded-xl ring-1 ring-inset",
                                        cat.tone
                                      )}
                                    >
                                      <CatIcon className="h-3.5 w-3.5" aria-hidden />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <h3 className="text-sm font-bold text-foreground">{cat.label}</h3>
                                      {cat.blurb && (
                                        <p className="text-xs text-muted-foreground">{cat.blurb}</p>
                                      )}
                                    </div>
                                    <span className="text-[11px] font-semibold text-muted-foreground">
                                      {cat.items.length}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                                    {cat.items.map((item) => (
                                      <MegaToolLink
                                        key={item.href}
                                        item={item}
                                        currentPath={currentPath}
                                        onNavigate={() => setMegaOpen(false)}
                                      />
                                    ))}
                                  </div>
                                </section>
                              );
                            })}
                          </div>
                        ) : (
                          <>
                            <div className="mb-4 flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset",
                                      activeCat?.tone
                                    )}
                                  >
                                    <ActiveCatIcon className="h-4 w-4" aria-hidden />
                                  </span>
                                  <div>
                                    <h3 className="text-base font-bold tracking-tight text-foreground">
                                      {activeCat?.label}
                                    </h3>
                                    {activeCat?.blurb && (
                                      <p className="text-xs text-muted-foreground">{activeCat.blurb}</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                                {activeCat?.items?.length || 0} tools
                              </span>
                            </div>

                            {(() => {
                              const items = activeCat?.items || [];
                              const featured = items.filter((i) => i.popular || i.badge === "popular").slice(0, 2);
                              const featuredHrefs = new Set(featured.map((i) => i.href));
                              const rest = items.filter((i) => !featuredHrefs.has(i.href));

                              return (
                                <div className="max-h-[min(58vh,26rem)] space-y-4 overflow-y-auto overflow-x-hidden pr-1">
                                  {featured.length > 0 && (
                                    <div>
                                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                                        Popular
                                      </p>
                                      <div className="grid grid-cols-2 gap-2">
                                        {featured.map((item) => (
                                          <div
                                            key={item.href}
                                            className="min-w-0 rounded-xl border border-border bg-muted/30"
                                          >
                                            <MegaToolLink
                                              item={item}
                                              currentPath={currentPath}
                                              featured
                                              onNavigate={() => setMegaOpen(false)}
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  <div>
                                    {featured.length > 0 && (
                                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                                        All in this category
                                      </p>
                                    )}
                                    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                                      {(featured.length ? rest : items).map((item) => (
                                        <MegaToolLink
                                          key={item.href}
                                          item={item}
                                          currentPath={currentPath}
                                          onNavigate={() => setMegaOpen(false)}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/25 px-5 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setMegaOpen(false);
                          setSearchOpen(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      >
                        <Search className="h-3.5 w-3.5" />
                        Find a tool
                        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          ⌘K
                        </kbd>
                      </button>
                      <Link
                        href="/tools"
                        onClick={() => setMegaOpen(false)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text hover:underline"
                      >
                        Browse all tools
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Mobile drawer */}
          {isMenuOpen && (
            <div className="max-h-[min(82vh,36rem)] overflow-y-auto border-t border-border lg:hidden">
              <div className="flex flex-col gap-1 p-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="mb-1 flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-left text-sm text-muted-foreground"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="flex-1">Search tools…</span>
                  <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px]">
                    ⌘K
                  </kbd>
                </button>

                {ALL_NAV_CATEGORIES.map((category) => {
                  const CatIcon = category.icon || FileText;
                  const expanded = mobileExpanded === category.id;
                  return (
                    <div
                      key={category.id}
                      className={cn(
                        "overflow-hidden rounded-xl border transition-colors",
                        expanded ? "border-border bg-card" : "border-transparent"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExpanded((prev) => (prev === category.id ? null : category.id))
                        }
                        className={cn(
                          "flex w-full items-center gap-3 px-2.5 py-2.5 text-left text-sm font-semibold transition-colors",
                          isPathInCategory(category) || expanded
                            ? "text-foreground"
                            : "text-foreground/90 hover:bg-muted"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                            category.tone
                          )}
                        >
                          <CatIcon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block">{category.label}</span>
                          <span className="block text-[11px] font-medium text-muted-foreground">
                            {category.items.length} tools
                            {category.blurb ? ` · ${category.blurb}` : ""}
                          </span>
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                            expanded && "rotate-180"
                          )}
                        />
                      </button>
                      {expanded && (
                        <div className="space-y-0.5 border-t border-border px-1.5 py-1.5">
                          {category.items.map((item) => (
                            <MegaToolLink
                              key={item.href}
                              item={item}
                              currentPath={currentPath}
                              onNavigate={() => setIsMenuOpen(false)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Link
                  href="/tools"
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm font-semibold text-primary-text"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Browse all tools
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                {mounted && !loading && (
                  <div className="mt-1 border-t border-border pt-2">
                    {user ? (
                      <div className="px-1 py-1">
                        <div className="mb-2 flex items-center gap-3 px-1.5">
                          <UserAvatar user={user} className="h-10 w-10" textClassName="text-sm" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{user.displayName || "User"}</div>
                            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            handleSignOut();
                            setIsMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="px-1 pb-1 pt-1">
                        <Button
                          className="w-full font-semibold"
                          onClick={() => {
                            setAuthModalMode("signup");
                            setAuthModalOpen(true);
                            setIsMenuOpen(false);
                          }}
                        >
                          Sign Up Free
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      <ToolSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </>
  );
}
