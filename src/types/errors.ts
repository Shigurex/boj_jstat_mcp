/** Mapping of BOJ error message IDs to human-readable descriptions */
export const BOJ_ERROR_MESSAGES: Record<string, string> = {
  M181000I: "Request completed successfully.",
  M181030I: "Request completed successfully, but no matching data was found.",
  M181001E:
    "Invalid input parameters. Some characters (< > \" ! | \\ ; ') and full-width characters cannot be used. Also, do not prefix series codes with the DB name.",
  M181002E: "Invalid language setting. Use 'jp' or 'en'.",
  M181003E: "Invalid output file format. Use 'json' or 'csv'.",
  M181004E: "DB name is required.",
  M181005E: "Invalid DB name.",
  M181006E: "Series code is required.",
  M181007E: "Number of series codes exceeds 1,250.",
  M181008E: "Invalid start date format.",
  M181009E: "Invalid end date format.",
  M181010E: "Date must be between 1850 and 2050, specified as a number.",
  M181011E: "Start date must be before or equal to end date.",
  M181012E: "Invalid start position. Must be a positive integer.",
  M181013E: "Specified series code does not exist.",
  M181014E: "Frequency of specified series codes does not match.",
  M181015E: "Start date format does not match the series frequency.",
  M181016E: "End date format does not match the series frequency.",
  M181017E: "Frequency is required.",
  M181018E: "Invalid frequency.",
  M181019E:
    "Layer information is required. Layer 1 is mandatory; layers 2-5 are optional. Maximum 5 layers.",
  M181020E: "Invalid layer information format.",
  M181090S: "Unexpected error. Please try again later.",
  M181091S: "Database access error. Please try again later.",
};

export class BojApiError extends Error {
  constructor(
    public status: string,
    public messageId: string,
    public originalMessage: string,
  ) {
    const description =
      BOJ_ERROR_MESSAGES[messageId] || `Unknown error: ${messageId}`;
    const detail = originalMessage && originalMessage !== description ? ` (${originalMessage})` : "";
    super(`BOJ API Error [${messageId}]: ${description}${detail}`);
    this.name = "BojApiError";
  }
}
