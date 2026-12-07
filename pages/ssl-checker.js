"use client";

import { useState } from "react";
import { ShieldCheck, Loader2, Lock, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

function fmt(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleString();
  } catch {
    return dateStr;
  }
}

export default function SslCheckerPage() {
  const [host, setHost] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const check = async () => {
    if (!host.trim()) {
      toast.error("Enter a domain or URL");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/ssl-checker?host=${encodeURIComponent(host.trim())}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "SSL check failed");
      setResult(data);
      toast.success("Certificate loaded");
    } catch (err) {
      toast.error(err.message || "SSL check failed");
    } finally {
      setLoading(false);
    }
  };

  const cert = result?.certificate;

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="SSL Certificate Checker"
          description="Inspect SSL/TLS certificate details, issuer, expiry date, and trust status for any domain."
          icon={ShieldCheck}
        />

        <ToolFormCard title="Domain or URL" icon={Lock}>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={host}
              onChange={(e) => setHost(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && check()}
              placeholder="example.com or https://example.com"
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <Button onClick={check} disabled={loading} className="bg-primary hover:bg-primary-hover text-primary-foreground sm:min-w-[140px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
              Check SSL
            </Button>
          </div>
        </ToolFormCard>

        {result && cert && (
          <div className="space-y-4">
            <ToolFormCard contentClassName="flex flex-wrap items-center gap-3 space-y-0">
                {result.authorized ? (
                  <Badge className="bg-primary text-primary-foreground">
                    <CheckCircle className="w-3 h-3 mr-1" /> Trusted
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <XCircle className="w-3 h-3 mr-1" /> Not trusted
                  </Badge>
                )}
                {cert.isExpired && (
                  <Badge variant="destructive">
                    <AlertTriangle className="w-3 h-3 mr-1" /> Expired
                  </Badge>
                )}
                {cert.isExpiringSoon && !cert.isExpired && (
                  <Badge variant="warning">Expires in {cert.daysRemaining} days</Badge>
                )}
                {!cert.isExpired && !cert.isExpiringSoon && typeof cert.daysRemaining === "number" && (
                  <Badge variant="outline">{cert.daysRemaining} days remaining</Badge>
                )}
                <span className="text-sm text-muted-foreground">
                  {result.host}:{result.port}
                </span>
            </ToolFormCard>

            <ToolFormCard title="Certificate details" icon={Lock}>
              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                {[
                  ["Common name (CN)", cert.subject?.CN || "—"],
                  ["Organization", cert.subject?.O || "—"],
                  ["Issuer", cert.issuer?.CN || cert.issuer?.O || "—"],
                  ["Valid from", fmt(cert.validFrom)],
                  ["Valid to", fmt(cert.validTo)],
                  ["Serial", cert.serialNumber || "—"],
                  ["Fingerprint SHA-1", cert.fingerprint || "—"],
                  ["Fingerprint SHA-256", cert.fingerprint256 || "—"],
                ].map(([label, value]) => (
                  <div key={label} className="space-y-1">
                    <dt className="text-muted-foreground font-medium">{label}</dt>
                    <dd className={cn("text-foreground break-all font-mono text-xs sm:text-sm")}>{value}</dd>
                  </div>
                ))}
              </dl>
              {cert.subjectAltName && (
                <div className="pt-2">
                  <p className="text-sm text-muted-foreground font-medium mb-1">Subject Alternative Names</p>
                  <p className="text-xs font-mono break-all text-foreground bg-muted/40 rounded-lg p-3">
                    {cert.subjectAltName}
                  </p>
                </div>
              )}
              {!result.authorized && result.authorizationError && (
                <p className="text-sm text-amber-700 dark:text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  {result.authorizationError}
                </p>
              )}
            </ToolFormCard>
          </div>
        )}
      </div>
    </ToolPageShell>
  );
}
