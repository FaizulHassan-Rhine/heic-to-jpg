import tls from "tls";
import { URL } from "url";

function normalizeHost(input) {
  let raw = String(input || "").trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    const u = new URL(raw);
    return { host: u.hostname, port: u.port ? Number(u.port) : 443 };
  } catch {
    return null;
  }
}

function getCertificate(host, port = 443, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        rejectUnauthorized: false,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate(true);
          const authorized = socket.authorized;
          const authError = socket.authorizationError || null;
          socket.end();
          if (!cert || !Object.keys(cert).length) {
            reject(new Error("No certificate received from host"));
            return;
          }
          resolve({ cert, authorized, authError });
        } catch (err) {
          socket.destroy();
          reject(err);
        }
      }
    );

    socket.setTimeout(timeoutMs, () => {
      socket.destroy();
      reject(new Error("Connection timed out"));
    });

    socket.on("error", (err) => {
      reject(err);
    });
  });
}

function mapCert(cert) {
  const validFrom = cert.valid_from ? new Date(cert.valid_from) : null;
  const validTo = cert.valid_to ? new Date(cert.valid_to) : null;
  const now = new Date();
  const daysRemaining =
    validTo && !Number.isNaN(validTo.getTime())
      ? Math.ceil((validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : null;

  return {
    subject: cert.subject || {},
    issuer: cert.issuer || {},
    subjectAltName: cert.subjectaltname || "",
    serialNumber: cert.serialNumber || "",
    fingerprint: cert.fingerprint || "",
    fingerprint256: cert.fingerprint256 || "",
    validFrom: validFrom ? validFrom.toISOString() : null,
    validTo: validTo ? validTo.toISOString() : null,
    daysRemaining,
    isExpired: typeof daysRemaining === "number" ? daysRemaining < 0 : null,
    isExpiringSoon: typeof daysRemaining === "number" ? daysRemaining >= 0 && daysRemaining <= 30 : null,
  };
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = normalizeHost(req.query.host || req.query.url || req.query.domain);
  if (!parsed) {
    return res.status(400).json({ error: "Valid host or URL is required" });
  }

  try {
    const { cert, authorized, authError } = await getCertificate(parsed.host, parsed.port);
    const mapped = mapCert(cert);

    return res.status(200).json({
      success: true,
      host: parsed.host,
      port: parsed.port,
      authorized,
      authorizationError: authorized ? null : String(authError || "Certificate not trusted"),
      certificate: mapped,
      chainDepth: cert.issuerCertificate && cert.issuerCertificate !== cert ? 2 : 1,
    });
  } catch (error) {
    console.error("SSL checker error:", error.message);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch SSL certificate",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
}
