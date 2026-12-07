import { SpellCheck } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";

export default function GrammerCheckerPage() {
  return (
    <ToolPageShell wide>
      <ToolPageHeader
        align="start"
        icon={SpellCheck}
        badge="Free writing tool"
        title="Grammar Checker"
        description="Check spelling, grammar, and clarity in your text — right in your browser."
      />
      <div className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-sm">
        <iframe
          src="https://grammar-tools.vercel.app/grammar"
          title="Grammer Checker"
          className="block h-[calc(100vh-16rem)] min-h-[560px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allow="clipboard-read; clipboard-write"
        />
      </div>
    </ToolPageShell>
  );
}
