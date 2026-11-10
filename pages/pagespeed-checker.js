"use client";

import { useMemo, useState } from "react";
import {
  Gauge,
  Loader2,
  Search,
  Smartphone,
  Monitor,
  ChevronDown,
  AlertTriangle,
  Circle,
  Square,
} from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import { Button } from "../components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

/** Official Lighthouse palette */
const LH = {
  green: "#0cce6b",
  orange: "#ffa400",
  red: "#ff4e42",
  gray: "#9e9e9e",
  label: "#5f6368",
  text: "#202124",
  card: "#ffffff",
  bg: "#f5f5f5",
  border: "#e0e0e0",
};

function scoreTier(score) {
  if (score == null) return "gray";
  if (score >= 90) return "green";
  if (score >= 50) return "orange";
  return "red";
}

function tierColor(tier) {
  return LH[tier] || LH.gray;
}

function ScoreGauge({ score, size = 72, stroke = 6, label }) {
  const tier = scoreTier(score);
  const color = tierColor(tier);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = score == null ? 0 : Math.max(0, Math.min(100, score)) / 100;
  const dash = c * pct;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#e8e8e8"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c - dash}`}
          />
        </svg>
        <div
          className="absolute inset-0 flex items-center justify-center font-bold"
          style={{ color, fontSize: size > 100 ? 36 : 20 }}
        >
          {score ?? "—"}
        </div>
      </div>
      {label && (
        <span className="text-xs font-medium text-center" style={{ color: LH.label }}>
          {label}
        </span>
      )}
    </div>
  );
}

function MetricIcon({ score }) {
  const tier = scoreTier(score == null ? null : Math.round(score * 100));
  const color = tierColor(tier);
  if (tier === "green") return <Circle className="w-3 h-3 fill-current" style={{ color }} />;
  if (tier === "orange") return <Square className="w-3 h-3 fill-current" style={{ color }} />;
  return <AlertTriangle className="w-3.5 h-3.5" style={{ color }} />;
}

