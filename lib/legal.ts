/**
 * Facts that appear in /privacy and /terms.
 *
 * ⚠️ These are PLACEHOLDERS. A privacy policy has to name a real, identifiable
 * data controller — Article 13(1)(a) GDPR — and terms of use have to name a
 * real governing law. Fill every field below in before making the app public,
 * and have both pages reviewed by someone qualified.
 */

export const LAST_UPDATED = "26 July 2026";

export const CONTROLLER = {
  /** TODO: your legal name, or your company's registered name. */
  name: "[YOUR NAME OR COMPANY]",
  /** TODO: a postal address. Required for a company; optional for a sole trader. */
  address: "[REGISTERED ADDRESS]",
  /** TODO: a mailbox you actually monitor — GDPR requires a one-month response. */
  email: "privacy@example.com",
  /** TODO: whoever runs the servers, e.g. "Vercel Inc." */
  hostingProvider: "[HOSTING PROVIDER]",
  /** Neon region for the production database. */
  dataRegion: "the European Union (AWS eu-central-1, Frankfurt)",
  /** TODO: confirm against your provider's actual backup policy. */
  backupRetention: "30 days",
  minimumAge: "16",
} as const;

export const SUPERVISORY_AUTHORITY = {
  country: "Portugal",
  name: "the Comissão Nacional de Proteção de Dados (CNPD)",
  url: "https://www.cnpd.pt/",
} as const;

/** TODO: the jurisdiction whose law governs the terms — normally where you are. */
export const GOVERNING_LAW = "Portugal";
