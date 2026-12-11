# ux-audit-mcp

Coding agents generate plausible UI markup rapidly, but silently introduce WCAG accessibility blockers, off-token hex colors, and missing async loading or error states. `ux-audit-mcp` is a deterministic Model Context Protocol (MCP) server and Vitest evaluation suite that audits JSX/HTML snippets before PR merge.

## How It Works (Input → Output)

Pass a component snippet to `audit_ui_component` from any MCP client (Cursor, Claude Code, MCP Inspector, or a local Ollama MCP bridge) to get a deterministic score and actionable fixes:

**Input (`code`):**
```tsx
<img src="/hero.png" />
<button><svg /></button>
```

**Output:**
```json
{
  "passed": false,
  "score": 40,
  "summary": "Blocked: 2 critical issue(s) and 0 warning(s) found.",
  "findings": [
    {
      "ruleId": "A11Y-IMG-ALT",
      "severity": "critical",
      "message": "Image tag is missing an alt attribute for screen readers.",
      "fix": "Add alt=\"concise description\" or alt=\"\" if purely decorative."
    },
    {
      "ruleId": "A11Y-BTN-LABEL",
      "severity": "critical",
      "message": "Icon-only button lacks accessible text or aria-label.",
      "fix": "Add aria-label=\"Action name\" to the <button> element."
    }
  ]
}
```

## Quickstart

1. **Install, build, and run the Vitest evaluation suite:**
   ```bash
   git clone https://github.com/jeevanpranav183/Ux-audit-mcp.git
   cd Ux-audit-mcp
   npm install && npm run build && npm test
   ```

2. **Inspect locally in your browser via MCP Inspector:**
   ```bash
   npx @modelcontextprotocol/inspector npx tsx src/index.ts
   ```

3. **Connect to Cursor (`~/.cursor/mcp.json`) or any local stdio MCP client:**
   ```json
   {
     "mcpServers": {
       "ux-audit": {
         "command": "node",
         "args": ["/Users/YOUR_USERNAME/Ux-audit-mcp/dist/index.js"]
       }
     }
   }
   ```

## Design Choices

* **Deterministic checks before LLM review:** Static rules run in milliseconds with zero token cost and reproducible Vitest assertions—preventing an LLM judge from hallucinating a passing accessibility check.
* **Clear severity separation (`critical` vs. `warning`):** Missing `alt` attributes or unlabeled icon buttons deduct 30 points and set `passed: false` to block merges, while raw hex colors or missing async states deduct 10 points as non-blocking warnings.
* **Pure evaluation core:** Audit logic (`src/auditor.ts`) is decoupled from the MCP stdio transport (`src/index.ts`) and validated with strict Zod input schemas.

## Limits & Roadmap

* **Current limitation:** Rules use lightweight regex pattern matching, which can miss multi-line JSX attributes or dynamic expressions (such as `alt={item.title}`).
* **Planned upgrades:**
  * Replace regex checks with AST-based JSX/TSX parsing via the TypeScript Compiler API.
  * Add an optional `tokens` JSON input to validate CSS variables and utility classes against a project's design-token dictionary.
