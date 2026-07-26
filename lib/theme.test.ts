import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards the accessibility fix in app/globals.css.
 *
 * `--ink-faint` once measured 2.24:1 against the cream ground and carried most
 * of the app's secondary text; the "eating out" badge was worse at 2.26:1.
 * Both were found by measuring rather than looking, so this asserts the ratios
 * directly — a future palette tweak that regresses them fails here instead of
 * shipping.
 */
const css = readFileSync(
  join(fileURLToPath(new URL(".", import.meta.url)), "..", "app", "globals.css"),
  "utf8",
);

function relativeLuminance(hex: string): number {
  const h = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)];
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Reads the tokens from one CSS block. Deliberately crude: it only has to
 * understand the shape of our own stylesheet.
 */
function tokensIn(selector: string): Record<string, string> {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`Selector not found in globals.css: ${selector}`);

  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const block = css.slice(open + 1, close);

  const tokens: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[name] = value;
  }
  return tokens;
}

const light = tokensIn(":root {");
const dark = tokensIn(':root[data-theme="dark"]');

const AA_NORMAL = 4.5;

describe("colour tokens are parsed", () => {
  test("both themes define the tokens under test", () => {
    for (const theme of [light, dark]) {
      for (const token of [
        "ground",
        "ink",
        "ink-muted",
        "ink-faint",
        "accent-soft",
        "accent-ink",
      ]) {
        expect(theme[token]).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    }
  });
});

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme meets WCAG AA", (_name, theme) => {
  test("body text on the ground", () => {
    expect(contrast(theme.ink, theme.ground)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  test("muted text on the ground", () => {
    expect(contrast(theme["ink-muted"], theme.ground)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  test("faint text on the ground — the token that regressed before", () => {
    expect(contrast(theme["ink-faint"], theme.ground)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  test("the eating-out badge: accent-ink on accent-soft", () => {
    expect(contrast(theme["accent-ink"], theme["accent-soft"])).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  test("hierarchy is preserved — muted is stronger than faint", () => {
    expect(contrast(theme["ink-muted"], theme.ground)).toBeGreaterThan(
      contrast(theme["ink-faint"], theme.ground),
    );
  });
});

describe("accent is a fill colour, not a text colour", () => {
  test("--accent on --accent-soft would fail, which is why --accent-ink exists", () => {
    // Documents the reason for the extra token: if this ever passes, --accent
    // became safe for text and accent-ink could be reconsidered.
    expect(contrast(light.accent, light["accent-soft"])).toBeLessThan(AA_NORMAL);
  });
});
