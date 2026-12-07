import Link from "next/link";
import NextImage from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { Mail } from "lucide-react";
import { FOOTER_LINKS, SITE_EMAIL, SITE_NAME } from "../lib/siteConfig";
import { getSeoByPath } from "../lib/seoContent";
import { MAIN_CATEGORIES } from "../lib/toolsConfig";

const ToolSeoContent = dynamic(() => import("./ToolSeoContent"), { ssr: true });

const POPULAR_TOOLS = [
  { href: "/ai-paraphraser", label: "AI Paraphraser" },
  { href: "/ai-summarizer", label: "AI Summarizer" },
  { href: "/convert", label: "Image Converter" },
  { href: "/compress", label: "Image Compressor" },
  { href: "/heic-to-jpg", label: "HEIC to JPG" },
  { href: "/ai-image-upscaler", label: "AI Image Upscaler" },
  { href: "/merge-pdf", label: "Merge PDF" },
  { href: "/password-generator", label: "Password Generator" },
];

export default function Footer() {
  const router = useRouter();
  const seo = getSeoByPath((router.asPath || router.pathname).split("?")[0]);
  const toolContent = seo?.type === "tool" ? seo : null;

  return (
    <>
      {toolContent?.disclaimer && (
        <div className="border-t border-warning/30 bg-warning/10 dark:bg-warning/15">
          <div className="container mx-auto max-w-4xl px-4 py-2.5">
            <p className="m-0 text-xs text-foreground">
              <strong>Responsible use:</strong> {toolContent.disclaimer}
            </p>
          </div>
        </div>
      )}
      {toolContent && <ToolSeoContent content={toolContent} showBreadcrumbs={false} />}

      <div className="h-0.5 w-full bg-primary" aria-hidden />

      <footer className="border-t border-border bg-card text-card-foreground">
        <div className="container mx-auto px-4 py-7 md:py-8">
          <div className="mb-6 grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
            {/* Brand */}
            <div className="col-span-2 md:col-span-4 lg:col-span-1">
              <Link href="/" className="mb-2.5 inline-flex items-center gap-2 group">
                <NextImage
                  src="/logo.png"
                  alt={`${SITE_NAME} logo`}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-md"
                />
                <span className="text-base font-bold tracking-tight text-foreground">
                  Convert<span className="text-primary">Mastery</span>
                </span>
              </Link>
              <p className="mb-3 max-w-xs text-xs leading-snug text-muted-foreground">
                Free online file conversion, compression, PDF, and privacy tools.
                Fast, secure, and privacy-first — right in your browser.
              </p>
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-primary-text">
                  <Mail className="h-3 w-3" />
                </span>
                {SITE_EMAIL}
              </a>
            </div>

            {/* Company */}
            <div>
              <h2 className="mb-2.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Company
              </h2>
              <ul className="space-y-1.5">
                {FOOTER_LINKS.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/tools"
                    className="text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    Tools
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h2 className="mb-2.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Legal
              </h2>
              <ul className="space-y-1.5">
                {FOOTER_LINKS.legal.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h2 className="mb-2.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Categories
              </h2>
              <ul className="space-y-1.5">
                {MAIN_CATEGORIES.map((cat) => (
                  <li key={cat.label}>
                    <Link
                      href={cat.items[0]?.href || "/"}
                      className="text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/video-convert"
                    className="text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    Video & Audio
                  </Link>
                </li>
              </ul>
            </div>

            {/* Popular Tools */}
            <div>
              <h2 className="mb-2.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Popular Tools
              </h2>
              <ul className="space-y-1.5">
                {POPULAR_TOOLS.map((tool) => (
                  <li key={tool.href}>
                    <Link
                      href={tool.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      {tool.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="flex flex-col items-center justify-between gap-2.5 border-t border-border pt-4 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {FOOTER_LINKS.legal.slice(0, 3).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
