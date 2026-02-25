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
