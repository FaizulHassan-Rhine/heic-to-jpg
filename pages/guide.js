import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import Breadcrumbs from "../components/Breadcrumbs";
import { buttonVariants } from "../components/ui/button";
import {
  Zap, Shield, Download, FileImage, CheckCircle, ArrowRight, Users, Clock,
  Smartphone, Monitor,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MAIN_CATEGORIES, OTHER_TOOLS_SECTIONS } from "../lib/toolsConfig";

const CARD =
  "rounded-xl border border-border-strong bg-card p-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md hover:shadow-primary/10";
const PANEL = "rounded-xl border border-border-strong bg-card p-6";

const FORMAT_CHIP =
  "rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-10 mx-auto max-w-2xl text-center">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">{eyebrow}</p>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">{title}</h2>
      {subtitle && (
        <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}

function IconBadge({ icon: Icon, className }) {
  return (
    <span
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
        className
      )}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </span>
  );
}

function CheckList({ items }) {
  return (
    <ul className="space-y-2 text-sm text-muted-foreground">
      {items.map((text) => (
        <li key={text} className="flex items-start gap-2">
          <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Guide() {
  const allCategoriesForGuide = [
    ...MAIN_CATEGORIES.map((cat) => ({ title: cat.label, items: cat.items })),
    ...OTHER_TOOLS_SECTIONS.map((sec) => ({ title: sec.title, items: sec.items })),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Documentation & Guide - All Tools Including AI"
        description="Complete guide to ConvertMastery: AI paraphraser, summarizer, email writer, image upscaler, plus image, video, document, PDF, security, and privacy tools."
        keywords="ConvertMastery guide, AI paraphraser, AI summarizer, AI email writer, AI image upscaler, file converter guide, HEIC converter, PDF tools, how to compress PDF"
        url="/guide"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-muted/40">
          <div className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
            <Breadcrumbs
              items={[{ name: "Home", href: "/" }, { name: "Guide" }]}
              className="mb-6"
            />
            <div className="max-w-3xl">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                Documentation
              </p>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground">
                Complete Guide to ConvertMastery
              </h1>
              <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
                Learn how to use our AI tools, file converters, PDF utilities, and privacy features — all free and privacy-first.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/convert" className={cn(buttonVariants({ size: "lg" }), "font-semibold shadow-glow-sm")}>
                  Start converting
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link href="/tools" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "font-semibold")}>
                  Browse all tools
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-background py-14 md:py-20">
          <div className="container mx-auto max-w-6xl px-4">
            <SectionHeader
              eyebrow="How it works"
              title="Four steps to converted images"
              subtitle="Convert and compress your images in just a few simple steps"
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className={CARD}>
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow-sm font-bold">1</span>
                </div>
                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">Select Input Format</h3>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  Choose the format of your source images. We support HEIC (from iPhones), JPG, PNG, and WebP formats.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["HEIC", "JPG", "PNG", "WebP"].map((f) => (
                    <span key={f} className={FORMAT_CHIP}>{f}</span>
                  ))}
                </div>
              </div>

              <div className={CARD}>
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow-sm font-bold">2</span>
                </div>
                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">Upload Your Images</h3>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  Drag and drop your images or click to browse. You can upload multiple images at once. Each image will show a preview with its size and dimensions.
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileImage className="h-4 w-4 text-primary" aria-hidden />
                  <span>Multiple files supported</span>
                </div>
              </div>

              <div className={CARD}>
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow-sm font-bold">3</span>
                </div>
                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">Choose Output Format</h3>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  Select your desired output format and quality setting. For conversion, choose between High-Res or Balanced quality. For compression, select percentage, ratio, or pixel dimensions.
                </p>
                <div className="flex items-center gap-2 text-xs text-primary-text">
                  <CheckCircle className="h-4 w-4" aria-hidden />
                  <span>Real-time size preview</span>
                </div>
              </div>

              <div className={CARD}>
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow-sm font-bold">4</span>
                </div>
                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">Convert &amp; Download</h3>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  Click the convert/compress button and watch your images process in real-time. Once complete, download all processed images as a convenient ZIP file with a single click.
                </p>
                <div className="flex items-center gap-2 text-xs text-primary-text">
                  <Download className="h-4 w-4" aria-hidden />
                  <span>ZIP download available</span>
                </div>
              </div>
            </div>

            {/* Detailed Instructions */}
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <div className={PANEL}>
                <div className="mb-4 flex items-center gap-3">
                  <IconBadge icon={Smartphone} />
                  <h3 className="text-lg font-bold tracking-tight text-foreground">For Image Conversion</h3>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Supported Conversions:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      <li>HEIC → JPG (High-Res or Balanced) or WebP (High-Res or Balanced)</li>
                      <li>JPG → WebP (High-Res or Balanced) or PNG (Lossless)</li>
                      <li>PNG → JPG (High-Res or Balanced) or WebP (High-Res or Balanced)</li>
                      <li>WebP → JPG (High-Res or Balanced) or PNG (Lossless)</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Quality Settings:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      <li><strong>High-Res:</strong> Best quality (95% for JPG, 90% for WebP) - Larger file size</li>
                      <li><strong>Balanced:</strong> Good quality (80% for both) - Optimal balance</li>
                      <li><strong>Lossless:</strong> PNG format - No quality loss, larger files</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className={PANEL}>
                <div className="mb-4 flex items-center gap-3">
                  <IconBadge icon={Monitor} />
                  <h3 className="text-lg font-bold tracking-tight text-foreground">For Image Compression</h3>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Compression Methods:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      <li><strong>Percentage:</strong> Resize by percentage (1-100%) - Maintains aspect ratio</li>
                      <li><strong>Ratio:</strong> Resize by ratio (0.1 to 1.0) - Proportional scaling</li>
                      <li><strong>Pixel Dimensions:</strong> Set specific width and height in pixels</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Features:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                      <li>See estimated file size before compression</li>
                      <li>View original and compressed sizes side-by-side</li>
                      <li>Maintains original image format</li>
                      <li>Batch process multiple images</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Use It */}
        <section id="why-use-it" className="border-y border-border bg-muted/40 py-14 md:py-20">
          <div className="container mx-auto max-w-6xl px-4">
            <SectionHeader
              eyebrow="Why ConvertMastery"
              title="Why Use ConvertMastery?"
              subtitle="Everything you need to convert and compress images efficiently"
            />

            <div className="grid gap-4 md:grid-cols-3">
              <div className={CARD}>
                <IconBadge icon={Zap} className="mb-4" />
                <h3 className="text-lg font-bold tracking-tight text-foreground">Lightning Fast</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">
                  Convert or compress multiple images simultaneously with our optimized processing engine. No waiting in queues - your images are processed instantly.
                </p>
                <CheckList
                  items={[
                    "Batch processing for multiple files",
                    "Real-time progress tracking",
                    "Optimized algorithms for speed",
                  ]}
                />
              </div>

              <div className={CARD}>
                <IconBadge icon={Shield} className="mb-4" />
                <h3 className="text-lg font-bold tracking-tight text-foreground">100% Secure</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">
                  Your privacy and security are our top priorities. All processing happens locally in your browser - your files never leave your device.
                </p>
                <CheckList
                  items={[
                    "No file uploads to servers",
                    "No data storage or tracking",
                    "Complete privacy protection",
                  ]}
                />
              </div>

              <div className={CARD}>
                <IconBadge icon={Download} className="mb-4" />
                <h3 className="text-lg font-bold tracking-tight text-foreground">Multiple Formats</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-muted-foreground">
                  Support for all major image formats with flexible conversion options and quality settings. Perfect for any use case.
                </p>
                <CheckList
                  items={[
                    "HEIC, JPG, PNG, WebP support",
                    "Customizable quality settings",
                    "Flexible compression options",
                  ]}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className={PANEL}>
                <div className="mb-3 flex items-center gap-3">
                  <IconBadge icon={Users} />
                  <h3 className="text-lg font-bold tracking-tight text-foreground">Free Forever</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  ConvertMastery is completely free to use with no hidden costs, registration requirements, or usage limits. Convert and compress as many images as you need, whenever you need.
                </p>
              </div>

              <div className={PANEL}>
                <div className="mb-3 flex items-center gap-3">
                  <IconBadge icon={Clock} />
                  <h3 className="text-lg font-bold tracking-tight text-foreground">No Installation Required</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Works entirely in your web browser - no software downloads, no installations, no updates. Just open the website and start converting or compressing your images immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* All Tools by Category */}
        <section id="all-tools" className="bg-background py-14 md:py-20">
          <div className="container mx-auto max-w-6xl px-4">
            <SectionHeader
              eyebrow="Directory"
              title="All Tools by Category"
              subtitle="Quick links to every converter, compressor, and utility on ConvertMastery"
            />

            <div className="grid gap-4 md:grid-cols-2">
              {allCategoriesForGuide.map((group) => (
                <div key={group.title} className={PANEL}>
                  <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-border pb-3">
                    <h3 className="text-lg font-bold tracking-tight text-foreground">{group.title}</h3>
                    <span className={FORMAT_CHIP}>
                      {group.items.length} tool{group.items.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary-text"
                        >
                          <span className="inline-block h-1 w-1 rounded-full bg-primary/70" aria-hidden />
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-muted/40 py-14 md:py-20">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="rounded-3xl border border-border-strong bg-card p-8 text-center shadow-xl shadow-foreground/5 dark:shadow-black/40 md:p-12">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Ready to Get Started?</h2>
              <p className="mx-auto mt-3 mb-7 max-w-xl text-sm md:text-base text-muted-foreground">
                Start converting and compressing your images now. It&apos;s free, fast, and secure.
              </p>
              <Link
                href="/convert"
                className={cn(buttonVariants({ size: "lg" }), "h-12 min-w-[200px] text-base font-semibold shadow-glow-sm")}
              >
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
