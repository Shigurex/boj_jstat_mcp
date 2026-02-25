# boj-jstat-mcp

MCP (Model Context Protocol) server for the [Bank of Japan (BOJ) Time Series Statistics API](https://www.stat-search.boj.or.jp/).

Access 40+ BOJ statistical databases — interest rates, money supply, FX rates, Tankan survey, balance of payments, price indices, and more — directly from AI assistants like Claude or Codex.

## Quick Start

You can use this without `git clone`. Use `npx -y boj-jstat-mcp@latest` and npm will download/run it on demand.

> Note (as of 2026-02-25): `boj-mcp@latest` points to a different project (solved.ac), not this BOJ statistics server.

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "boj": {
      "command": "npx",
      "args": ["-y", "boj-jstat-mcp@latest"]
    }
  }
}
```

### Claude Code

Add:

```bash
claude mcp add boj -- npx -y boj-jstat-mcp@latest
```

Check:

```bash
claude mcp list
```

Remove:

```bash
claude mcp remove boj
```

### Codex CLI

Add:

```bash
codex mcp add boj -- npx -y boj-jstat-mcp@latest
```

Check:

```bash
codex mcp list
codex mcp get boj
```

Remove:

```bash
codex mcp remove boj
```

## Recommended Flow

1. Run `boj_list_databases` to find candidate DBs.
2. Run `boj_get_metadata` with `limit=20-50` to discover series codes/layers.
3. Run `boj_get_data_code` or `boj_get_data_layer` for actual retrieval.
4. If `NEXTPOSITION` is returned, pass it as `startPosition` for pagination.

## Usage Examples

**Find databases about prices:**
> "List BOJ databases related to prices"

**Get Tankan DI data:**
> "Get the Tankan business conditions DI for large manufacturing enterprises from 2024 Q1 to 2025 Q4"

**Check FX rates:**
> "Show me the USD/JPY exchange rate data for December 2025"

**Browse balance of payments:**
> "Get the current account balance from the balance of payments statistics for January 2025"

## Accessible Databases

### 1. Interest Rates (Deposits & Lending)

| DB Code | Description |
| ------- | ----------- |
| IR01 | Official discount rate and basic loan rate (formerly "official discount rate") |
| IR02 | Average annual interest rates by deposit type (posted rates) |
| IR03 | Average interest rates on time deposits by maturity |
| IR04 | Average contracted lending rates |

### 2. Market-Related

| DB Code | Description |
| ------- | ----------- |
| FM01 | Uncollateralized overnight call rate (daily) |
| FM02 | Short-term money market rates |
| FM03 | Short-term money market outstanding |
| FM04 | Call market outstanding |
| FM05 | Government and corporate bond issuance, redemption, and outstanding |
| FM06 | Government and corporate bond absorption (interest-bearing government bonds) |
| FM07 | (Reference) Government bond window sales and sales ratio (through Jan 2004) |
| FM08 | Foreign exchange market conditions |
| FM09 | Effective exchange rate |

### 3. Settlement-Related

| DB Code | Description |
| ------- | ----------- |
| PS01 | Various settlements |
| PS02 | Fail occurrence |

### 4. Deposits, Money & Lending

| DB Code | Description |
| ------- | ----------- |
| MD01 | Monetary base |
| MD02 | Money stock |
| MD03 | Monetary survey |
| MD04 | (Reference) M2+CD changes and credit-side correspondence |
| MD05 | Currency in circulation |
| MD06 | Current account balance factors and monetary adjustment (actual) |
| MD07 | Required reserves |
| MD08 | Current account balances at the BOJ by institution type |
| MD09 | Monetary base and BOJ transactions |
| MD10 | Deposits by depositor type |
| MD11 | Deposits, cash, and loans |
| MD12 | Deposits, cash, and loans by prefecture |
| MD13 | Lending and deposit trends |
| MD14 | Time deposit balances and new receipts |
| LA01 | Loans by borrower type |
| LA02 | BOJ lending |
| LA03 | Other loan outstanding |
| LA04 | Commitment line contract amounts and utilization |
| LA05 | Major banks lending attitude survey |

### 5. Financial Institution Balance Sheets

| DB Code | Description |
| ------- | ----------- |
| BS01 | Bank of Japan accounts |
| BS02 | Assets and liabilities of private financial institutions |

### 6. Flow of Funds

| DB Code | Description |
| ------- | ----------- |
| FF | Flow of funds |

### 7. Other BOJ-Related

| DB Code | Description |
| ------- | ----------- |
| OB01 | BOJ transactions with the government |
| OB02 | Collateral held by the Bank of Japan |

### 8. Tankan

| DB Code | Description |
| ------- | ----------- |
| CO | Tankan (Short-term Economic Survey of Enterprises) |

### 9. Prices

| DB Code | Description |
| ------- | ----------- |
| PR01 | Corporate goods price index |
| PR02 | Corporate service price index |
| PR03 | Input and output price indices by manufacturing sector |
| PR04 | <Satellite index> Final demand and intermediate demand price indices |

### 10. Fiscal-Related

| DB Code | Description |
| ------- | ----------- |
| PF01 | Government fund flows |
| PF02 | Government debt |

### 11. Balance of Payments & BIS-Related

| DB Code | Description |
| ------- | ----------- |
| BP01 | Balance of payments statistics |
| BIS | BIS international banking statistics and international credit statistics (Japan) |
| DER | Regular market report on derivative transactions |

### 12. Other

| DB Code | Description |
| ------- | ----------- |
| OT | Other |

## Tools

### `boj_list_databases`

List all available BOJ statistical databases. No API call needed — uses static data.

| Parameter  | Required | Description                          |
| ---------- | -------- | ------------------------------------ |
| `category` | No       | Filter by category                   |
| `search`   | No       | Search by code or name               |

### `boj_get_metadata`

Get metadata (series codes, names, units, frequencies, layer structure) for a database.
The response now shows only rows with a valid `SERIES_CODE`, excluding non-selectable header rows.

| Parameter | Required | Description                    |
| --------- | -------- | ------------------------------ |
| `db`      | Yes      | Database code (e.g. `CO`)      |
| `lang`    | No       | `jp` (default) or `en`         |
| `limit`   | No       | Max entries (default 200, max 1000) |

### `boj_get_data_code`

Fetch time series data by series code(s). Max 250 series / 60,000 data points per request.
`code` must use exact `SERIES_CODE` values from `boj_get_metadata` (no DB prefix, no quote-delimited legacy formats). On invalid codes, the server returns close candidates and auto-retries when confidence is high.

| Parameter       | Required | Description                                         |
| --------------- | -------- | --------------------------------------------------- |
| `db`            | Yes      | Database code                                       |
| `code`          | Yes      | Comma-separated series codes (same frequency only)  |
| `lang`          | No       | `jp` (default) or `en`                              |
| `startDate`     | No       | Start date (format depends on frequency)            |
| `endDate`       | No       | End date                                            |
| `startPosition` | No       | Pagination offset from previous `NEXTPOSITION`      |

### `boj_get_data_layer`

Fetch time series data by hierarchical layer. Supports wildcard `*`. Max 1,250 series / 60,000 data points.

| Parameter       | Required | Description                                                  |
| --------------- | -------- | ------------------------------------------------------------ |
| `db`            | Yes      | Database code                                                |
| `layer`         | Yes      | Comma-separated layer values (e.g. `1,1,1`), `*` for all     |
| `frequency`     | Yes      | `CY`, `FY`, `CH`, `FH`, `Q`, `M`, `W`, or `D`                |
| `lang`          | No       | `jp` (default) or `en`                                       |
| `startDate`     | No       | Start date                                                   |
| `endDate`       | No       | End date                                                     |
| `startPosition` | No       | Pagination offset from previous `NEXTPOSITION`               |

## Date Parameter Behavior (Important)

- BOJ API date filters are period-based.
- If you pass `YYYY-MM-DD` or `YYYYMMDD`, the server normalizes them to BOJ-compatible period formats.
- For `D` (daily) and `W` (weekly) series, BOJ API filtering uses `YYYYMM` even though returned observations are daily/weekly dates.

## Rate Limiting

This server includes a built-in rate limiter (token bucket: 5 capacity, 1 req/sec refill) to comply with BOJ's guidelines against high-frequency access. Concurrent requests are also queued to avoid token over-issuance.

## Requirements

- Node.js >= 18.0.0

## Credits

This service uses the Bank of Japan Time Series Statistics API. The content of this service is not guaranteed by the Bank of Japan.
