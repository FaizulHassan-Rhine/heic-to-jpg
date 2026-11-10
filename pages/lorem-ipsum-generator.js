import { useMemo, useState } from "react";
import { FileText, Copy, CheckCircle, RefreshCw } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum",
];

const CLASSIC =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeSentence() {
  const count = randomInt(8, 16);
  const words = Array.from({ length: count }, () => WORDS[randomInt(0, WORDS.length - 1)]);
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return `${words.join(" ")}.`;
}

function makeParagraph(sentences) {
  return Array.from({ length: sentences }, () => makeSentence()).join(" ");
}

export default function LoremIpsumGeneratorPage() {
  const [unit, setUnit] = useState("paragraphs");
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    void seed;
    const n = Math.min(50, Math.max(1, Number(count) || 1));
    if (unit === "words") {
      const words = [];
      if (startClassic) words.push(...CLASSIC.replace(/[.,]/g, "").split(/\s+/));
      while (words.length < n) words.push(WORDS[randomInt(0, WORDS.length - 1)]);
      return words.slice(0, n).join(" ");
    }
    if (unit === "sentences") {
      const parts = [];
      if (startClassic) parts.push(CLASSIC);
      while (parts.length < n) parts.push(makeSentence());
      return parts.slice(0, n).join(" ");
    }
    const paras = [];
    if (startClassic) paras.push(CLASSIC + " " + makeParagraph(2));
    while (paras.length < n) paras.push(makeParagraph(randomInt(3, 5)));
    return paras.slice(0, n).join("\n\n");
  }, [unit, count, startClassic, seed]);

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="Lorem Ipsum Generator"
          description="Generate placeholder paragraphs, sentences, or words for mockups, wireframes, and design drafts. Free and private."
          badge="Design • Placeholder Text"
        />

        <ToolFormCard title="Options" icon={FileText}>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "paragraphs", label: "Paragraphs" },
              { id: "sentences", label: "Sentences" },
              { id: "words", label: "Words" },
            ].map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnit(u.id)}
                className={cn(
                  "px-3 py-2 rounded-lg border-2 text-sm font-semibold transition-colors",
                  unit === u.id
                    ? "border-primary bg-brand-sky/50 text-brand-navy dark:bg-accent dark:text-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                {u.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Count (1–50)</span>
              <input
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="w-full rounded-lg border border-border bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            <label className="flex items-center gap-2 text-sm pt-7 cursor-pointer">
              <input
                type="checkbox"
                checked={startClassic}
                onChange={(e) => setStartClassic(e.target.checked)}
                className="w-4 h-4 rounded border-border text-primary"
              />
              Start with classic “Lorem ipsum…”
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setSeed((s) => s + 1)} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate
            </Button>
            <Button type="button" onClick={copy} className="bg-primary hover:bg-primary-hover">
              {copied ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              Copy text
            </Button>
          </div>
        </ToolFormCard>

        <ToolFormCard title="Generated text">
          <textarea
            value={output}
            readOnly
            rows={14}
            className="w-full rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm leading-relaxed focus:outline-none resize-y min-h-[280px]"
          />
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
