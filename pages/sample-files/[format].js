import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import { Button, buttonVariants } from "../../components/ui/button";
import { breadcrumbSchema, combineSchemas } from "../../lib/structuredData";
import { SITE_URL } from "../../lib/siteConfig";
import {
  getAllSampleFormatSlugs,
  getFormatBySlug,
  getSampleFiles,
} from "../../lib/sampleFiles";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileImage,
  Link2,
} from "lucide-react";

function SampleCard({ file }) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const preview = !imgError && file.previewSrc ? file.previewSrc : null;

  const absoluteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${file.src}`
      : `${SITE_URL}${file.src}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  }

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border-strong bg-card",
        "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-lg hover:shadow-primary/10"
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt={file.displayName}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={() => setImgError(true)}
            />
            {file.usesJpgThumb && (
              <span className="absolute left-3 top-3 rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                {file.formatLabel}
              </span>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted p-6 text-center text-foreground">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileImage className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{file.formatLabel} file</p>
              <p className="mt-1 text-sm text-muted-foreground">Preview unavailable — download to convert</p>
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 text-[15px] font-bold leading-snug tracking-tight text-foreground">
          {file.displayName}
        </h2>
        <p className="mt-1 truncate text-xs text-muted-foreground" title={file.name}>
          {file.name}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{file.sizeLabel}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <a
            href={file.src}
            download={file.downloadName}
            className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Download
          </a>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function SampleFormatPage({ format, files }) {
  const router = useRouter();

  if (router.isFallback || !format) {
    return null;
  }

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Sample Files", href: "/sample-files" },
    { name: `${format.label} Samples`, href: `/sample-files/${format.slug}` },
  ];

  const schemas = combineSchemas(breadcrumbSchema(breadcrumbs), {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Free ${format.label} Sample Files`,
    description: format.description,
    url: `${SITE_URL}/sample-files/${format.slug}`,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title={`Free ${format.label} Sample Files to Download – ConvertMastery`}
        description={`Download free ${format.label} sample images for testing converters, compressors, and AI upscalers. ${format.description}`}
        url={`/sample-files/${format.slug}`}
        structuredData={schemas}
      />
      <Navbar />

      <section className="border-b border-border bg-muted/40">
        <div className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <Link
            href="/sample-files"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All formats
          </Link>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
            {format.label} samples
          </p>
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Free {format.label} Sample Files
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            {format.description}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={format.convertPath}
              className={cn(buttonVariants({ size: "lg" }), "font-semibold shadow-glow-sm")}
            >
              {format.convertLabel}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
            <span className="inline-flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm font-medium text-muted-foreground">
              <Link2 className="h-3.5 w-3.5 text-primary" aria-hidden />
              {files.length} files
            </span>
          </div>
        </div>
      </section>

      <main id="main-content" className="container mx-auto max-w-6xl flex-1 px-4 py-12 md:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <SampleCard key={file.id} file={file} />
          ))}
        </div>

        <section className="mt-14">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
            Next steps
          </p>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">Related tools</h2>
          <div className="flex flex-wrap gap-2">
            {format.related.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        <nav className="mt-12 flex flex-wrap gap-2 border-t border-border pt-8" aria-label="Other formats">
          {getAllSampleFormatSlugs()
            .filter((s) => s !== format.slug)
            .map((slug) => {
              const other = getFormatBySlug(slug);
              return (
                <Link
                  key={slug}
                  href={`/sample-files/${slug}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  {other.label} samples
                </Link>
              );
            })}
        </nav>
      </main>

      <Footer />
    </div>
  );
}

export async function getStaticPaths() {
  return {
    paths: getAllSampleFormatSlugs().map((format) => ({ params: { format } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const format = getFormatBySlug(params.format);
  if (!format) {
    return { notFound: true };
  }

  const {
    related,
    convertPath,
    convertLabel,
    canPreview,
    description,
    label,
    slug,
  } = format;

  return {
    props: {
      format: { slug, label, description, canPreview, convertPath, convertLabel, related },
      files: getSampleFiles(slug),
    },
  };
}
