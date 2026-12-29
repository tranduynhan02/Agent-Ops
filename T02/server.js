import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const issues = [
  { id: 1, title: "Login button fails on mobile", state: "open" },
  { id: 2, title: "Improve login error message", state: "closed" },
  { id: 3, title: "Search page is slow", state: "open" }
];

const server = new McpServer({ name: "fixture-issue-search", version: "1.0.0" });

server.registerTool(
  "search_issues",
  {
    description: "Search the local demonstration issue fixture by title. Read-only; does not access GitHub.",
    inputSchema: {
      query: z.string().trim().min(1).max(80).describe("Text to find in issue titles"),
      limit: z.number().int().min(1).max(10).optional().describe("Maximum results, default 5")
    },
    annotations: { readOnlyHint: true }
  },
  async ({ query, limit = 5 }) => {
    const matches = issues.filter((issue) => issue.title.toLowerCase().includes(query.toLowerCase()));
    return {
      content: [{ type: "text", text: JSON.stringify({ matches: matches.slice(0, limit), total: matches.length }) }]
    };
  }
);

server.registerResource(
  "fixture-description",
  "fixture://issues/info",
  { description: "Describes the local demonstration issue dataset", mimeType: "text/plain" },
  async (uri) => ({
    contents: [{ uri: uri.href, mimeType: "text/plain", text: "Three synthetic issues; no GitHub access or credentials." }]
  })
);

server.registerPrompt(
  "summarize-issues",
  {
    description: "Template for summarizing issue search results",
    argsSchema: { topic: z.string().min(1).max(80) }
  },
  async ({ topic }) => ({
    messages: [{ role: "user", content: { type: "text", text: `Summarize issue search results for: ${topic}` } }]
  })
);

await server.connect(new StdioServerTransport());
