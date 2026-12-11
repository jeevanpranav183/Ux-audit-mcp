import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { auditUiSnippet } from "./auditor.js";

function createServer() {
  const server = new McpServer({
    name: "ux-audit-mcp",
    version: "1.0.0"
  });

  server.registerTool(
    "audit_ui_component",
    {
      description:
        "Audit JSX or HTML UI code for accessibility blockers, hardcoded hex tokens, and missing loading/error states before merging a PR.",
      inputSchema: {
        code: z.string().min(1).describe("The JSX or HTML component snippet to audit."),
        checkAsyncStates: z
          .boolean()
          .optional()
          .default(true)
          .describe("Whether to enforce loading and error UI states when async calls are detected.")
      }
    },
    async ({ code, checkAsyncStates }) => {
      const report = auditUiSnippet(code, checkAsyncStates);
      return {
        content: [
          {
            type: "text",
                                                            }
        ]
      };
    }
  );

  return server;
}

serveStdio(serveStdio(serveStdio(.error("ux-audit-mcp server running on stdio");
