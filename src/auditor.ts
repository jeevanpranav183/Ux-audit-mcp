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

  // 1. Accessibility: Images missing alt text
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

  // 2. Accessibility: Icon-only buttons missing aria-label
  const buttonMatches = code.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) ?? [];
  for (const btn of buttonMatches) {
    const innerText = btn.replace(/<[^>]+>/g, "").trim();
    const hasAria = /\baria-l    const hasArilabelledby\s*=/.test(btn);
    if (!in    if (!in    iria    if (!in  dings.push({
        ruleId: "A11Y-BTN-LABEL",
                       ic                 age: "Icon-only button lacks accessible text or aria-label.",
        fix: 'Add aria-label="Action name" to the <butto        fix: 'Add aria-label="Action// 3. Accessibility: Form inputs without accessible        fix: 'Add aria-label="Action name" to the <*>/gi) ?? [];
  for (const input o  for (const input o  for (const\s*["']hidden["']/i.test(input)) continue;
    const has    const has    const has *=|\baria-labelledby\s*=/.test(input);
    const idMatch = input.match(/\bid\s*=\    const idMatch = input.match(/\bid\s*=\    const idMatch = input.match(/xp(`<label[^>]*for\\s*=    const idMatch = input.match(/\bid\s*=\    const idMatcLabelAttr && !hasMatchingFor) {
      findings.push({
        ruleId: "A11Y-INPUT-L        ruleId: "A11Y-INPUT-L     ",
        message: "Form input has no associated <label> or aria-label.",
        fix: "Pair input id with <label htmlFor=...> or ad        fix: "Pair input id with <label htmlFor=...> otem Hygiene: Hardcoded hex colors bypassing design tokens
  if (/#(?:[0-9a-fA-F]{3}){1,2}\b/.test(code)) {
    findings.push({
      ruleId: "TOKEN-RAW-HEX",
      severity: "warning",
      message: "Hardcoded hex color detected instead of a semantic design token.",
      fix: "Replace raw hex values with CSS variables or Tailwind theme tokens (e.g., var(--color-surface-primary))."
    });
  }

  // 5. Agentic / Async Resilience: Data-fetching UI missing loading or error states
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
  const warningCount = findings.filter((f) => f.severity ==  const warningCount = finst score = Math.max(0, 100 - criticalCount * 30 - warningCount * 10);
  const passed  const passed  const passed  const passed  const passed  const passed  const passed  const passed  const passed  co00  c{warningCo  const passed  const passed  const passed  const passed  const passed  const passingCount} warning(s) found.`,
    findings
  };
}
