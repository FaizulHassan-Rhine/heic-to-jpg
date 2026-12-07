/**
 * Single source of truth for all tools and categories.
 * Used by Navbar, landing page (index), documentation (guide), and SEO.
 */

// Main menu categories (Image, Document, AI, Security)
export const MAIN_CATEGORIES = [
  {
    label: "Image Tools",
    paths: ["/convert", "/compress", "/image-to-pdf", "/extract-text", "/favicon-generator", "/image-resizer", "/sample-files", "/sample-files/[format]"],
    items: [
      { href: "/convert", label: "Image Converter", popular: true, badge: "popular", iconKey: "Image" },
      { href: "/compress", label: "Image Compressor", popular: true, badge: "popular", iconKey: "Minimize2" },
      { href: "/image-resizer", label: "Image Resizer & Cropper", badge: "new", iconKey: "Crop" },
      { href: "/image-to-pdf", label: "Image to PDF", iconKey: "FileImage" },
      { href: "/favicon-generator", label: "Favicon Generator", iconKey: "Image" },
      { href: "/extract-text", label: "Extract Text (OCR)", iconKey: "ScanLine" },
      { href: "/sample-files", label: "Sample Files", iconKey: "FileImage" },
    ],
  },
  {
    label: "Document Tools",
    paths: ["/doc-to-pdf", "/pdf-to-doc", "/pdf-to-image", "/scanner", "/merge-pdf", "/compress-pdf", "/pdf-unlock-protect", "/split-pdf", "/pdf-sign", "/invoice-generator", "/resume-match", "/grammer-checker", "/word-counter"],
    items: [
      { href: "/grammer-checker", label: "Grammer Checker", iconKey: "Type" },
      { href: "/word-counter", label: "Word Counter", iconKey: "Type" },
      { href: "/resume-match", label: "Resume Match", iconKey: "FileText", newTab: true },
      { href: "/doc-to-pdf", label: "Doc to PDF", iconKey: "FileText" },
      { href: "/pdf-to-doc", label: "PDF to DOCX/TXT", iconKey: "Type" },
      { href: "/pdf-to-image", label: "PDF to JPG/PNG", popular: true, badge: "popular", iconKey: "FileImage" },
      { href: "/merge-pdf", label: "Merge PDF", iconKey: "Merge" },
      { href: "/split-pdf", label: "Split PDF", iconKey: "Minimize2" },
      { href: "/compress-pdf", label: "Compress PDF", iconKey: "Minimize2" },
      { href: "/pdf-unlock-protect", label: "PDF Unlock/Protect", iconKey: "Lock" },
      { href: "/pdf-sign", label: "PDF Sign / eSign", badge: "new", iconKey: "FileSignature" },
      { href: "/invoice-generator", label: "Invoice Generator", badge: "new", iconKey: "Receipt" },
      { href: "/scanner", label: "Document Scanner", iconKey: "ScanLine" },
    ],
  },
  {
    label: "AI Tools",
    paths: [
      "/ai-paraphraser",
      "/ai-summarizer",
      "/ai-email-writer",
      "/ai-image-upscaler",
      "/hermes-ai",
    ],
    items: [
      { href: "/ai-paraphraser", label: "AI Paraphraser", popular: true, badge: "popular", iconKey: "Sparkles" },
      { href: "/ai-summarizer", label: "AI Summarizer", popular: true, badge: "popular", iconKey: "Sparkles" },
      { href: "/ai-email-writer", label: "AI Email Writer", iconKey: "Sparkles" },
      { href: "/ai-image-upscaler", label: "AI Image Upscaler", popular: true, badge: "popular", iconKey: "Image" },
      { href: "/hermes-ai", label: "Hermes AI Chat", iconKey: "Sparkles" },
    ],
  },
  {
    label: "Security and Privacy",
    paths: [
      "/password-generator", "/password-strength-checker", "/hash-generator", "/ip-lookup", "/whois-checker",
      "/metadata-remover", "/fake-email-generator", "/website-security-score", "/email-reputation-checker",
      "/phone-validator", "/data-breach-checker", "/api-status-checker", "/ssl-checker", "/dns-lookup",
      "/pagespeed-checker",
    ],
    items: [
      { href: "/password-generator", label: "Password Generator", popular: true, badge: "popular", iconKey: "Lock" },
      { href: "/password-strength-checker", label: "Password Strength Checker", iconKey: "Shield" },
      { href: "/hash-generator", label: "Hash Generator", iconKey: "Hash" },
      { href: "/ip-lookup", label: "IP Address Lookup", iconKey: "Globe" },
      { href: "/whois-checker", label: "Whois Checker", iconKey: "Globe" },
      { href: "/ssl-checker", label: "SSL Certificate Checker", badge: "new", iconKey: "ShieldCheck" },
      { href: "/dns-lookup", label: "DNS Lookup", badge: "new", iconKey: "Globe" },
      { href: "/pagespeed-checker", label: "PageSpeed Checker", badge: "new", iconKey: "Gauge" },
      { href: "/metadata-remover", label: "Metadata Remover", iconKey: "FileImage" },
      { href: "/fake-email-generator", label: "Fake Email Generator", iconKey: "Mail" },
      { href: "/website-security-score", label: "Website Security Score", iconKey: "Shield" },
      { href: "/email-reputation-checker", label: "Email Reputation Checker", iconKey: "Mail" },
      { href: "/phone-validator", label: "Phone Validator", iconKey: "Phone" },
      { href: "/data-breach-checker", label: "Data Breach Checker", iconKey: "Database" },
      { href: "/api-status-checker", label: "API Status Checker", iconKey: "Server" },
    ],
  },
];

