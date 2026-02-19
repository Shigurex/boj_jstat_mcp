/** BOJ API response for code/layer APIs (JSON format) — actual structure from API */
export interface BojDataResponse {
  STATUS: number;
  MESSAGEID: string;
  MESSAGE: string;
  DATE: string;
  PARAMETER?: {
    FORMAT: string;
    LANG: string;
    DB: string;
    LAYER1?: string;
    LAYER2?: string;
    LAYER3?: string;
    LAYER4?: string;
    LAYER5?: string;
    FREQUENCY?: string;
    STARTDATE?: string;
    ENDDATE?: string;
    STARTPOSITION?: string;
  };
  NEXTPOSITION?: number | null;
  RESULTSET?: BojResultObject[];
}

export interface BojResultObject {
  SERIES_CODE: string;
  NAME_OF_TIME_SERIES_J?: string;
  NAME_OF_TIME_SERIES?: string;
  UNIT_J?: string;
  UNIT?: string;
  FREQUENCY: string;
  CATEGORY_J?: string;
  CATEGORY?: string;
  LAST_UPDATE: number;
  VALUES: {
    SURVEY_DATES: (number | string)[];
    VALUES: (number | string | null)[];
  };
}

/** BOJ API response for metadata API (JSON format) */
export interface BojMetadataResponse {
  STATUS: number;
  MESSAGEID: string;
  MESSAGE: string;
  DATE: string;
  DB?: string;
  RESULTSET?: BojMetaObject[];
}

export interface BojMetaObject {
  SERIES_CODE: string;
  NAME_OF_TIME_SERIES_J?: string;
  NAME_OF_TIME_SERIES?: string;
  UNIT_J?: string;
  UNIT?: string;
  FREQUENCY: string;
  CATEGORY_J?: string;
  CATEGORY?: string;
  LAYER1: number | string;
  LAYER2: number | string;
  LAYER3: number | string;
  LAYER4: number | string;
  LAYER5: number | string;
  START_OF_THE_TIME_SERIES: string;
  END_OF_THE_TIME_SERIES: string;
  LAST_UPDATE: number | string;
  NOTES_J?: string;
  NOTES?: string;
}

/** Common parameters for API requests */
export interface BaseParams {
  format?: "json" | "csv";
  lang?: "jp" | "en";
  db: string;
}

export interface GetDataCodeParams extends BaseParams {
  code: string;
  startDate?: string;
  endDate?: string;
  startPosition?: number;
}

export interface GetDataLayerParams extends BaseParams {
  layer: string;
  frequency: string;
  startDate?: string;
  endDate?: string;
  startPosition?: number;
}

export interface GetMetadataParams extends BaseParams {}
