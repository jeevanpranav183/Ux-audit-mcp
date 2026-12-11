# ux-audit-mcp

Coding agents generate plausible UI markup rapidly, but silently introduce WCAG accessibility blockers, off-token hex colors, and missing async loading or error states. `ux-audit-mcp` is a deterministic Model Context Protocol (MCP) server and Vitest evaluation suite that audits JSX/HTML snippets before PR merge.

## How It Works (Input → Output)

Pass a component snippet to `audit_ui_component` from any MCP client (Cursor, Claude Code, MCP Inspector, or a local Ollama MCP bridge) to get a deterministic score and actionable fixes:

**Input (`code`):**
```tsx
<img src="/hero.png" />
<button><svg /></button>
