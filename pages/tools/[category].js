import Link from "next/link";
import {
  Image, FileText, Video, Music, QrCode, Link2, Archive, Lock, Shield,
  Globe, Mail, Phone, Database, Server, FileImage, ScanLine, Type, Minimize2,
  Merge, Calculator, Hash, Pipette, Braces, Binary, Sparkles, MapPin, Crop,
  FileSignature, Receipt, ShieldCheck, Gauge, Fingerprint, ArrowLeft,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import {
  TOOL_DIRECTORY_CATEGORIES,
  getToolDirectoryCategory,
  getToolDirectorySlugs,
} from "../../lib/toolsConfig";
import { cn } from "@/lib/utils";
import { buttonVariants } from "../../components/ui/button";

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

export default function ToolsCategoryPage({ category }) {
  if (!category) return null;

  const CatIcon = ICON_MAP[category.iconKey] || FileText;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title={`${category.label} – Free Online Tools`}
        description={category.description}
        keywords={`${category.label}, free online tools, ConvertMastery`}
        url={`/tools/${category.slug}`}
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border bg-muted/40">
          <div className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Tools", href: "/tools" },
                { name: category.label },
              ]}
              className="mb-5"
            />

            <div className="flex items-start gap-4">
              <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CatIcon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                  Toolkit
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  {category.label}
                </h1>
                <p className="mt-2 max-w-2xl text-sm md:text-base text-muted-foreground leading-relaxed">
                  {category.description}
                </p>
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  {category.items.length} tool{category.items.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {category.items.map((tool) => {
              const Icon = ICON_MAP[tool.iconKey] || FileText;
              return (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    target={tool.newTab ? "_blank" : undefined}
                    rel={tool.newTab ? "noopener noreferrer" : undefined}
                    className={cn(
                      "group flex h-full items-center gap-3 rounded-xl border border-border-strong bg-card px-4 py-3.5",
                      "transition-all duration-200 ease-out",
                      "hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md hover:shadow-primary/10",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground transition-colors group-hover:text-primary-text">
                        {tool.label}
                      </span>
                    </span>
                    <ToolBadge tool={tool} />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 flex flex-wrap gap-2.5">
            <Link
              href="/tools"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 border-border-strong"
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              All tools
            </Link>
            {TOOL_DIRECTORY_CATEGORIES.filter((c) => c.slug !== category.slug)
              .slice(0, 4)
              .map((c) => (
                <Link
                  key={c.slug}
                  href={`/tools/${c.slug}`}
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                >
                  {c.label}
                </Link>
              ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export async function getStaticPaths() {
  return {
    paths: getToolDirectorySlugs().map((category) => ({ params: { category } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const category = getToolDirectoryCategory(params.category);
  if (!category) {
    return { notFound: true };
  }

  return {
    props: {
      category: {
        slug: category.slug,
        label: category.label,
        description: category.description,
        iconKey: category.iconKey,
        items: category.items,
      },
    },
  };
}
