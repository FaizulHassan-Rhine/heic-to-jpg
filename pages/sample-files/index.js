import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import { buttonVariants } from "../../components/ui/button";
import { breadcrumbSchema, combineSchemas } from "../../lib/structuredData";
import { SITE_URL } from "../../lib/siteConfig";
import { getSampleFormatSummaries } from "../../lib/sampleFiles";
import { cn } from "@/lib/utils";
import { ArrowRight, Download, FileImage } from "lucide-react";

const FORMATS = getSampleFormatSummaries();

export default function SampleFilesIndexPage() {
  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Sample Files", href: "/sample-files" },
  ];

  const schemas = combineSchemas(breadcrumbSchema(breadcrumbs), {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free Sample Image Files",
    description:
      "Download free JPG, PNG, WebP, AVIF, and HEIC sample images to test ConvertMastery converters.",
    url: `${SITE_URL}/sample-files`,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Free Sample Image Files – JPG, PNG, WebP, AVIF, HEIC"
        description="Download free sample JPG, PNG, WebP, AVIF, and HEIC images to test image converters, compressors, and AI upscalers. No signup required."
        url="/sample-files"
        structuredData={schemas}
      />
      <Navbar />

      <section className="border-b border-border bg-muted/40">
        <div className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
            Free downloads
          </p>
          <h1 className="mb-4 max-w-2xl text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Sample Image Files
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Browse free JPG, PNG, WebP, AVIF, and HEIC samples to try ConvertMastery converters
            and compressors — download instantly, no account needed.
          </p>
          <div className="mt-7">
            <Link
              href="/convert"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-8 text-base font-semibold shadow-glow-sm")}
            >
              Open Image Converter
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <main id="main-content" className="container mx-auto max-w-6xl flex-1 px-4 py-12 md:py-16">
        <div className="mb-8 max-w-xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
            Formats
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Browse by format</h2>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            Pick a format to preview samples, download files, or copy a direct link for testing.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((format) => (
            <Link
              key={format.slug}
              href={`/sample-files/${format.slug}`}
              className={cn(
                "group block overflow-hidden rounded-xl border border-border-strong bg-card",
                "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-lg hover:shadow-primary/10",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {format.previewSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={format.previewSrc}
                    alt={`${format.label} sample preview`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileImage className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-sm font-medium">Preview unavailable</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                  {format.label}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-[15px] font-bold tracking-tight text-foreground transition-colors group-hover:text-primary-text">
                  {format.label} samples
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                  {format.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Download className="h-3.5 w-3.5" aria-hidden />
                    {format.count} files · {format.totalSizeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-text">
                    Browse
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-border-strong bg-card p-8 shadow-xl shadow-foreground/5 dark:shadow-black/40 md:p-10">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Ready to convert?</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
            Download a sample, then drop it into our free converter — files stay in your browser when possible.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/convert" className={cn(buttonVariants(), "font-semibold shadow-glow-sm")}>
              Image Converter
            </Link>
            <Link href="/heic-to-jpg" className={buttonVariants({ variant: "outline" })}>
              HEIC to JPG
            </Link>
            <Link href="/compress" className={buttonVariants({ variant: "outline" })}>
              Compress Images
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
