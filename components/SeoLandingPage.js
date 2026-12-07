import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import SEO from "./SEO";
import ToolSeoContent from "./ToolSeoContent";
import Breadcrumbs from "./Breadcrumbs";
import { ToolPageHeader } from "./ToolPageShell";
import { buttonVariants } from "./ui/button";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  softwareApplicationSchema,
  faqPageSchema,
  breadcrumbSchema,
  combineSchemas,
} from "../lib/structuredData";

export default function SeoLandingPage({ content }) {
  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: content.h1, href: content.path },
  ];

  const schemas = combineSchemas(
    softwareApplicationSchema({
      name: content.h1,
      description: content.description,
      url: content.path,
      category: content.applicationCategory || "UtilityApplication",
    }),
    faqPageSchema(content.faqs),
    breadcrumbSchema(breadcrumbs)
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title={content.title}
        description={content.description}
        url={content.path}
        structuredData={schemas.length === 1 ? schemas[0] : schemas}
      />
      <Navbar />
      <main id="main-content" className="flex-1">
        <div className="border-b border-border bg-muted/40">
          <div className="container mx-auto px-4 pt-6 max-w-4xl">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <section className="container mx-auto px-4 py-10 md:py-14 max-w-4xl">
            <ToolPageHeader
              title={content.h1}
              description={content.intro}
              breadcrumbs={breadcrumbs}
              showBreadcrumbs={false}
            >
              <div className="pt-4">
                <Link
                  href={content.toolPath}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 gap-2 font-semibold shadow-glow-sm"
                  )}
                >
                  Open Free Tool
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </ToolPageHeader>
          </section>
        </div>
        <ToolSeoContent content={content} showBreadcrumbs={false} />
      </main>
      <Footer />
    </div>
  );
}
