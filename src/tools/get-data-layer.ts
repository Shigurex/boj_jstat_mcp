import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getDataLayer } from "../client/boj-client.js";
import { BojApiError } from "../types/errors.js";
import { formatDataResponse } from "../utils/formatters.js";

export const getDataLayerSchema = {
  db: z.string().describe("Database code (e.g. 'BP01' for Balance of Payments)"),
  layer: z
    .string()
    .describe(
      "Layer specification as comma-separated values (e.g. '1,1,1'). Use '*' as wildcard for any layer. Layer 1 is required; layers 2-5 are optional.",
    ),
  frequency: z
    .enum(["CY", "FY", "CH", "FH", "Q", "M", "W", "D"])
    .describe(
      "Frequency: CY=calendar year, FY=fiscal year, CH=calendar semi-annual, FH=fiscal semi-annual, Q=quarterly, M=monthly, W=weekly, D=daily",
    ),
  lang: z
    .enum(["jp", "en"])
    .optional()
    .describe("Language: 'jp' (Japanese, default) or 'en' (English)"),
  startDate: z
    .string()
    .optional()
    .describe(
      "Start date. Format depends on frequency: YYYY (annual), YYYYHH (semi-annual), YYYYQQ (quarterly), YYYYMM (monthly/weekly/daily period filter). YYYY-MM-DD and YYYYMMDD are auto-normalized.",
    ),
  endDate: z
    .string()
    .optional()
    .describe("End date. Same format as startDate."),
  startPosition: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Pagination: start position from NEXTPOSITION of a previous response"),
};

export function registerGetDataLayer(server: McpServer): void {
  server.registerTool(
    "boj_get_data_layer",
    {
      description:
        "Fetch time series data by layer (hierarchical structure). Useful for browsing data by category within a database. Supports wildcard '*'. Returns up to 1,250 series / 60,000 data points per request.",
      inputSchema: getDataLayerSchema,
    },
    async ({ db, layer, frequency, lang, startDate, endDate, startPosition }) => {
      try {
        const response = await getDataLayer({
          db,
          layer,
          frequency,
          lang,
          startDate,
          endDate,
          startPosition,
        });

        return {
          content: [
            {
              type: "text" as const,
              text: formatDataResponse(response, lang),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof BojApiError
            ? error.message
            : `Failed to fetch data: ${error instanceof Error ? error.message : String(error)}`;
        return {
          content: [{ type: "text" as const, text: message }],
          isError: true,
        };
      }
    },
  );
}
