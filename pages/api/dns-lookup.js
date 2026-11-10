const RECORD_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA"];

function normalizeDomain(input) {
  let d = String(input || "").trim().toLowerCase();
  if (!d) return null;
  d = d.replace(/^https?:\/\//, "").split("/")[0].split(":")[0];
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(d) && d !== "localhost") return null;
  return d;
}

async function queryDoH(name, type) {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/dns-json" },
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`DNS HTTP ${response.status}`);
    const data = await response.json();
    const answers = Array.isArray(data.Answer) ? data.Answer : [];
    return answers.map((a) => ({
      name: a.name,
      type: type,
      ttl: a.TTL,
      data: a.data,
    }));
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const domain = normalizeDomain(req.query.domain || req.query.host);
  if (!domain) {
    return res.status(400).json({ error: "Valid domain name is required" });
  }

  const requested = String(req.query.type || "ALL").toUpperCase();
  const types =
    requested === "ALL"
      ? RECORD_TYPES
      : RECORD_TYPES.includes(requested)
        ? [requested]
        : null;

  if (!types) {
    return res.status(400).json({
      error: `Unsupported type. Use: ${RECORD_TYPES.join(", ")} or ALL`,
    });
  }

  try {
    const results = {};
    await Promise.all(
      types.map(async (type) => {
        try {
          results[type] = await queryDoH(domain, type);
        } catch (err) {
          results[type] = { error: err.message || "Lookup failed" };
        }
      })
    );

    return res.status(200).json({
      success: true,
      domain,
      records: results,
      provider: "Cloudflare DNS-over-HTTPS",
    });
  } catch (error) {
    console.error("DNS lookup error:", error.message);
    return res.status(500).json({
      success: false,
      error: error.message || "DNS lookup failed",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
}
