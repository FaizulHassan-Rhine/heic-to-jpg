import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import { buttonVariants } from "../../components/ui/button";
import { BLOG_POSTS } from "../../lib/blogPosts";
import { breadcrumbSchema } from "../../lib/structuredData";
import { cn } from "@/lib/utils";
import {
  Clock, ArrowRight, Sparkles, FileImage, Shield, FileText,
} from "lucide-react";

const CATEGORY_ICONS = {
  "AI Tools": Sparkles,
  "File Conversion": FileImage,
  "Image Compression": FileImage,
  "PDF Tools": FileText,
  "Privacy & Security": Shield,
};

const CATEGORIES = [...new Set(BLOG_POSTS.map((p) => p.category))];

const CARD_HOVER =
  "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function BlogIndexPage() {
  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Blog & Guides", href: "/blog" },
  ];

  const [featured, ...rest] = BLOG_POSTS;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Blog & Guides – AI Tools, File Conversion & Privacy Tips"
        description="Guides on AI paraphrasing, PDF summarization, image formats, compression, PDF tools, and online privacy from ConvertMastery."
        keywords="ConvertMastery blog, AI paraphraser guide, AI summarizer, image upscaler, HEIC to JPG, compress images, PDF tools, privacy tips"
        url="/blog"
        structuredData={breadcrumbSchema(breadcrumbs)}
      />
      <Navbar />

      <section className="border-b border-border bg-muted/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
            ConvertMastery Guides
          </p>
          <h1 className="mb-4 max-w-2xl text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Blog &amp; Guides
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Practical tutorials for file conversion, image compression, PDF workflows, and protecting your privacy online.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || FileText;
              return (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground"
                >
                  <Icon className="h-3.5 w-3.5 text-primary" aria-hidden />
                  {cat}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
          {/* Featured post */}
          {featured && (
            <section className="mb-14">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                Featured guide
              </p>
              <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Start here
              </h2>
              <Link
                href={`/blog/${featured.slug}`}
                className={cn(
                  "group block rounded-xl border border-border-strong bg-card p-7 md:p-10",
                  CARD_HOVER
                )}
              >
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                    {featured.category}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden />
                    {featured.readTime} read · {featured.datePublished}
                  </span>
                </div>
                <h3 className="mb-3 max-w-3xl text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary-text md:text-3xl">
                  {featured.title}
                </h3>
                <p className="mb-6 max-w-3xl leading-relaxed text-muted-foreground">
                  {featured.description}
                </p>
                <span className="inline-flex items-center text-sm font-semibold text-primary-text">
                  Read full guide
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </section>
          )}

          <section>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
              Library
            </p>
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              All guides
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {rest.map((post) => {
                const Icon = CATEGORY_ICONS[post.category] || FileText;
                return (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className={cn(
                      "group flex h-full flex-col rounded-xl border border-border-strong bg-card p-6",
                      CARD_HOVER
                    )}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        {post.category}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {post.readTime}
                      </span>
                    </div>
                    <h3 className="mb-2 line-clamp-2 text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary-text">
                      {post.title}
                    </h3>
                    <p className="mb-4 line-clamp-3 flex-1 text-sm text-muted-foreground">
                      {post.description}
                    </p>
                    <span className="inline-flex items-center text-xs font-semibold text-primary-text">
                      Read article
                      <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="mt-16">
            <div className="rounded-3xl border border-border-strong bg-card p-8 text-center shadow-xl shadow-foreground/5 dark:shadow-black/40 md:p-10">
              <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Ready to try the tools?
              </h2>
              <p className="mx-auto mb-6 max-w-lg text-sm text-muted-foreground md:text-base">
                Put what you learned into practice with our free online converters and privacy tools.
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/convert"
                  className={cn(buttonVariants({ size: "lg" }), "font-semibold shadow-glow-sm")}
                >
                  Image Converter
                </Link>
                <Link
                  href="/tools"
                  className={cn(buttonVariants({ size: "lg", variant: "outline" }), "font-semibold")}
                >
                  All Tools
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
