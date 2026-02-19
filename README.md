# boj-mcp

MCP (Model Context Protocol) server for the [Bank of Japan (BOJ) Time Series Statistics API](https://www.stat-search.boj.or.jp/).

Access 40+ BOJ statistical databases — interest rates, money supply, FX rates, Tankan survey, balance of payments, price indices, and more — directly from AI assistants like Claude.

## Quick Start

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "boj": {
      "command": "npx",
      "args": ["-y", "boj-mcp"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add boj -- npx -y boj-mcp
```

## Tools

### `boj_list_databases`

List all available BOJ statistical databases. No API call needed — uses a static list of 40+ databases.

| Parameter  | Required | Description                          |
| ---------- | -------- | ------------------------------------ |
| `category` | No       | Filter by category                   |
| `search`   | No       | Search by code or name               |

### `boj_get_metadata`

Get metadata (series codes, names, units, frequencies, layer structure) for a database.

| Parameter | Required | Description                    |
| --------- | -------- | ------------------------------ |
| `db`      | Yes      | Database code (e.g. `CO`)      |
| `lang`    | No       | `jp` (default) or `en`         |

### `boj_get_data_code`

Fetch time series data by series code(s). Max 250 series / 60,000 data points per request.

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

## Usage Examples

**Find databases about prices:**
> "List BOJ databases related to prices"

**Get Tankan DI data:**
> "Get the Tankan business conditions DI for large manufacturing enterprises from 2024 Q1 to 2025 Q4"

**Check FX rates:**
> "Show me the USD/JPY exchange rate data for December 2025"

**Browse balance of payments:**
> "Get the current account balance from the balance of payments statistics for January 2025"

## Date Formats

| Frequency            | Format   | Example              |
| -------------------- | -------- | -------------------- |
| Calendar/Fiscal Year | `YYYY`   | `2025`               |
| Semi-Annual          | `YYYYHH` | `202501` (1st half)  |
| Quarterly            | `YYYYQQ` | `202502` (Q2)        |
| Monthly/Weekly/Daily | `YYYYMM` | `202512` (December)  |

## Rate Limiting

This server includes a built-in rate limiter (token bucket: 5 capacity, 1 req/sec refill) to comply with BOJ's guidelines against high-frequency access.

## Requirements

- Node.js >= 18.0.0

## License

MIT
