import Link from "next/link";
import { Card, CardContent } from "./ui/card";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "about", label: "About" },
  { id: "howto", label: "How to use" },
  { id: "faq", label: "FAQ" },
  { id: "related", label: "Related" },
];

export default function ToolSeoContent({ content, showBreadcrumbs = true }) {
  const [tab, setTab] = useState("about");
  if (!content) return null;

  const visibleTabs = TABS.filter((t) => {
    if (t.id === "faq") return content.faqs?.length > 0;
    if (t.id === "related") return content.relatedTools?.length > 0;
    return true;
  });

  return (
    <section className="border-t border-border bg-muted/40" aria-label="Tool information">
      <div className="container mx-auto max-w-4xl px-4 py-10 md:py-12">
        {showBreadcrumbs && (
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-link">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-foreground">{content.h1}</span>
          </nav>
        )}

        <div className="mb-5 flex flex-wrap gap-1 border-b border-border pb-px">
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                tab === t.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="prose-sm max-w-none text-sm leading-relaxed text-muted-foreground">
          {tab === "about" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">About {content.h1}</h2>
              <p>{content.intro}</p>
              {content.useCases?.length > 0 && (
                <>
                  <h3 className="text-base font-semibold text-foreground">When to use</h3>
                  <ul className="list-disc space-y-1 pl-5">
                    {content.useCases.map((uc, i) => (
                      <li key={i}>{uc}</li>
                    ))}
                  </ul>
                </>
              )}
              {content.supportedFormats && (
                <>
                  <h3 className="text-base font-semibold text-foreground">Supported formats</h3>
                  <p>{content.supportedFormats}</p>
                </>
              )}
              {content.privacySecurity && (
                <>
                  <h3 className="text-base font-semibold text-foreground">Privacy &amp; security</h3>
                  <p>{content.privacySecurity}</p>
                </>
              )}
              {content.disclaimer && (
                <Card className="border-warning/40 bg-warning/10">
                  <CardContent className="py-3">
                    <p className="m-0 text-xs text-foreground">
                      <strong>Important:</strong> {content.disclaimer}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {tab === "howto" && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-foreground">How to use</h2>
              <ol className="list-decimal space-y-2 pl-5">
                {(content.howToUse || []).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <p className="text-xs">
                Need more help? Visit our{" "}
                <Link href="/guide" className="text-link hover:underline">documentation guide</Link>.
              </p>
            </div>
          )}

          {tab === "faq" && content.faqs?.length > 0 && (
            <div className="space-y-2 not-prose">
              <h2 className="mb-3 text-lg font-bold text-foreground">FAQ</h2>
              {content.faqs.map((faq, i) => (
                <Card key={i} className="border-border">
                  <CardContent className="py-3">
                    <h3 className="mb-1 text-sm font-semibold text-foreground">{faq.q}</h3>
                    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {tab === "related" && content.relatedTools?.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-foreground">Related tools</h2>
              <div className="grid gap-2 sm:grid-cols-2 not-prose">
                {content.relatedTools.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-accent"
                  >
                    <span className="text-sm font-medium text-foreground group-hover:text-primary-text">
                      {tool.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
