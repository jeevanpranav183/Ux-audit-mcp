import ts from "typescript";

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

function getAttributeName(attr: ts.JsxAttributeLike): string | null {
  if (ts.isJsxAttribute(attr)) {
    return ts.isIdentifier(attr.name) ? attr.name.text : null;
  }
  return null;
}

function getStaticStringValue(initializer: ts.JsxAttribute["initializer"]): string | null {
  if (!initializer) return null;
  if (ts.isStringLiteral(initializer)) {
    return initializer.text;
  }
  if (ts.isJsxExpression(initializer) && initializer.expression) {
    if (ts.isStringLiteral(initializer.expression) || ts.isNoSubstitutionTemplateLiteral(initializer.expression)) {
      return initializer.expression.text;
    }
  }
  return null;
}

function hasUsableAttribute(attributes: ts.JsxAttributes, targetNames: string[]): boolean {
  for (const prop of attributes.properties) {
    if (ts.isJsxSpreadAttribute(prop)) {
      // Spread props may supply aria-label/alt dynamically; avoid false positives on spread components.
      return true;
    }
    const name = getAttributeName(prop);
    if (!name || !targetNames.includes(name)) continue;

    if (!prop.initializer) {
      // Boolean attribute presence (e.g., <input required />), though for alt/aria-label a value is expected.
      return true;
    }
    if (ts.isStringLiteral(prop.initializer)) {
      return prop.initializer.text.trim().length > 0;
    }
    if (ts.isJsxExpression(prop.initializer) && prop.initializer.expression) {
      // Dynamic expression such as alt={item.title} or aria-label={label}
      return true;
    }
  }
  return false;
}

function hasAltAttribute(attributes: ts.JsxAttributes): boolean {
  for (const prop of attributes.properties) {
    if (ts.isJsxSpreadAttribute(prop)) return true;
    const name = getAttributeName(prop);
    if (name !== "alt") continue;

    // Explicit `alt=""` (decorative image) is valid; missing `alt` is the blocker.
    if (!prop.initializer || ts.isStringLiteral(prop.initializer) || ts.isJsxExpression(prop.initializer)) {
      return true;
    }
  }
  return false;
}

function hasAccessibleButtonContent(
  attributes: ts.JsxAttributes,
  children: ts.NodeArray<ts.JsxChild> | undefined,
  sourceFile: ts.SourceFile
): boolean {
  if (hasUsableAttribute(attributes, ["aria-label", "aria-labelledby"])) {
    return true;
  }
  if (!children) return false;

  for (const child of children) {
    if (ts.isJsxText(child) && child.getText(sourceFile).trim().length > 0) {
      return true;
    }
    if (ts.isJsxExpression(child) && child.expression) {
      return true;
    }
  }
  return false;
}

function collectLabeledIds(root: ts.Node): Set<string> {
  const labeledIds = new Set<string>();

  function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tagName = ts.isIdentifier(node.tagName) ? node.tagName.text : null;
      if (tagName === "label") {
        for (const prop of node.attributes.properties) {
          if (ts.isJsxAttribute(prop)) {
            const attrName = ts.isIdentifier(prop.name) ? prop.name.text : null;
            if (attrName === "htmlFor" || attrName === "for") {
              const value = getStaticStringValue(prop.initializer);
              if (value) labeledIds.add(value);
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(root);
  return labeledIds;
}

export function auditUiSnippet(code: string, checkAsyncStates = true): AuditReport {
  const findings: AuditFinding[] = [];
  const sourceFile = ts.createSourceFile(
    "component.tsx",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const labeledIds = collectLabeledIds(sourceFile);

  function visit(node: ts.Node) {
    if (ts.isJsxSelfClosingElement(node)) {
      const tagName = ts.isIdentifier(node.tagName) ? node.tagName.text : null;
      if (tagName === "img" && !hasAltAttribute(node.attributes)) {
        findings.push({
          ruleId: "A11Y-IMG-ALT",
          severity: "critical",
          message: "Image tag is missing an alt attribute for screen readers.",
          fix: 'Add alt="concise description" or alt="" if purely decorative.'
        });
      } else if (tagName === "input") {
        evaluateInput(node.attributes, labeledIds, findings);
      }
    } else if (ts.isJsxOpeningElement(node)) {
      const tagName = ts.isIdentifier(node.tagName) ? node.tagName.text : null;
      if (tagName === "img" && !hasAltAttribute(node.attributes)) {
        findings.push({
          ruleId: "A11Y-IMG-ALT",
          severity: "critical",
          message: "Image tag is missing an alt attribute for screen readers.",
          fix: 'Add alt="concise description" or alt="" if purely decorative.'
        });
      } else if (tagName === "input") {
        evaluateInput(node.attributes, labeledIds, findings);
      }
    } else if (ts.isJsxElement(node)) {
      const opening = node.openingElement;
      const tagName = ts.isIdentifier(opening.tagName) ? opening.tagName.text : null;
      if (tagName === "button" && !hasAccessibleButtonContent(opening.attributes, node.children, sourceFile)) {
        findings.push({
          ruleId: "A11Y-BTN-LABEL",
          severity: "critical",
          message: "Icon-only button lacks accessible text or aria-label.",
          fix: 'Add aria-label="Action name" to the <button> element.'
        });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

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

function evaluateInput(
  attributes: ts.JsxAttributes,
  labeledIds: Set<string>,
  findings: AuditFinding[]
) {
  let isHidden = false;
  let inputId: string | null = null;

  for (const prop of attributes.properties) {
    if (ts.isJsxSpreadAttribute(prop)) return;
    if (!ts.isJsxAttribute(prop) || !ts.isIdentifier(prop.name)) continue;

    const attrName = prop.name.text;
    if (attrName === "type" && getStaticStringValue(prop.initializer)?.toLowerCase() === "hidden") {
      isHidden = true;
    } else if (attrName === "id") {
      inputId = getStaticStringValue(prop.initializer);
    }
  }

  if (isHidden) return;

  const hasLabelAttr = hasUsableAttribute(attributes, ["aria-label", "aria-labelledby"]);
  const hasMatchingLabel = Boolean(inputId && labeledIds.has(inputId));

  if (!hasLabelAttr && !hasMatchingLabel) {
    findings.push({
      ruleId: "A11Y-INPUT-LABEL",
      severity: "critical",
      message: "Form input has no associated <label> or aria-label.",
      fix: "Pair input id with <label htmlFor=...> or add aria-label."
    });
  }
}