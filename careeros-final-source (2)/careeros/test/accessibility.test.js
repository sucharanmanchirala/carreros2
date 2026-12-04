import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const luminance = hex => {
  const n = hex.replace("#", "");
  const expanded = n.length === 3 ? [...n].map(c => c + c).join("") : n;
  const rgb = [0, 2, 4].map(i => parseInt(expanded.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
};
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

describe("accessibility source contracts (not a WCAG certification)", () => {
  test("small-text tokens meet 4.5:1 on the app panels and black", () => {
    const token = key => css.match(new RegExp(`--${key}:(#[a-fA-F0-9]+)`))[1];
    for (const text of ["dim", "muted", "text", "accent", "warn", "bad"]) {
      for (const background of ["bg", "panel", "panel-2", "raise"]) expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(4.5);
    }
    expect(css).toContain(".nav a .num{font-family:var(--mono);font-size:8.5px;color:var(--dim)");
  });
  test("closed overlays are inert and agent input and conversation have programmatic names", () => {
    expect(html).toMatch(/id="agentDrawer" inert aria-hidden="true"/);
    expect(html).toMatch(/id="modal" inert aria-hidden="true"/);
    expect(html).toMatch(/id="agentInput"[^>]+aria-label=/);
    expect(html).toMatch(/id="agentBody"[^>]+role="log"[^>]+aria-live="polite"/);
    expect(app).toContain('aria-label="Close career profile"');
  });
  test("CSS and number/scroll JavaScript respect reduced motion", () => {
    expect(css).toContain("@media (prefers-reduced-motion:reduce)");
    expect(app).toContain("from === to || reducedMotion(window)");
    expect(app).toContain('animate && !reducedMotion(window) ? "smooth" : "auto"');
  });
});
