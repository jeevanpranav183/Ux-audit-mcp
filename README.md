# ux-audit-mcp

A Model Context Protocol (MCP) server and deterministic evaluation suite that audits AI-generated JSX/HTML components for accessibility blockers, off-token hex colors, and missing async loading/error states before PR merge.

## Problem Solved
AI coding assistants generate UI rapidly, but frequently introduce silent accessibility regressions, hardcoded colors, and unhandled loading/error states. `ux-audit-mcp` gives agents and developers a fast, deterministic pre-merge quality gate.

## Quickstart

```bash
npm install
npm run build
npm test


npx @modelcontextprotocol/inspector npx tsx src/index.ts


{
  "mcpServers": {
    "ux-audit": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/ux-audit-mcp/dist/index.js"]
    }
  }
}

npm run build && npm test
git init
git add .
git status
git commit -m "feat: initial ux-audit-mcp server, deterministic rules, and CI evals"
git branch -M main
git remote add origin [https://github.com/jeevanpranav183/Ux-audit-mcp](https://github.com/jeevanpranav183/Ux-audit-mcp)
git push -u origin main
cat << 'EOF' > README.md
# ux-audit-mcp

A Model Context Protocol (MCP) server and deterministic evaluation suite that audits AI-generated JSX/HTML components for accessibility blockers, off-token hex colors, and missing async loading/error states before PR merge.

## Problem Solved
AI coding assistants generate UI rapidly, but frequently introduce silent accessibility regressions, hardcoded colors, and unhandled loading/error states. `ux-audit-mcp` gives agents and developers a fast, deterministic pre-merge quality gate.

## Quickstart
- `npm install`
- `npm run build`
- `npm test`

## Inspect Locally With MCP Inspector
- Run `npx @modelcontextprotocol/inspector npx tsx src/index.ts`

## Connect to Cursor or Claude Code
Configure `mcpServers.ux-audit` with `"command": "node"` and `"args": ["/ABSOLUTE/PATH/TO/ux-audit-mcp/dist/index.js"]`.
