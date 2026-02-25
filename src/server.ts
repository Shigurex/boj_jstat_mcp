import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerListDatabases } from "./tools/list-databases.js";
import { registerGetMetadata } from "./tools/get-metadata.js";
import { registerGetDataCode } from "./tools/get-data-code.js";
import { registerGetDataLayer } from "./tools/get-data-layer.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "boj-jstat-mcp",
    version: "0.1.0",
  });

  registerListDatabases(server);
  registerGetMetadata(server);
  registerGetDataCode(server);
  registerGetDataLayer(server);

  return server;
}
