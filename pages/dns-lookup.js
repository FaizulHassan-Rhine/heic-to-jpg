"use client";

import { useState } from "react";
import { Globe, Loader2, Search } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const TYPES = ["ALL", "A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA"];

export default function DnsLookupPage() {
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const lookup = async () => {
    if (!domain.trim()) {
      toast.error("Enter a domain");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        `/api/dns-lookup?domain=${encodeURIComponent(domain.trim())}&type=${encodeURIComponent(type)}`
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "DNS lookup failed");
      setResult(data);
      toast.success("DNS records loaded");
    } catch (err) {
      toast.error(err.message || "DNS lookup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="DNS Lookup"
          description="Look up A, AAAA, MX, TXT, NS, CNAME, and SOA records for any domain using DNS-over-HTTPS."
          badge="Networking • DNS Records"
        />

        <ToolFormCard title="Domain" icon={Globe}>
          <div className="flex flex-wrap gap-2 mb-4">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "px-3 py-1.5 rounded-lg border-2 text-xs font-semibold transition-colors",
                  type === t
                    ? "border-primary bg-brand-sky/50 text-brand-navy dark:bg-accent dark:text-foreground"
                    : "border-border text-muted-foreground"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && lookup()}
              placeholder="example.com"
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <Button onClick={lookup} disabled={loading} className="bg-primary hover:bg-primary-hover sm:min-w-[140px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
              Lookup
            </Button>
          </div>
        </ToolFormCard>

        {result && (
          <ToolFormCard
            title={`Records for ${result.domain}`}
            description={`Provider: ${result.provider}`}
          >
            <div className="space-y-6">
              {Object.entries(result.records || {}).map(([recordType, rows]) => (
                <div key={recordType}>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-primary text-white">{recordType}</Badge>
                    {Array.isArray(rows) && (
                      <span className="text-xs text-muted-foreground">{rows.length} record(s)</span>
                    )}
                  </div>
                  {rows?.error ? (
                    <p className="text-sm text-red-600">{rows.error}</p>
                  ) : !Array.isArray(rows) || rows.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No records found.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                          <tr>
                            <th className="px-3 py-2 font-medium">Name</th>
                            <th className="px-3 py-2 font-medium">TTL</th>
                            <th className="px-3 py-2 font-medium">Data</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r, i) => (
                            <tr key={`${recordType}-${i}`} className="border-t border-border">
                              <td className="px-3 py-2 font-mono text-xs">{r.name}</td>
                              <td className="px-3 py-2 text-muted-foreground">{r.ttl}</td>
                              <td className="px-3 py-2 font-mono text-xs break-all">{r.data}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ToolFormCard>
        )}
      </div>
    </ToolPageShell>
  );
}
