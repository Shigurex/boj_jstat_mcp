/**
 * Normalizes date strings to BOJ API format.
 * Handles common mistakes: YYYY-MM-DD (ISO) and YYYYMMDD (daily) when monthly (YYYYMM) is expected.
 */

/** BOJ API date formats by frequency: YYYY, YYYYHH, YYYYQQ, YYYYMM */
export type BojDateFormat = "YYYY" | "YYYYHH" | "YYYYQQ" | "YYYYMM";

/**
 * Attempts to normalize a date string to the target BOJ API format.
 * Returns the normalized string, or null if normalization is not possible.
 */
export function normalizeDateForBoj(
  dateStr: string,
  targetFormat: BojDateFormat,
): string | null {
  const trimmed = dateStr.replace(/\s/g, "");
  if (!trimmed) return null;

  // YYYY-MM-DD (ISO format) - never valid for BOJ API
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, y, m] = isoMatch;
    switch (targetFormat) {
      case "YYYY":
        return y!;
      case "YYYYHH":
        return `${y}${parseInt(m!, 10) <= 6 ? "01" : "02"}`;
      case "YYYYQQ":
        return `${y}${String(Math.ceil(parseInt(m!, 10) / 3)).padStart(2, "0")}`;
      case "YYYYMM":
        return `${y}${m}`;
      default:
        return null;
    }
  }

  // YYYYMMDD (8 digits) - valid for daily, but wrong for monthly/quarterly/annual
  const yyyymmddMatch = trimmed.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (yyyymmddMatch) {
    const [, y, m, d] = yyyymmddMatch;
    switch (targetFormat) {
      case "YYYY":
        return y!;
      case "YYYYHH":
        return `${y}${parseInt(m!, 10) <= 6 ? "01" : "02"}`;
      case "YYYYQQ":
        return `${y}${String(Math.ceil(parseInt(m!, 10) / 3)).padStart(2, "0")}`;
      case "YYYYMM":
        return `${y}${m}`;
      default:
        return null;
    }
  }

  return null;
}

/**
 * Tries to normalize a date for monthly (YYYYMM) format.
 * Used when API returns M181008E or M181015E - most common for FX and other monthly series.
 */
export function tryNormalizeToMonthly(dateStr: string): string | null {
  return normalizeDateForBoj(dateStr, "YYYYMM");
}
