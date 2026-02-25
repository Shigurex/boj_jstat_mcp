import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getDataCode } from "../client/boj-client.js";
import { BojApiError } from "../types/errors.js";
import { formatDataResponse } from "../utils/formatters.js";

export const getDataCodeSchema = {
  db: z.string().describe("Database code (e.g. 'CO' for Tankan)"),
  code: z
    .string()
    .describe(
      "Comma-separated SERIES_CODE values from boj_get_metadata (e.g. 'TK99F1000601GCQ01000,TK99F2000601GCQ01000'). Do not prefix DB names or include quote-delimited legacy code formats. All codes must share the same frequency. Max 250 codes.",
    ),
  lang: z
    .enum(["jp", "en"])
    .optional()
    .describe("Language: 'jp' (Japanese, default) or 'en' (English)"),
  startDate: z
    .string()
    .optional()
    .describe(
      "Start date. Format: YYYY (annual), YYYYHH (semi-annual), YYYYQQ (quarterly), YYYYMM (monthly/weekly/daily period filter). YYYY-MM-DD and YYYYMMDD are auto-converted to BOJ-compatible period format.",
    ),
  endDate: z
    .string()
    .optional()
    .describe("End date. Same format as startDate. Auto-conversion applies."),
  startPosition: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Pagination: start position from NEXTPOSITION of a previous response"),
};

export function registerGetDataCode(server: McpServer): void {
  server.registerTool(
    "boj_get_data_code",
    {
      description:
        "Fetch time series data by SERIES_CODE(s). All specified codes must share the same frequency. Returns up to 250 series / 60,000 data points per request. If a code is invalid, the server tries metadata-assisted correction for close matches and returns concrete suggestions.",
      inputSchema: getDataCodeSchema,
    },
    async ({ db, code, lang, startDate, endDate, startPosition }) => {
      try {
        const response = await getDataCode({
          db,
          code,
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
