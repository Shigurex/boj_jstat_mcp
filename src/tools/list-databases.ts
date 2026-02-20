import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { DATABASES } from "../constants/databases.js";

export const listDatabasesSchema = {
  category: z
    .string()
    .optional()
    .describe("Filter by category (e.g. 'Interest Rates', 'Money Market', 'Prices')"),
  search: z
    .string()
    .optional()
    .describe("Search term to filter databases by code or name (case-insensitive)"),
};

export function registerListDatabases(server: McpServer): void {
  server.registerTool(
    "boj_list_databases",
    {
      description:
        "List all available BOJ statistical databases. Use this first to find the correct DB code before querying data. No API call needed — uses a static list of 40+ databases.",
      inputSchema: listDatabasesSchema,
    },
    async ({ category, search }) => {
      let results = DATABASES;

      if (category) {
        const cat = category.toLowerCase();
        results = results.filter((db) => db.category.toLowerCase().includes(cat));
      }

      if (search) {
        const term = search.toLowerCase();
        results = results.filter(
          (db) =>
            db.code.toLowerCase().includes(term) ||
            db.nameJa.includes(search) ||
            db.nameEn.toLowerCase().includes(term),
        );
      }

      if (results.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No databases found matching the given criteria.",
            },
          ],
        };
      }

      const lines = results.map(
        (db) => `[${db.code}] ${db.nameEn}\n  ${db.nameJa}\n  Category: ${db.category}`,
      );

      return {
        content: [
          {
            type: "text" as const,
            text: `Found ${results.length} database(s):\n\n${lines.join("\n\n")}`,
          },
        ],
      };
    },
  );
}
