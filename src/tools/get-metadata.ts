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
  limit: z
    .number()
    .int()
    .positive()
    .max(1000)
    .optional()
    .describe(
      "Maximum number of series entries to return. Defaults to 200 (max: 1000). Large databases (e.g. CO/Tankan has 168k entries) should use smaller limits to avoid overwhelming responses.",
    ),
};

export function registerGetMetadata(server: McpServer): void {
  server.registerTool(
    "boj_get_metadata",
    {
      description:
        "Get metadata (series codes, names, units, frequencies, layer structure) for a BOJ database. Use this to discover available series codes and understand the database structure before fetching actual data. NOTE: Large databases like CO (Tankan, 168k series) require a small limit (e.g. 20-50) to avoid overwhelming responses — use layer-based queries to navigate them.",
      inputSchema: getMetadataSchema,
    },
    async ({ db, lang, limit = 200 }) => {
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

        const seriesEntries = metaObjects.filter((m) => Boolean(m.SERIES_CODE?.trim()));
        const headerOnlyCount = metaObjects.length - seriesEntries.length;

        if (seriesEntries.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Database: ${db} has no selectable SERIES_CODE entries.`,
              },
            ],
          };
        }

        const totalCount = seriesEntries.length;
        const displayObjects = seriesEntries.slice(0, limit);
        const isJa = !lang || lang === "jp";

        const lines = displayObjects.map((m) => {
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

        const truncationNote =
          totalCount > limit
            ? `\n[Showing ${limit} of ${totalCount} entries. Pass a higher limit or use boj_get_data_code/boj_get_data_layer to query specific series.]\n`
            : "";
        const headerNote =
          headerOnlyCount > 0
            ? `\n[Excluded ${headerOnlyCount} metadata header row(s) without SERIES_CODE. Use listed 'Code' values exactly in boj_get_data_code.]`
            : "";
        const header =
          `Database: ${db} | Total series codes: ${totalCount}\n` +
          `Generated: ${response.DATE}${truncationNote}${headerNote}\n`;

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
