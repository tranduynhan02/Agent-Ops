import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

export async function connectClient() {
  const client = new Client({ name: "issue-search-demo-client", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("./server.js", import.meta.url))]
  });
  await client.connect(transport);
  return client;
}

async function main() {
  const client = await connectClient();
  try {
    const tools = await client.listTools();
    const resources = await client.listResources();
    const prompts = await client.listPrompts();
    const result = await client.callTool({ name: "search_issues", arguments: { query: "login", limit: 5 } });
    const matches = JSON.parse(result.content[0].text);
    if (result.isError || matches.total !== 2 || matches.matches.map((item) => item.id).join(",") !== "1,2") {
      throw new Error("Unexpected issue search response");
    }
    console.log(JSON.stringify({
      client: "issue-search-demo-client",
      server: client.getServerVersion(),
      transport: "stdio",
      tools: tools.tools.map((tool) => tool.name),
      resources: resources.resources.map((resource) => resource.uri),
      prompts: prompts.prompts.map((prompt) => prompt.name),
      call: { name: "search_issues", arguments: { query: "login", limit: 5 } },
      result: matches
    }, null, 2));
  } finally {
    await client.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
