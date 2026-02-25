import type {
  GetDataCodeParams,
  GetDataLayerParams,
  GetMetadataParams,
  BojDataResponse,
  BojMetadataResponse,
} from "../types/api.js";
import { BojApiError } from "../types/errors.js";
import {
  normalizeDateForBoj,
  type BojDateFormat,
} from "../utils/date-normalizer.js";
import { RateLimiter } from "./rate-limiter.js";

const BASE_URL = "https://www.stat-search.boj.or.jp/api/v1";

const rateLimiter = new RateLimiter(5, 1);

const DATE_ERROR_IDS = [
  "M181008E", // Invalid start date format
  "M181009E", // Invalid end date format
  "M181015E", // Start date format does not match the series frequency
  "M181016E", // End date format does not match the series frequency
];

const RETRYABLE_ERROR_IDS = [
  "M181090S", // Unexpected error. Please try again later.
  "M181091S", // Database access error. Please try again later.
];

const RETRY_DELAY_MS = 3000;
const MAX_RETRIES = 2;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const COMPACT_DATE_RE = /^\d{8}$/;
const INVALID_INPUT_ID = "M181001E";
const SERIES_CODE_NOT_FOUND_ID = "M181013E";
const MAX_AUTOFIX_METADATA_SIZE = 5000;
const MAX_SUGGESTIONS = 3;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetryOnTransientError<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (
        attempt < MAX_RETRIES &&
        error instanceof BojApiError &&
        RETRYABLE_ERROR_IDS.includes(error.messageId)
      ) {
        await sleep(RETRY_DELAY_MS);
        continue;
      }
      throw error;
    }
  }
  throw new Error("Unreachable");
}

async function request<T>(url: string): Promise<T> {
  await rateLimiter.acquire();

  const response = await fetch(url, {
    headers: {
      "Accept-Encoding": "gzip",
    },
  });

  // BOJ API returns JSON error bodies even for non-200 HTTP status codes
  const json = (await response.json()) as T;
  return json;
}

function checkError(data: { STATUS: number; MESSAGEID: string; MESSAGE: string }): void {
  if (data.STATUS !== 200) {
    throw new BojApiError(String(data.STATUS), data.MESSAGEID, data.MESSAGE);
  }
}

function normalizeCommonDateInput(
  date: string | undefined,
  targetFormat: BojDateFormat,
): string | undefined {
  if (!date) return undefined;

  const trimmed = date.trim();
  if (!ISO_DATE_RE.test(trimmed) && !COMPACT_DATE_RE.test(trimmed)) {
    return undefined;
  }

  return normalizeDateForBoj(trimmed, targetFormat) ?? undefined;
}

