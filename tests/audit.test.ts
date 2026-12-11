import { describe, expect, it } from "vitest";
import { auditUiSnippet } from "../src/auditor.js";

describe("UX & Accessibility Audit Evals", () => {
  it("passes clean accessible token-based markup", () => {
    const clean = `
      <label htmlFor="email">Work Email</label>
      <input id="email" type="email" className="bg-[var(--surface-input)]" />
      <button aria-label="Submit form"><svg /></button>
    `;
    const report = auditUiSnippet(clean);
    expect(report.passed).toBe(true);
    expect(report.score).toBe(100);
  });

  it("blocks critical accessibility regressions (missing alt, unlabeled button, unlabeled input)", () => {
    const broken = `
      <img src="/hero.png" />
      <input type="text" placeholder="Search" />
      <button><svg /></button>
    `;
    const report = auditUiSnippet(broken);
    expect(report.passed).toBe(false);
    expect(report.findings.map((f) => f.ruleId)).toEqual([
      "A11Y-IMG-ALT",
      "A11Y-BTN-LABEL",
      "A11Y-INPUT-LABEL"
    ]);
  });

  it("flags raw hex colors and missing async states as warnings", () => {
    const asyncCard = `
      async function load() { return fetch("/api/items"); }
      export function Card() { return <div style={{ color: "#ff0055" }}>Ready</div>; }
    `;
    const report = auditUiSnippet(asyncCard);
    expect(report.passed).toBe(true);
    expect(report.findings.map((f) => f.ruleId)).toEqual([
      "TOKEN-RAW-HEX",
      "UX-ASYNC-STATES"
    ]);
  });
});