// Other Tools mega menu sections
export const OTHER_TOOLS_SECTIONS = [
  {
    title: "Video Tools",
    paths: ["/video-convert", "/video-compress", "/video-trim"],
    items: [
      { href: "/video-convert", label: "Video Converter", popular: true, badge: "popular", iconKey: "Video" },
      { href: "/video-compress", label: "Video Compressor", iconKey: "Minimize2" },
      { href: "/video-trim", label: "Video Trimmer", iconKey: "ScanLine" },
    ],
  },
  {
    title: "Audio Tools",
    paths: ["/audio-convert", "/text-to-speech", "/speech-to-text", "/mp4-to-mp3"],
    items: [
      { href: "/audio-convert", label: "Audio Converter", iconKey: "Music" },
      { href: "/mp4-to-mp3", label: "MP4 to MP3", badge: "new", iconKey: "Music" },
      { href: "/text-to-speech", label: "Text to Speech", iconKey: "Type" },
      { href: "/speech-to-text", label: "Speech to Text", iconKey: "Music" },
    ],
  },
  {
    title: "Utilities",
    paths: [
      "/qr-barcode", "/url-shortener", "/file-to-zip", "/calculators", "/resume-builder",
      "/color-picker", "/json-formatter", "/base64-converter", "/case-converter",
      "/lorem-ipsum-generator", "/uuid-generator",
    ],
    items: [
      { href: "/resume-builder", label: "Resume / CV Builder", iconKey: "FileText" },
      { href: "/calculators", label: "Calculators & Converters", iconKey: "Calculator" },
      { href: "/color-picker", label: "Color Picker", iconKey: "Pipette" },
      { href: "/json-formatter", label: "JSON Formatter", iconKey: "Braces" },
      { href: "/base64-converter", label: "Base64 Encode/Decode", iconKey: "Binary" },
      { href: "/case-converter", label: "Case Converter", badge: "new", iconKey: "Type" },
      { href: "/lorem-ipsum-generator", label: "Lorem Ipsum Generator", badge: "new", iconKey: "FileText" },
      { href: "/uuid-generator", label: "UUID Generator", badge: "new", iconKey: "Fingerprint" },
      { href: "/qr-barcode", label: "QR & Barcode", iconKey: "QrCode" },
      { href: "/url-shortener", label: "URL Shortener", iconKey: "Link2" },
      { href: "/file-to-zip", label: "File to ZIP", iconKey: "Archive" },
    ],
  },
  {
    title: "Maps & Location",
    paths: ["/radius-map", "/coordinates-finder", "/address-to-latlong", "/embed-map-generator", "/distance-calculator"],
    items: [
      { href: "/radius-map", label: "Radius Map Tool", iconKey: "MapPin" },
      { href: "/coordinates-finder", label: "Coordinates Finder", iconKey: "MapPin" },
      { href: "/address-to-latlong", label: "Address → Lat Long Converter", iconKey: "MapPin" },
      { href: "/embed-map-generator", label: "Embed Map Generator", iconKey: "MapPin" },
      { href: "/distance-calculator", label: "Distance Calculator", iconKey: "MapPin" },
    ],
  },
];

