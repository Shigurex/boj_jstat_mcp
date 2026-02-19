import type { BojDataResponse } from "../types/api.js";

export function formatDataResponse(
  response: BojDataResponse,
  lang?: string,
): string {
  const parts: string[] = [];
  const isJa = !lang || lang === "jp";

  // Header
  parts.push(`Status: ${response.STATUS} (${response.MESSAGEID})`);
  parts.push(`Date: ${response.DATE}`);

  // Pagination info
  if (response.NEXTPOSITION != null) {
    parts.push(
      `\nNEXTPOSITION: ${response.NEXTPOSITION} (use this value as startPosition to fetch the next page)`,
    );
  }

  const resultSet = response.RESULTSET;
  if (!resultSet || resultSet.length === 0) {
    parts.push("\nNo data returned.");
    return parts.join("\n");
  }

  parts.push(`\nSeries count: ${resultSet.length}`);

  for (const series of resultSet) {
    const name = isJa
      ? series.NAME_OF_TIME_SERIES_J || series.NAME_OF_TIME_SERIES || ""
      : series.NAME_OF_TIME_SERIES || "";
    const unit = isJa ? series.UNIT_J || series.UNIT || "" : series.UNIT || "";

    parts.push(`\n--- ${series.SERIES_CODE} ---`);
    parts.push(`Name: ${name}`);
    if (unit) parts.push(`Unit: ${unit}`);
    parts.push(`Frequency: ${series.FREQUENCY}`);

    const dates = series.VALUES?.SURVEY_DATES;
    const values = series.VALUES?.VALUES;
    if (dates && values && dates.length > 0) {
      parts.push(`Data points: ${dates.length}`);
      parts.push("");
      for (let i = 0; i < dates.length; i++) {
        const value = values[i] === null ? "N/A" : String(values[i]);
        parts.push(`  ${dates[i]}: ${value}`);
      }
    } else {
      parts.push("No observations.");
    }
  }

  return parts.join("\n");
}
