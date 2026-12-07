import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SEO from "../../components/SEO";
import Breadcrumbs from "../../components/Breadcrumbs";
import ProseContent from "../../components/ProseContent";
import renderBlogMarkdown, {
  extractHeadings,
  headingId,
} from "../../components/BlogMarkdown";
import { buttonVariants } from "../../components/ui/button";
import { getPostBySlug, BLOG_POSTS } from "../../lib/blogPosts";
import { articleSchema, breadcrumbSchema, combineSchemas } from "../../lib/structuredData";
import { cn } from "@/lib/utils";
import {
  Clock, Calendar, ArrowLeft, ArrowRight, User, Tag,
} from "lucide-react";

export async function getStaticPaths() {
  return {
    paths: BLOG_POSTS.map((p) => ({ params: { slug: p.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.slug);
  if (!post) return { notFound: true };
  return { props: { post } };
}

const SIDE_CARD = "rounded-xl border border-border-strong bg-card p-6";

export default function BlogPostPage({ post }) {
  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog" },
    { name: post.title, href: `/blog/${post.slug}` },
  ];

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const headings = extractHeadings(post.content);

  const schemas = combineSchemas(
    articleSchema({
      title: post.title,
      description: post.description,
      slug: post.slug,
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      image: post.coverImage || undefined,
    }),
    breadcrumbSchema(breadcrumbs)
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title={post.title}
        description={post.description}
        url={`/blog/${post.slug}`}
        type="article"
        {...(post.coverImage ? { image: post.coverImage } : {})}
        structuredData={schemas.length === 1 ? schemas[0] : schemas}
      />
      <Navbar />

      <section className="border-b border-border bg-muted/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
          <Breadcrumbs items={breadcrumbs} className="mb-6" />
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
              <Tag className="h-3 w-3" aria-hidden />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" aria-hidden />
              {post.readTime} read
            </span>
          </div>
          <h1 className="mb-5 max-w-4xl text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
            {post.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4 text-primary" aria-hidden />
              ConvertMastery Team
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" aria-hidden />
              Published {post.datePublished}
            </span>
            <span>· Updated {post.dateModified}</span>
          </div>
        </div>
      </section>

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <article className="lg:col-span-8">
              <div className="rounded-xl border border-border-strong bg-card px-6 py-8 md:px-10 md:py-10">
                <ProseContent>{renderBlogMarkdown(post.content)}</ProseContent>
              </div>

              <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 sm:flex-row sm:items-center">
                <Link
                  href="/blog"
                  className="inline-flex items-center text-sm font-semibold text-link hover:underline"
                >
                  <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden />
                  Back to all guides
                </Link>
                <Link
                  href="/convert"
                  className={cn(buttonVariants({ size: "sm" }), "font-semibold shadow-glow-sm")}
                >
                  Try Image Converter
                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
                </Link>
              </div>
            </article>

            <aside className="space-y-4 lg:col-span-4">
              {headings.length > 0 && (
                <div className={cn(SIDE_CARD, "sticky top-24")}>
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                    On this page
                  </h2>
                  <ul className="space-y-2">
                    {headings.map((heading) => (
                      <li key={heading}>
                        <a
                          href={`#${headingId(heading)}`}
                          className="line-clamp-2 text-sm text-muted-foreground transition-colors hover:text-primary-text"
                        >
                          {heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={SIDE_CARD}>
                <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                  More guides
                </h2>
                <ul className="space-y-4">
                  {relatedPosts.map((related) => (
                    <li key={related.slug}>
                      <Link href={`/blog/${related.slug}`} className="group block">
                        <p className="line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary-text">
                          {related.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{related.readTime} read</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={SIDE_CARD}>
                <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
                  Popular tools
                </h2>
                <ul className="space-y-2 text-sm font-medium">
                  <li><Link href="/heic-to-jpg" className="text-link hover:underline">HEIC to JPG</Link></li>
                  <li><Link href="/compress" className="text-link hover:underline">Image Compressor</Link></li>
                  <li><Link href="/merge-pdf" className="text-link hover:underline">Merge PDF</Link></li>
                  <li><Link href="/sample-files" className="text-link hover:underline">Sample Files</Link></li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
