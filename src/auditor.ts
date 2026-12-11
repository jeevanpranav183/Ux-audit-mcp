export interface AuditFinding {
  ruleId: string;
  severity: "critical" | "warning";
  message: string;
  fix: string;
}

export interface AuditReport {
  passed: boolean;
  score: number;
  summary: string;
  findings: AuditFinding[];
}

export function auditUiSnippet(code: string, checkAsyncStates = true): AuditReport {
  const findings: AuditFinding[] = [];

  const imgTags = code.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    if (!/\balt\s*=/.test(tag)) {
      findings.push({
        ruleId: "A11Y-IMG-ALT",
        severity: "critical",
        message: "Image tag is missing an alt attribute for screen readers.",
        fix: 'Add alt="concise description" or alt="" if purely decorative.'
      });
    }
  }

  const buttonMatches = code.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) ?? [];
  for (const btn of buttonMatches) {
    const innerText = btn.replace(/<[^>]+>/g, "").trim();
    const hasAria = /\baria-label\s*=|\baria-labelledby\s*=/.test(btn);
    if (!innerText && !hasAria) {
      findings.push({
        ruleId: "A11Y-BTN-LABEL",
        severity: "critical",
        message: "Icon-only button lacks accessible text or aria-label.",
        fix: 'Add aria-label="Action name" to the <button> element.'
      });
    }
  }

  const inputTags = code.match(/<input\b[^>]*>/gi) ?? [];
  for (const input of inputTags) {
    if (/type\s*=\s*["']hidden["']/i.test(input)) continue;
    const hasLabelAttr = /\baria-label\s*=|\baria-labelledby\s*=/.test(input);
    const idMatch = input.match(/\bid\s*=\s*["']([^"']+)["']/i);
    const hasMatchingFor =
      idMatch && new RegExp(`<label[^>]*for\\s*=\\s*["']${idMatch[1]}["']`, "i").test(code);

    if (!hasLabelAttr && !hasMatchingFor) {
      findings.push({
        ruleId: "A11Y-INPUT-LABEL",
        severity: "critical",
        message: "Form input has no associated <label> or aria-label.",
        fix: "Pair input id with <label htmlFor=...> or add aria-label."
      });
    }
  }

  if (/#(?:[0-9a-fA-F]{3}){1,2}\b/.test(code)) {
    findings.push({
      ruleId: "TOKEN-RAW-HEX",
      severity: "warning",
      message: "Hardcoded hex color detected instead of a semantic design token.",
      fix: "Replace raw hex values with CSS variables or Tailwind theme tokens."
    });
  }

  if (checkAsyncStates && /\b(fetch|useQuery|useSWR|axios)\b/.test(code)) {
    const hasLoading = /\b(isLoading|loading|Skeleton|Spinner)\b/i.test(code);
    const hasError = /\b(isError|error|ErrorBoundary|Alert)\b/i.test(code);
    if (!hasLoading || !hasError) {
      findings.push({
        ruleId: "UX-ASYNC-STATES",
        severity: "warning",
        message: "Async data component is missing explicit loading or error feedback states.",
        fix: "Render a loading skeleton/indicator and a recoverable error fallback UI."
      });
    }
  }

  const criticalCount = findings.filter((f) => f.severity === "critical").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const score = Math.max(0, 100 - criticalCount * 30 - warningCount * 10);
  const passed = criticalCount === 0;

  return {
    passed,
    score,
    summary: passed
      ? `Passed with score ${score}/100 (${warningCount} warning(s)).`
      : `Blocked: ${criticalCount} critical issue(s) and ${warningCount} warning(s) found.`,
    findings
  };
}