import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getMetadata } from "../client/boj-client.js";
import { BojApiError } from "../types/errors.js";

export const getMetadataSchema = {
  db: z.string().describe("Database code (e.g. 'CO' for Tankan, 'FM08' for FX rates)"),
  lang: z
    .enum(["jp", "en"])
    .optional()
    .describe("Language: 'jp' (Japanese, default) or 'en' (English)"),
};

export function registerGetMetadata(server: McpServer): void {
  server.tool(
    "boj_get_metadata",
    "Get metadata (series codes, names, units, frequencies, layer structure) for a BOJ database. Use this to discover available series codes and understand the database structure before fetching actual data.",
    getMetadataSchema,
    async ({ db, lang }) => {
      try {
        const response = await getMetadata({ db, lang });

        const metaObjects = response.RESULTSET;
        if (!metaObjects || metaObjects.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: `No metadata found for database '${db}'.`,
              },
            ],
          };
        }

        const isJa = !lang || lang === "jp";

        const lines = metaObjects.map((m) => {
          const name = isJa
            ? m.NAME_OF_TIME_SERIES_J || m.NAME_OF_TIME_SERIES || ""
            : m.NAME_OF_TIME_SERIES || "";
          const unit = isJa ? m.UNIT_J || m.UNIT || "" : m.UNIT || "";
          const category = isJa ? m.CATEGORY_J || m.CATEGORY || "" : m.CATEGORY || "";
          const layers = [m.LAYER1, m.LAYER2, m.LAYER3, m.LAYER4, m.LAYER5]
            .filter((l) => String(l) !== "0")
            .join(",");

          const parts = [];
          if (m.SERIES_CODE) parts.push(`  Code: ${m.SERIES_CODE}`);
          parts.push(`  Name: ${name}`);
          if (unit) parts.push(`  Unit: ${unit}`);
          if (m.FREQUENCY) parts.push(`  Frequency: ${m.FREQUENCY}`);
          if (category) parts.push(`  Category: ${category}`);
          if (layers) parts.push(`  Layer: ${layers}`);
          if (m.START_OF_THE_TIME_SERIES)
            parts.push(`  Period: ${m.START_OF_THE_TIME_SERIES} - ${m.END_OF_THE_TIME_SERIES}`);
          return parts.join("\n");
        });

        const header = `Database: ${db} | Total entries: ${metaObjects.length}\nGenerated: ${response.DATE}\n`;

        return {
          content: [
            {
              type: "text" as const,
              text: header + "\n" + lines.join("\n\n"),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof BojApiError
            ? error.message
            : `Failed to fetch metadata: ${error instanceof Error ? error.message : String(error)}`;
        return {
          content: [{ type: "text" as const, text: message }],
          isError: true,
        };
      }
    },
  );
}