// All paths for "Other Tools" (for active state detection)
export const OTHER_TOOLS_PATHS = OTHER_TOOLS_SECTIONS.flatMap((section) => section.paths);

// Combined categories for mobile menu and for landing/docs
export const TOOL_CATEGORIES = [
  ...MAIN_CATEGORIES,
  {
    label: "Other Tools",
    paths: OTHER_TOOLS_PATHS,
    items: OTHER_TOOLS_SECTIONS.flatMap((section) => section.items),
  },
];

// Flat list of all tools for SEO and sitemaps
export const ALL_TOOLS = [
  ...MAIN_CATEGORIES.flatMap((c) => c.items),
  ...OTHER_TOOLS_SECTIONS.flatMap((s) => s.items),
];

// Category names for SEO keywords and structured data
export const CATEGORY_NAMES = [
  "Image Tools",
  "Document Tools",
  "AI Tools",
  "Video Tools",
  "Audio Tools",
  "Utilities",
  "Maps & Location",
  "Security and Privacy",
];

/** Directory categories for /tools and /tools/[slug] */
export const TOOL_DIRECTORY_CATEGORIES = [
  {
    slug: "image-tools",
    label: "Image Tools",
    description: "Convert, compress, resize, and extract text from images — free and private in your browser.",
    iconKey: "Image",
    items: MAIN_CATEGORIES[0].items,
  },
  {
    slug: "document-tools",
    label: "Document Tools",
    description: "PDF convert, merge, split, compress, sign, and document utilities online.",
    iconKey: "FileText",
    items: MAIN_CATEGORIES[1].items,
  },
  {
    slug: "ai-tools",
    label: "AI Tools",
    description: "Free AI paraphraser, summarizer, email writer, and image upscaler.",
    iconKey: "Sparkles",
    items: MAIN_CATEGORIES[2].items,
  },
  {
    slug: "security-and-privacy",
    label: "Security and Privacy",
    description: "Password tools, SSL/DNS checks, metadata remover, and privacy utilities.",
    iconKey: "Shield",
    items: MAIN_CATEGORIES[3].items,
  },
  {
    slug: "video-tools",
    label: "Video Tools",
    description: "Convert, compress, and trim videos online without installing software.",
    iconKey: "Video",
    items: OTHER_TOOLS_SECTIONS[0].items,
  },
  {
    slug: "audio-tools",
    label: "Audio Tools",
    description: "Audio conversion, MP4 to MP3, text-to-speech, and speech-to-text tools.",
    iconKey: "Music",
    items: OTHER_TOOLS_SECTIONS[1].items,
  },
  {
    slug: "utilities",
    label: "Utilities",
    description: "QR codes, JSON formatter, case converter, UUID, calculators, and more.",
    iconKey: "Calculator",
    items: OTHER_TOOLS_SECTIONS[2].items,
  },
  {
    slug: "maps-location",
    label: "Maps & Location",
    description: "Radius maps, coordinates finder, distance calculator, and embed map tools.",
    iconKey: "MapPin",
    items: OTHER_TOOLS_SECTIONS[3].items,
  },
];

export function getToolDirectoryCategory(slug) {
  return TOOL_DIRECTORY_CATEGORIES.find((c) => c.slug === slug) || null;
}

export function getToolDirectorySlugs() {
  return TOOL_DIRECTORY_CATEGORIES.map((c) => c.slug);
}

/** Resolve Home → Category → Tool crumbs for a tool path. */
export function getToolBreadcrumbs(pathname, currentTitle) {
  const path = (pathname || "").split("?")[0].replace(/\/$/, "") || "/";
  const crumbs = [{ name: "Home", href: "/" }];

  const category = TOOL_DIRECTORY_CATEGORIES.find((c) =>
    c.items.some((item) => item.href === path)
  );

  if (category) {
    crumbs.push({ name: category.label, href: `/tools/${category.slug}` });
    const tool = category.items.find((item) => item.href === path);
    crumbs.push({
      name: currentTitle || tool?.label || path,
      href: path,
    });
    return crumbs;
  }

  crumbs.push({ name: currentTitle || path, href: path });
  return crumbs;
}