function splitSeriesCodes(code: string): string[] {
  return code
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function sanitizeSeriesCodeInput(code: string): string {
  const sanitized = splitSeriesCodes(code)
    .map((item) => item.replace(/[<>"!|\\;'\s]/g, "").trim())
    .filter((item) => item.length > 0);
  return sanitized.join(",");
}

function normalizeSeriesCode(code: string, db: string): string {
  const compact = code.toUpperCase().replace(/[^A-Z0-9@]/g, "");
  const dbToken = db.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (dbToken && compact.startsWith(dbToken)) {
    return compact.slice(dbToken.length);
  }
  return compact;
}

function commonPrefixLength(a: string, b: string): number {
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) {
    if (a[i] !== b[i]) return i;
  }
  return length;
}

function levenshteinDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }

  return dp[a.length][b.length];
}

function similarityScore(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  const maxLength = Math.max(a.length, b.length);
  const editScore = 1 - levenshteinDistance(a, b) / maxLength;
  const prefixScore = commonPrefixLength(a, b) / maxLength;
  const containsBonus = a.includes(b) || b.includes(a) ? 0.15 : 0;
  return Math.min(1, editScore * 0.75 + prefixScore * 0.25 + containsBonus);
}

function rankCodeCandidates(
  inputCode: string,
  metadataCodes: string[],
  db: string,
): Array<{ code: string; score: number }> {
  const normalizedInput = normalizeSeriesCode(inputCode, db);
  const scored = metadataCodes.map((code) => ({
    code,
    score: similarityScore(normalizeSeriesCode(code, db), normalizedInput),
  }));
  return scored.sort((a, b) => b.score - a.score);
}

function buildSeriesCodeHint(
  unresolvedCodes: string[],
  suggestions: Map<string, string[]>,
): string {
  const chunks: string[] = [
    "Use exact SERIES_CODE values from boj_get_metadata (no DB prefix, no quotes).",
  ];

  for (const unresolved of unresolvedCodes) {
    const candidates = suggestions.get(unresolved) ?? [];
    if (candidates.length > 0) {
      chunks.push(`'${unresolved}' => ${candidates.join(", ")}`);
    }
  }

  return chunks.join(" ");
}

async function getDataCodeInternal(params: GetDataCodeParams): Promise<BojDataResponse> {
  return withRetryOnTransientError(async () => {
    const url = new URL(`${BASE_URL}/getDataCode`);
    url.searchParams.set("format", "json");
    if (params.lang) url.searchParams.set("lang", params.lang);
    url.searchParams.set("db", params.db);
    url.searchParams.set("code", params.code);
    if (params.startDate) url.searchParams.set("startDate", params.startDate);
    if (params.endDate) url.searchParams.set("endDate", params.endDate);
    if (params.startPosition != null)
      url.searchParams.set("startPosition", String(params.startPosition));

    const data = await request<BojDataResponse>(url.toString());
    checkError(data);
    return data;
  });
}

export async function getDataCode(params: GetDataCodeParams): Promise<BojDataResponse> {
  // BOJ date filters generally use period-based formats (e.g. YYYYMM), so pre-normalize
  // common day-based inputs (YYYY-MM-DD / YYYYMMDD) to reduce avoidable failed requests.
  const preNormParams = { ...params };
  const preNormStart = normalizeCommonDateInput(params.startDate, "YYYYMM");
  if (preNormStart) preNormParams.startDate = preNormStart;

  const preNormEnd = normalizeCommonDateInput(params.endDate, "YYYYMM");
  if (preNormEnd) preNormParams.endDate = preNormEnd;

  try {
    return await getDataCodeInternal(preNormParams);
  } catch (error) {
    if (error instanceof BojApiError && error.messageId === INVALID_INPUT_ID) {
      const sanitizedCode = sanitizeSeriesCodeInput(preNormParams.code);
      if (sanitizedCode && sanitizedCode !== preNormParams.code) {
        return getDataCode({
          ...params,
          code: sanitizedCode,
          startDate: preNormParams.startDate,
          endDate: preNormParams.endDate,
        });
      }
    }

    if (error instanceof BojApiError && error.messageId === SERIES_CODE_NOT_FOUND_ID) {
      try {
        const metadataResponse = await getMetadata({ db: params.db, lang: params.lang });
        const metadataCodes = (metadataResponse.RESULTSET ?? [])
          .map((entry) => entry.SERIES_CODE?.trim())
          .filter((code): code is string => Boolean(code));

        if (metadataCodes.length === 0) {
          throw error;
        }

        const requestedCodes = splitSeriesCodes(preNormParams.code);
        const resolvedCodes: string[] = [];
        const unresolvedCodes: string[] = [];
        const suggestions = new Map<string, string[]>();
        let hasAutoFix = false;

        const metadataCodeSet = new Set(metadataCodes);

        for (const requestedCode of requestedCodes) {
          const normalizedRequestedCode = normalizeSeriesCode(requestedCode, params.db);

          if (metadataCodeSet.has(requestedCode)) {
            resolvedCodes.push(requestedCode);
            continue;
          }

          const ranked = rankCodeCandidates(requestedCode, metadataCodes, params.db);
          const top = ranked[0];
          const second = ranked[1];

          const highConfidenceExact = top && top.score >= 0.99;
          const highConfidenceFuzzySmallDb =
            normalizedRequestedCode.length >= 4 &&
            metadataCodes.length <= 50 &&
            top &&
            top.score >= 0.45 &&
            (!second || top.score - second.score >= 0.05);
          const highConfidenceFuzzyRegularDb =
            normalizedRequestedCode.length >= 4 &&
            metadataCodes.length <= MAX_AUTOFIX_METADATA_SIZE &&
            top &&
            top.score >= 0.78 &&
            (!second || top.score - second.score >= 0.12);
          const highConfidenceFuzzy = highConfidenceFuzzySmallDb || highConfidenceFuzzyRegularDb;

          if (highConfidenceExact || highConfidenceFuzzy) {
            resolvedCodes.push(top.code);
            hasAutoFix = hasAutoFix || top.code !== requestedCode;
          } else {
            unresolvedCodes.push(requestedCode);
            suggestions.set(
              requestedCode,
              ranked.slice(0, MAX_SUGGESTIONS).map((candidate) => candidate.code),
            );
          }
        }

        if (unresolvedCodes.length === 0 && hasAutoFix) {
          return getDataCodeInternal({
            ...preNormParams,
            code: resolvedCodes.join(","),
          });
        }

        if (unresolvedCodes.length > 0) {
          throw new BojApiError(
            error.status,
            error.messageId,
            `${error.originalMessage} ${buildSeriesCodeHint(unresolvedCodes, suggestions)}`,
          );
        }
      } catch (fallbackError) {
        if (fallbackError instanceof BojApiError) {
          throw fallbackError;
        }
        throw error;
      }
    }

    if (!(error instanceof BojApiError) || !DATE_ERROR_IDS.includes(error.messageId)) {
      throw error;
    }
    // Retry with normalized dates (YYYYMM for monthly - common for FM08 FX etc.)
    const newStart = params.startDate ? normalizeDateForBoj(params.startDate, "YYYYMM") : null;
    const newEnd = params.endDate ? normalizeDateForBoj(params.endDate, "YYYYMM") : null;
    if (!newStart && !newEnd) throw error;
    return getDataCodeInternal({
      ...preNormParams,
      startDate: newStart ?? preNormParams.startDate,
      endDate: newEnd ?? preNormParams.endDate,
    });
  }
}

function frequencyToDateFormat(freq: string): BojDateFormat {
  switch (freq) {
    case "CY":
    case "FY":
      return "YYYY";
    case "CH":
    case "FH":
      return "YYYYHH";
    case "Q":
      return "YYYYQQ";
    case "M":
    case "W":
    case "D":
    default:
      return "YYYYMM";
  }
}

async function getDataLayerInternal(params: GetDataLayerParams): Promise<BojDataResponse> {
  return withRetryOnTransientError(async () => {
    const url = new URL(`${BASE_URL}/getDataLayer`);
    url.searchParams.set("format", "json");
    if (params.lang) url.searchParams.set("lang", params.lang);
    url.searchParams.set("db", params.db);
    url.searchParams.set("frequency", params.frequency);
    url.searchParams.set("layer", params.layer);
    if (params.startDate) url.searchParams.set("startDate", params.startDate);
    if (params.endDate) url.searchParams.set("endDate", params.endDate);
    if (params.startPosition != null)
      url.searchParams.set("startPosition", String(params.startPosition));

    const data = await request<BojDataResponse>(url.toString());
    checkError(data);
    return data;
  });
}

export async function getDataLayer(params: GetDataLayerParams): Promise<BojDataResponse> {
  const targetFormat = frequencyToDateFormat(params.frequency);
  const preNormParams = { ...params };
  const preNormStart = normalizeCommonDateInput(params.startDate, targetFormat);
  if (preNormStart) preNormParams.startDate = preNormStart;

  const preNormEnd = normalizeCommonDateInput(params.endDate, targetFormat);
  if (preNormEnd) preNormParams.endDate = preNormEnd;

  try {
    return await getDataLayerInternal(preNormParams);
  } catch (error) {
    if (!(error instanceof BojApiError) || !DATE_ERROR_IDS.includes(error.messageId)) {
      throw error;
    }
    const newStart = params.startDate
      ? normalizeDateForBoj(params.startDate, targetFormat)
      : null;
    const newEnd = params.endDate ? normalizeDateForBoj(params.endDate, targetFormat) : null;
    if (!newStart && !newEnd) throw error;
    return getDataLayerInternal({
      ...preNormParams,
      startDate: newStart ?? preNormParams.startDate,
      endDate: newEnd ?? preNormParams.endDate,
    });
  }
}

export async function getMetadata(params: GetMetadataParams): Promise<BojMetadataResponse> {
  return withRetryOnTransientError(async () => {
    const url = new URL(`${BASE_URL}/getMetadata`);
    url.searchParams.set("format", "json");
    if (params.lang) url.searchParams.set("lang", params.lang);
    url.searchParams.set("db", params.db);

    const data = await request<BojMetadataResponse>(url.toString());
    checkError(data);
    return data;
  });
}
