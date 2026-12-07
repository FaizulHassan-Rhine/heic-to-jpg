import { MAX_INPUT_CHARS as DEFAULT_MAX } from "./constants";

/**
 * OpenRouter chat client (OpenAI-compatible, server-only).
 * Kept as groqClient.js so existing API imports (`groqChat`) keep working.
 */

export { MAX_INPUT_CHARS } from "./constants";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export const DEFAULT_MODEL =
  process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

export function getOpenRouterApiKey() {
  return process.env.OPENROUTER_API_KEY || "";
}

/** @deprecated Use getOpenRouterApiKey — kept for older imports */
export function getGroqApiKey() {
  return getOpenRouterApiKey();
}

/** @deprecated */
export function getGeminiApiKey() {
  return getOpenRouterApiKey();
}

/**
 * @param {{ system: string, user: string, temperature?: number, maxTokens?: number }} opts
 * @returns {Promise<string>}
 */
export async function groqChat({ system, user, temperature = 0.4, maxTokens = 2048 }) {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    const err = new Error("AI is not configured. Set OPENROUTER_API_KEY on the server.");
    err.code = "NO_API_KEY";
    err.status = 503;
    throw err;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://convertmastery.com";

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": siteUrl,
      "X-Title": "ConvertMastery",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      data?.error?.message ||
      data?.message ||
      `OpenRouter request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status >= 500 ? 502 : res.status;
    err.code = "OPENROUTER_ERROR";
    throw err;
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    const err = new Error("Empty response from AI. Try again.");
    err.status = 502;
    err.code = "EMPTY_RESPONSE";
    throw err;
  }

  return text;
}

export function validateTextInput(text, { max = DEFAULT_MAX, label = "Text" } = {}) {
  if (typeof text !== "string" || !text.trim()) {
    const err = new Error(`${label} is required.`);
    err.status = 400;
    err.code = "VALIDATION";
    throw err;
  }
  if (text.length > max) {
    const err = new Error(`${label} is too long (max ${max.toLocaleString()} characters).`);
    err.status = 400;
    err.code = "VALIDATION";
    throw err;
  }
  return text.trim();
}
