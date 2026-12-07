import { useEffect, useState } from "react";
import { Fingerprint, Copy, CheckCircle, RefreshCw, Trash2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

function makeUuid(version) {
  if (version === "v4" && typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function UuidGeneratorPage() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [list, setList] = useState([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const n = Math.min(100, Math.max(1, Number(count) || 1));
    const next = Array.from({ length: n }, () => {
      let id = makeUuid("v4");
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      return id;
    });
    setList(next);
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const text = list.join("\n");

  const copy = async (value) => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          icon={Fingerprint}
          title="UUID Generator"
          description="Generate RFC 4122 UUID v4 identifiers in bulk. Cryptographically random, client-side, and free."
        />

        <ToolFormCard title="Options" icon={Fingerprint}>
          <div className="grid sm:grid-cols-3 gap-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium">How many (1–100)</span>
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="w-full rounded-lg border border-border bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            <label className="flex items-center gap-2 text-sm pt-7 cursor-pointer">
              <input
                type="checkbox"
                checked={hyphens}
                onChange={(e) => setHyphens(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Include hyphens
            </label>
            <label className="flex items-center gap-2 text-sm pt-7 cursor-pointer">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Uppercase
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={generate} className="bg-primary hover:bg-primary-hover text-primary-foreground">
              <RefreshCw className="w-4 h-4 mr-2" />
              Generate
            </Button>
            <Button type="button" variant="outline" onClick={() => copy(text)} disabled={!list.length}>
              {copied ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              Copy all
            </Button>
            <Button type="button" variant="outline" onClick={() => setList([])}>
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </ToolFormCard>

        <ToolFormCard title="Generated UUIDs">
          <div className="space-y-2">
            {list.length === 0 ? (
              <p className="text-sm text-muted-foreground">Click Generate to create UUIDs.</p>
            ) : (
              list.map((id) => (
                <div
                  key={id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
                  )}
                >
                  <code className="text-sm font-mono break-all">{id}</code>
                  <Button type="button" size="sm" variant="ghost" onClick={() => copy(id)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
