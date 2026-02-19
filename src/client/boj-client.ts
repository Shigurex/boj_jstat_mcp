import type {
  GetDataCodeParams,
  GetDataLayerParams,
  GetMetadataParams,
  BojDataResponse,
  BojMetadataResponse,
} from "../types/api.js";
import { BojApiError } from "../types/errors.js";
import { RateLimiter } from "./rate-limiter.js";

const BASE_URL = "https://www.stat-search.boj.or.jp/api/v1";

const rateLimiter = new RateLimiter(5, 1);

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

export async function getDataCode(params: GetDataCodeParams): Promise<BojDataResponse> {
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
}

export async function getDataLayer(params: GetDataLayerParams): Promise<BojDataResponse> {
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
}

export async function getMetadata(params: GetMetadataParams): Promise<BojMetadataResponse> {
  const url = new URL(`${BASE_URL}/getMetadata`);
  url.searchParams.set("format", "json");
  if (params.lang) url.searchParams.set("lang", params.lang);
  url.searchParams.set("db", params.db);

  const data = await request<BojMetadataResponse>(url.toString());
  checkError(data);
  return data;
}
