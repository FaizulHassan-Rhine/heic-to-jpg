import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { buttonVariants } from "../components/ui/button";
import { Home, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Page Not Found (404)"
        description="The page you are looking for could not be found on ConvertMastery."
        url="/404"
        noindex
      />
      <Navbar />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-16 md:py-24">
        <div className="text-center max-w-md rounded-2xl border border-border-strong bg-card p-8 shadow-sm md:p-10">
          <p className="mb-3 font-mono text-6xl font-bold text-primary/30">404</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-2">Page not found</h1>
          <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
            This page does not exist or has moved. Search tools or return home.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }), "font-semibold")}>
              <Home className="mr-2 h-4 w-4" />
              Go home
            </Link>
            <Link href="/tools" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "font-semibold")}>
              <Search className="mr-2 h-4 w-4" />
              Browse tools
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
