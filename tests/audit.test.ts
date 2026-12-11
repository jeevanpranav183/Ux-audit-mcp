import { describe, expect, it } from "vitest";
import { auditUiSnippet } from "../src/auditor.js";

describe("AST JSX/TSX edge cases", () => {
  it("accepts multi-line img tags with dynamic alt expressions", () => {
    const report = auditUiSnippet(`
      export function Avatar({ name, src }: { name: string; src: string }) {
        return (
          <img
            src={src}
            alt={name}
          />
        );
      }
    `);
    expect(report.findings.some((f) => f.ruleId === "A11Y-IMG-ALT")).toBe(false);
  });

  it("flags multi-line img tags that omit alt", () => {
    const report = auditUiSnippet(`
      export function Hero({ src }: { src: string }) {
        return (
          <img
            src={src}
            className="rounded-lg"
          />
        );
      }
    `);
    expect(report.passed).toBe(false);
    expect(report.findings.some((f) => f.ruleId === "A11Y-IMG-ALT")).toBe(true);
  });

  it("accepts icon buttons with dynamic aria-label or child expressions", () => {
    const report = auditUiSnippet(`
      export function ActionBar({ label, icon }: { label: string; icon: React.ReactNode }) {
        return (
          <>
            <button aria-label={label}><svg /></button>
            <button>{icon}</button>
          </>
        );
      }
    `);
    expect(report.findings.some((f) => f.ruleId === "A11Y-BTN-LABEL")).toBe(false);
  });

  it("accepts inputs paired via htmlFor and skips hidden inputs", () => {
    const report = auditUiSnippet(`
      export function EmailForm() {
        return (
          <form>
            <label htmlFor="work-email">Work email</label>
            <input id="work-email" type="email" />
            <input type="hidden" name="csrf" value="token" />
          </form>
        );
      }
    `);
    expect(report.findings.some((f) => f.ruleId === "A11Y-INPUT-LABEL")).toBe(false);
  });
});