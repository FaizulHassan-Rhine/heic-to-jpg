import { useMemo, useState } from "react";
import { Type, Copy, CheckCircle, Trash2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const MODES = [
  { id: "upper", label: "UPPERCASE", transform: (t) => t.toUpperCase() },
  { id: "lower", label: "lowercase", transform: (t) => t.toLowerCase() },
  {
    id: "title",
    label: "Title Case",
    transform: (t) =>
      t.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()),
  },
  {
    id: "sentence",
    label: "Sentence case",
    transform: (t) =>
      t
        .toLowerCase()
        .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase()),
  },
  {
    id: "camel",
    label: "camelCase",
    transform: (t) => {
      const words = t.trim().split(/[^a-zA-Z0-9]+/).filter(Boolean);
      if (!words.length) return "";
      return (
        words[0].toLowerCase() +
        words
          .slice(1)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join("")
      );
    },
  },
  {
    id: "snake",
    label: "snake_case",
    transform: (t) =>
      t
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .toLowerCase(),
  },
  {
    id: "kebab",
    label: "kebab-case",
    transform: (t) =>
      t
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase(),
  },
  {
    id: "alternating",
    label: "aLtErNaTiNg",
    transform: (t) =>
      [...t]
        .map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()))
        .join(""),
  },
];

export default function CaseConverterPage() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("title");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const fn = MODES.find((m) => m.id === mode)?.transform;
    return fn ? fn(input) : input;
  }, [input, mode]);

  const copy = async () => {
    if (!output) {
      toast.error("Nothing to copy");
      return;
    }
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="Case Converter"
          description="Convert text to uppercase, lowercase, title case, sentence case, camelCase, snake_case, and more — instantly in your browser."
          badge="Text • Instant • Private"
        />

        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                "px-3 py-2 rounded-lg border-2 text-sm font-semibold transition-colors",
                mode === m.id
                  ? "border-primary bg-brand-sky/50 text-brand-navy dark:bg-accent dark:text-foreground"
                  : "border-border text-muted-foreground"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <ToolFormCard title="Input text" icon={Type}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            className="w-full rounded-lg border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y min-h-[160px]"
            placeholder="Type or paste text to convert…"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={copy} className="bg-primary hover:bg-primary-hover">
              {copied ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              Copy result
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setInput("");
                setCopied(false);
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </ToolFormCard>

        <ToolFormCard title="Converted output">
          <textarea
            value={output}
            readOnly
            rows={8}
            className="w-full rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm focus:outline-none resize-y min-h-[160px]"
            placeholder="Result appears here…"
          />
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