function AuditRow({ item, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const scorePct = item.score == null ? null : Math.round(item.score * 100);
  const tier = scoreTier(scorePct);
  const color = tierColor(tier === "gray" && item.score == null ? "orange" : tier);

  return (
    <div className="border-b last:border-b-0" style={{ borderColor: LH.border }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-black/[0.02] transition-colors"
      >
        <span className="mt-1 shrink-0">
          <MetricIcon score={item.score} />
        </span>
        <span className="flex-1 min-w-0 text-sm" style={{ color: LH.text }}>
          {item.title}
          {item.displayValue && (
            <span className="font-medium" style={{ color }}>
              {" "}
              — {item.displayValue}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn("w-4 h-4 shrink-0 mt-0.5 transition-transform", open && "rotate-180")}
          style={{ color: LH.label }}
        />
      </button>
      {open && item.description && (
        <div
          className="px-4 pb-4 pl-10 text-sm leading-relaxed"
          style={{ color: LH.label }}
          dangerouslySetInnerHTML={{
            __html: item.description.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="underline" style="color:#1a73e8">$1</a>'),
          }}
        />
      )}
    </div>
  );
}

function AuditSection({ title, items, emptyLabel }) {
  if (!items?.length) {
    return (
      <div className="rounded-lg border bg-white overflow-hidden" style={{ borderColor: LH.border }}>
        <div className="px-4 py-3 text-xs font-semibold tracking-wider uppercase" style={{ color: LH.label }}>
          {title}
        </div>
        <p className="px-4 pb-4 text-sm" style={{ color: LH.label }}>
          {emptyLabel}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white overflow-hidden" style={{ borderColor: LH.border }}>
      <div className="px-4 py-3 text-xs font-semibold tracking-wider uppercase border-b" style={{ color: LH.label, borderColor: LH.border }}>
        {title}
      </div>
      {items.map((item) => (
        <AuditRow key={item.id} item={item} />
      ))}
    </div>
  );
}

export default function PageSpeedCheckerPage() {
  const [url, setUrl] = useState("");
  const [strategy, setStrategy] = useState("mobile");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async (nextStrategy = strategy) => {
    if (!url.trim()) {
      toast.error("Enter a website URL");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        `/api/pagespeed-checker?url=${encodeURIComponent(url.trim())}&strategy=${nextStrategy}`
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "PageSpeed check failed");
      setResult(data);
      toast.success("Analysis complete");
    } catch (err) {
      toast.error(err.message || "PageSpeed check failed");
    } finally {
      setLoading(false);
    }
  };

  const categoryScores = useMemo(() => {
    if (!result?.scores) return [];
    return [
      { key: "performance", label: "Performance", score: result.scores.performance },
      { key: "accessibility", label: "Accessibility", score: result.scores.accessibility },
      { key: "bestPractices", label: "Best Practices", score: result.scores.bestPractices },
      { key: "seo", label: "SEO", score: result.scores.seo },
    ];
  }, [result]);

  const capturedLabel = result?.fetchTime
    ? new Date(result.fetchTime).toLocaleString()
    : null;

  return (
    <ToolPageShell containerClassName="max-w-5xl">
      <div className="space-y-6">
        <ToolPageHeader
          title="Website PageSpeed Checker"
          description="Lighthouse-style performance report with scores, Core Web Vitals metrics, opportunities, and diagnostics."
          badge="SEO • Core Web Vitals"
        />

        {/* URL input */}
        <div
          className="rounded-xl border bg-white p-4 sm:p-5 shadow-sm"
          style={{ borderColor: LH.border }}
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !loading && run()}
                placeholder="Enter a web page URL"
                className="w-full pl-10 pr-4 py-3 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]/30"
                style={{ borderColor: LH.border, color: LH.text }}
              />
            </div>
            <Button
              onClick={() => run()}
              disabled={loading}
              className="bg-[#1a73e8] hover:bg-[#1557b0] text-white sm:min-w-[140px]"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
              {loading ? "Analyzing…" : "Analyze"}
            </Button>
          </div>
        </div>

        {/* Strategy tabs */}
        <div className="flex justify-center gap-8 border-b" style={{ borderColor: LH.border }}>
          {[
            { id: "mobile", label: "Mobile", Icon: Smartphone },
            { id: "desktop", label: "Desktop", Icon: Monitor },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setStrategy(id);
                if (result || url.trim()) run(id);
              }}
              disabled={loading}
              className={cn(
                "flex items-center gap-2 pb-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                strategy === id
                  ? "border-[#1a73e8] text-[#1a73e8]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {loading && (
          <div
            className="rounded-xl border bg-white p-10 flex flex-col items-center gap-3"
            style={{ borderColor: LH.border }}
          >
            <Loader2 className="w-8 h-8 animate-spin text-[#1a73e8]" />
            <p className="text-sm" style={{ color: LH.label }}>
              Running Lighthouse analysis…
            </p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-5" style={{ color: LH.text }}>
            {/* Category score row */}
            <div
              className="rounded-xl border bg-white px-4 py-6 shadow-sm"
              style={{ borderColor: LH.border, background: LH.bg }}
            >
              <div className="flex flex-wrap justify-center gap-8 sm:gap-12">
                {categoryScores.map((c) => (
                  <ScoreGauge key={c.key} score={c.score} size={80} stroke={7} label={c.label} />
                ))}
              </div>
            </div>

            {/* Diagnose performance */}
            <div className="flex items-center gap-2 px-1">
              <Gauge className="w-4 h-4 text-[#1a73e8]" />
              <h2 className="text-base font-medium" style={{ color: LH.text }}>
                Diagnose performance issues
              </h2>
            </div>

            {/* Main performance card */}
            <div
              className="rounded-xl border bg-white overflow-hidden shadow-sm"
              style={{ borderColor: LH.border }}
            >
              <div className="grid md:grid-cols-[220px_1fr] gap-6 p-6 items-start">
                <div className="flex flex-col items-center gap-4">
                  <ScoreGauge score={result.scores?.performance} size={140} stroke={10} />
                  <p className="text-sm font-medium">Performance</p>
                  <div className="flex flex-col gap-1.5 text-[11px]" style={{ color: LH.label }}>
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3 h-3" style={{ color: LH.red }} /> 0–49
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Square className="w-3 h-3 fill-current" style={{ color: LH.orange }} /> 50–89
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Circle className="w-3 h-3 fill-current" style={{ color: LH.green }} /> 90–100
                    </span>
                  </div>
                </div>

                <div className="min-w-0">
                  {result.screenshot ? (
                    <div
                      className="rounded-lg border overflow-hidden bg-[#fafafa] max-h-[320px] flex items-start justify-center"
                      style={{ borderColor: LH.border }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={result.screenshot}
                        alt="Page screenshot"
                        className="max-w-full max-h-[320px] object-contain object-top"
                      />
                    </div>
                  ) : (
                    <div
                      className="rounded-lg border h-[220px] flex items-center justify-center text-sm"
                      style={{ borderColor: LH.border, color: LH.label, background: LH.bg }}
                    >
                      Screenshot unavailable
                    </div>
                  )}
                  <p className="mt-3 text-xs break-all" style={{ color: LH.label }}>
                    {result.finalUrl}
                  </p>
                </div>
              </div>

              {/* Metrics */}
              <div className="px-6 pb-2">
                <h3
                  className="text-xs font-semibold tracking-wider uppercase mb-3"
                  style={{ color: LH.label }}
                >
                  Metrics
                </h3>
                <div className="grid sm:grid-cols-2 gap-x-8">
                  {(result.metrics || []).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-3 py-3 border-b"
                      style={{ borderColor: LH.border }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MetricIcon score={m.score} />
                        <span className="text-sm truncate" style={{ color: LH.label }}>
                          {m.title}
                        </span>
                      </div>
                      <span
                        className="text-sm font-semibold shrink-0"
                        style={{ color: tierColor(scoreTier(m.score == null ? null : Math.round(m.score * 100))) }}
                      >
                        {m.displayValue || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Meta footer */}
              <div
                className="mt-4 px-6 py-3 flex flex-wrap gap-x-6 gap-y-2 text-[11px]"
                style={{ background: LH.bg, color: LH.label }}
              >
                {capturedLabel && <span>Captured at {capturedLabel}</span>}
                <span>
                  Emulated {result.formFactor === "desktop" || result.strategy === "desktop" ? "Desktop" : "Mobile"}
                </span>
                {result.lighthouseVersion && <span>Lighthouse {result.lighthouseVersion}</span>}
                <span>Single-page session</span>
              </div>

              {/* Filmstrip */}
              {result.filmstrip?.length > 0 && (
                <div className="px-6 py-4 overflow-x-auto">
                  <div className="flex gap-2 min-w-max">
                    {result.filmstrip.map((frame, i) => (
                      <div key={i} className="w-24 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={frame.data}
                          alt={`Frame ${frame.timing}ms`}
                          className="w-full h-16 object-cover object-top rounded border"
                          style={{ borderColor: LH.border }}
                        />
                        <p className="text-[10px] text-center mt-1" style={{ color: LH.label }}>
                          {Math.round((frame.timing || 0) / 100) / 10}s
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <AuditSection
              title="Insights"
              items={result.opportunities}
              emptyLabel="No major opportunities found."
            />
            <AuditSection
              title="Diagnostics"
              items={result.diagnostics}
              emptyLabel="No diagnostics to show."
            />
            <AuditSection
              title="Passed audits"
              items={result.passed}
              emptyLabel="No passed audits returned."
            />
          </div>
        )}
      </div>
    </ToolPageShell>
  );
}
