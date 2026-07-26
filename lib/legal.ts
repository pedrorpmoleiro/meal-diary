/**
 * Facts that appear in /privacy and /terms.
 *
 * A privacy policy has to name a real, identifiable
 * data controller — Article 13(1)(a) GDPR — and terms of use have to name a
 * real governing law.
 */

export const LAST_UPDATED = "26 July 2026";

export const CONTROLLER = {
  name: "Pedro Moleiro",
  /** Optional — omitted from the policy entirely when empty. Required if you
      are trading as a registered company. */
  address: "",
  email: "ceiasupport@gmail.com",
  /** Application host only — Neon is listed separately as the data processor,
      so naming it here too would print it twice in the policy. */
  hostingProvider: "Vercel Inc.",
  /** Neon region for the production database. */
  dataRegion: "the European Union (AWS eu-central-1, Frankfurt)",
  backupRetention: "6 hours",
  minimumAge: "16",
} as const;

export const SUPERVISORY_AUTHORITY = {
  country: "Portugal",
  name: "the Comissão Nacional de Proteção de Dados (CNPD)",
  url: "https://www.cnpd.pt/",
} as const;

export const GOVERNING_LAW = "Portugal";
