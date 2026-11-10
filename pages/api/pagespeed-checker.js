function normalizeUrl(input) {
  let raw = String(input || "").trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    const u = new URL(raw);
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function score100(score) {
  return score == null ? null : Math.round(score * 100);
}

function pickMetric(audits, id) {
  const a = audits?.[id];
  if (!a) return null;
  return {
    id,
    title: a.title,
    displayValue: a.displayValue || null,
    score: a.score,
    numericValue: a.numericValue ?? null,
  };
}

function pickAuditList(audits, ids) {
  return ids
    .map((id) => audits?.[id])
    .filter(Boolean)
    .map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description || "",
      displayValue: a.displayValue || null,
      score: a.score,
      scoreDisplayMode: a.scoreDisplayMode,
      details: a.details?.type || null,
    }));
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const url = normalizeUrl(req.query.url);
  if (!url) {
    return res.status(400).json({ error: "Valid website URL is required" });
  }

  const strategy = req.query.strategy === "desktop" ? "desktop" : "mobile";
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY || process.env.GOOGLE_API_KEY || "";

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  ["PERFORMANCE", "ACCESSIBILITY", "BEST_PRACTICES", "SEO"].forEach((c) => {
    endpoint.searchParams.append("category", c);
  });
  if (apiKey) endpoint.searchParams.set("key", apiKey);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    const response = await fetch(endpoint.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      let msg = data?.error?.message || `PageSpeed API returned ${response.status}`;
      if (response.status === 429 || /quota|rate limit/i.test(msg)) {
        msg = apiKey
          ? "Google PageSpeed quota exceeded for this API key. Try again later."
          : "Google PageSpeed free quota exceeded. Add GOOGLE_PAGESPEED_API_KEY to .env.local for your own quota, then retry.";
      }
      return res.status(response.status === 429 ? 429 : 502).json({
        success: false,
        error: msg,
      });
    }

    const lr = data.lighthouseResult || {};
    const audits = lr.audits || {};
    const categories = lr.categories || {};
    const configSettings = lr.configSettings || {};

    const scores = {
      performance: score100(categories.performance?.score),
      accessibility: score100(categories.accessibility?.score),
      bestPractices: score100(categories["best-practices"]?.score),
      seo: score100(categories.seo?.score),
    };

    const metrics = [
      pickMetric(audits, "first-contentful-paint"),
      pickMetric(audits, "largest-contentful-paint"),
      pickMetric(audits, "total-blocking-time"),
      pickMetric(audits, "cumulative-layout-shift"),
      pickMetric(audits, "speed-index"),
      pickMetric(audits, "interactive"),
    ].filter(Boolean);

    const opportunityIds = Object.keys(audits).filter((id) => {
      const a = audits[id];
      return (
        a &&
        a.details?.type === "opportunity" &&
        a.score != null &&
        a.score < 1
      );
    });

    const diagnosticIds = Object.keys(audits).filter((id) => {
      const a = audits[id];
      return (
        a &&
        a.scoreDisplayMode === "numeric" &&
        a.details?.type !== "opportunity" &&
        a.score != null &&
        a.score < 1 &&
        !metrics.some((m) => m.id === id)
      );
    });

    const passedIds = Object.keys(audits).filter((id) => {
      const a = audits[id];
      return a && a.score === 1 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "notApplicable";
    });

    const screenshot =
      audits["final-screenshot"]?.details?.data ||
      audits["full-page-screenshot"]?.details?.screenshot?.data ||
      null;

    const filmstrip = Array.isArray(audits["screenshot-thumbnails"]?.details?.items)
      ? audits["screenshot-thumbnails"].details.items
          .map((item) => ({
            timing: item.timing,
            data: item.data,
          }))
          .filter((i) => i.data)
      : [];

    return res.status(200).json({
      success: true,
      url: data.id || url,
      strategy,
      scores,
      performanceScore: scores.performance,
      metrics,
      opportunities: pickAuditList(audits, opportunityIds).slice(0, 20),
      diagnostics: pickAuditList(audits, diagnosticIds).slice(0, 20),
      passed: pickAuditList(audits, passedIds).slice(0, 40),
      screenshot,
      filmstrip,
      fetchTime: lr.fetchTime || null,
      lighthouseVersion: lr.lighthouseVersion || null,
      formFactor: configSettings.formFactor || strategy,
      userAgent: lr.environment?.networkUserAgent || lr.userAgent || null,
      finalUrl: lr.finalUrl || data.id || url,
    });
  } catch (error) {
    console.error("PageSpeed checker error:", error.message);
    return res.status(500).json({
      success: false,
      error:
        error.name === "AbortError"
          ? "PageSpeed analysis timed out"
          : error.message || "PageSpeed check failed",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
}
