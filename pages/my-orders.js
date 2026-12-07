import ToolPageShell from "../components/ToolPageShell";
import { buttonVariants } from "../components/ui/button";
import Link from "next/link";
import { Archive, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import SEO from "../components/SEO";

/**
 * My Orders is retired — tools process on the fly and do not save files to MongoDB.
 */
export default function MyOrdersPage() {
  return (
    <ToolPageShell containerClassName="max-w-2xl">
      <SEO
        title="Orders Not Stored"
        description="ConvertMastery processes files on the fly and does not save results to My Orders."
        url="/my-orders"
        noindex
      />

      <div className="mb-6 text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-text">
          My Orders
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          No saved orders
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Files are processed on the fly and are not stored in a database. Download your results during your session — nothing is kept in My Orders.
        </p>
      </div>

      <div className="rounded-xl border border-border-strong bg-card p-6 text-center shadow-sm md:p-8">
        <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Archive className="h-5 w-5" aria-hidden />
        </span>
        <p className="mb-6 text-sm text-muted-foreground">
          Use any tool, process your files, and download immediately. No account is required for core conversion and compression.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/convert"
            className={cn(buttonVariants({ size: "lg" }), "font-semibold shadow-glow-sm")}
          >
            Open Image Converter
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }), "font-semibold")}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </ToolPageShell>
  );
}
