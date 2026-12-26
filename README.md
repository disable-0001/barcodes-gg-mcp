# Barcodes.gg MCP server: barcode (UPC, EAN, GTIN) and style-code lookup for sneakers

An MCP server for barcode and product lookup: Barcodes.gg runs a free public [MCP](https://modelcontextprotocol.io) server that finds sneakers and streetwear by UPC, EAN, GTIN or style code.
An AI client sends a UPC, EAN or GTIN barcode or a style code, and the server returns the product.
The server also checks the check digit of a barcode.
With an optional API token, the same endpoint also returns resale prices, price history, eBay sold prices, size barcodes and customs estimates.
The catalogue holds more than 3.18 million size-mapped barcodes for more than 1.94 million products, with US, UK and EU sizes.

- Endpoint: `https://barcodes.gg/mcp`
- Transport: Streamable HTTP, JSON answers, no session
- Authentication: none for the 3 free tools. An optional Bearer token adds 6 more tools.
- Free tools: `lookup_barcode`, `lookup_style_code`, `validate_barcode` (all read-only)
- Token tools: `lookup_prices`, `lookup_price_history`, `lookup_sold_prices`, `lookup_size_barcodes`, `lookup_customs_tariffs`, `estimate_import_cost` (all read-only)
- Registry name: `gg.barcodes/lookup` in the [official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=gg.barcodes)
- Page: https://barcodes.gg/mcp-server

This repository holds the documentation and the `server.json` for the MCP Registry.
Barcodes.gg hosts the server. You do not need to install or run code.

## Add the server to your client

**Claude Code**

```sh
claude mcp add --transport http barcodes https://barcodes.gg/mcp
```

**Claude Desktop and claude.ai**

Open Settings, Connectors. Select "Add custom connector" and paste `https://barcodes.gg/mcp`.

If your Claude Desktop version reads only `claude_desktop_config.json`, use the `mcp-remote` bridge (Node.js must be installed):

```json
{
  "mcpServers": {
    "barcodes": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://barcodes.gg/mcp"]
    }
  }
}
```

**Cursor**

Add this to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "barcodes": {
      "url": "https://barcodes.gg/mcp"
    }
  }
}
```

**VS Code**

```sh
code --add-mcp "{\"name\":\"barcodes\",\"type\":\"http\",\"url\":\"https://barcodes.gg/mcp\"}"
```

**ChatGPT**

Turn on developer mode in Settings, Apps. Create an app with the URL `https://barcodes.gg/mcp` and no authentication.

**Other clients**

Add `https://barcodes.gg/mcp` as a remote MCP server of type HTTP (Streamable HTTP).

## Tools

The examples below are real anonymous calls to the endpoint on 20 December 2026.
Each tool returns the result as JSON text and as `structuredContent`.

### lookup_barcode

Finds the product of a UPC, EAN or GTIN barcode: name, brand, style code, size and the public Barcodes.gg page.

Input:

```json
{ "barcode": "198731430934" }
```

`barcode` must have 8 to 15 digits.

Output:

```json
{
  "barcode": "198731430934",
  "name": "Nike Air Max 270 Premium Summit White Mineral Slate",
  "brand": "Nike",
  "style_code": "IO9883-105",
  "size": "US 7.5 / UK 6.5 / EU 40.5",
  "page_url": "https://barcodes.gg/barcode/198731430934",
  "image_url": "https://barcodes.gg/barcode/198731430934/image",
  "paid_data": "This server returns no prices without a Bearer token. Send Authorization: Bearer YOUR_API_TOKEN to unlock resale prices, price history, all size barcodes, and customs estimates here, or use the REST APIs at https://barcodes.gg/sneaker-price-api and https://barcodes.gg/barcode-lookup-api."
}
```

### lookup_style_code

Finds the product of a style code (SKU): name, brand, the number of size barcodes on file and the public product page.

Input:

```json
{ "style_code": "DD1391-100" }
```

Output:

```json
{
  "style_code": "DD1391-100",
  "name": "Nike Dunk Low Retro White Black Panda",
  "brand": "Nike",
  "size_barcodes": 19,
  "product_url": "https://barcodes.gg/product/nike-dunk-low-retro-white-black-panda-dd1391-100",
  "paid_data": "This server returns no prices without a Bearer token. Send Authorization: Bearer YOUR_API_TOKEN to unlock resale prices, price history, all size barcodes, and customs estimates here, or use the REST APIs at https://barcodes.gg/sneaker-price-api and https://barcodes.gg/barcode-lookup-api."
}
```

### validate_barcode

Checks a GTIN-8, UPC-A, UPC-E, EAN-13, GTIN-14 or ISBN barcode: its type, its check digit and whether it is valid.

Input:

```json
{ "barcode": "198731430934" }
```

Output:

```json
{
  "valid": true,
  "detected_type": "UPC",
  "normalized": "198731430934",
  "reasons": []
}
```

### Raw JSON-RPC call

```sh
curl -s https://barcodes.gg/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"lookup_style_code","arguments":{"style_code":"DD1391-100"}}}'
```

## Limits

- Without an API token, each network can make 20 lookups a day. A network is one IPv4 address or one IPv6 /48.
- All networks without a token also share an hourly limit. Past a limit, the tool returns a result with `isError: true`.
- With a valid API token: 60 calls a minute and 3,000 calls a day, and the calls of your plan.
- Past 60 requests a minute, the server returns HTTP 429 with a JSON-RPC error and `Retry-After: 60`.
- The server keeps no session and no account. It answers each call on its own.

## Optional Bearer authentication (prices, history, eBay sold prices, size barcodes, customs)

Anonymous calls need no account and return only the three free tools above (`lookup_barcode`, `lookup_style_code`, `validate_barcode`).

Send an API token in the header `Authorization: Bearer YOUR_API_TOKEN` to the same endpoint (`https://barcodes.gg/mcp`).
The server then lists six more tools. They use the abilities and the call allowance of your plan.

| Tool | What it returns | Cost |
|---|---|---|
| `lookup_prices` | Resale prices per size from 13 marketplaces (StockX and Alias included), with an indicative `payout_estimate`. Input: a style code or a barcode. | 1 call on a hit, 0 on a miss. Needs the `prices` ability. |
| `lookup_price_history` | Daily min, median and max resale asks over 1 to 365 days. | 1 call on a hit, 0 on a miss. Needs the `prices` ability. |
| `lookup_sold_prices` | Live search of eBay sold listings for any keyword, a style code or a barcode: the median and average price without most wrong matches, the units sold, the sell-through rate, and up to 200 listings with price and date. 16 eBay sites, up to 3 years. | 1 call per answered search, 0 when eBay does not answer. Needs the `prices` ability. One account has 200 sold searches a day. |
| `lookup_size_barcodes` | The barcode of every size of a style code. | 1 call on a hit. Needs the `lookup-barcode-sku` ability. |
| `lookup_customs_tariffs` | Candidate footwear tariff codes for DE and GB. | Free, 0 calls. |
| `estimate_import_cost` | Indicative duty, VAT and landed cost for DE and GB. | Free, 0 calls. |

### Example: eBay sold prices (`lookup_sold_prices`)

Ask the AI client: "What did a used Dyson V11 sell for on ebay.co.uk in the last 90 days?" The client sends:

```json
{ "q": "dyson v11", "site": "co.uk", "condition": "used", "min_price": 80 }
```

The summary of the answer on 26 December 2026, shortened:

```json
{
  "currency": "GBP", "median": 124.94, "average": 131.5, "min": 80.12, "max": 298.23,
  "sales_used": 214, "units_sold": 224, "listings_sold": 210, "listings_unsold": 108, "sell_through": 0.6604
}
```

`min_price` keeps spare parts out. After the summary come the sold listings with title, price, shipping, date and eBay link.
The same search in Python and Node.js, for one item or a CSV list: [ebay-sold-prices-api](https://github.com/disable-0001/ebay-sold-prices-api).

## REST API

The same token also works with the Barcodes.gg REST API (`https://barcodes.gg/api/v2/...`):

- [Price API](https://barcodes.gg/sneaker-price-api): resale prices per size from 13 marketplaces with the `sites` parameter, led by StockX, Alias (GOAT), Laced, eBay and Poizon. One call goes from a barcode to its size and price. Batch prices take 25 style codes in one call (`POST /api/v2/prices/batch`). Daily price history covers 1 to 365 days; a day without a stored price has no point.
- [eBay sold listings API](https://barcodes.gg/ebay-sold-listings-api): what any product sold for on eBay (`GET /api/v2/prices/sold`).
- [Barcode API](https://barcodes.gg/barcode-lookup-api): barcode and style code lookups, and bulk lookups of 100 barcodes in one call.
- Customs API for DE and GB: free with any token.
- Developer files: [OpenAPI 3.1](https://barcodes.gg/openapi.json), [Postman v2.1 collection](https://barcodes.gg/postman.json), clients for [Python](https://github.com/disable-0001/barcodes-gg-python), [Ruby](https://github.com/disable-0001/barcodes-gg-ruby), [Go](https://github.com/disable-0001/barcodes-gg-go), [Rust](https://github.com/disable-0001/barcodes-gg-rust), [PHP](https://github.com/disable-0001/barcodes-gg-php), [Dart and Flutter](https://github.com/disable-0001/barcodes-gg-dart), [TypeScript](https://github.com/Murked/barcodes-js-sdk), and a public [status page](https://barcodes.gg/status).

A new account can test the API with 250 calls in 7 days, without a payment method. The test and every paid plan include both barcode lookups and resale prices. A miss costs no call. See the [plans](https://barcodes.gg/pricing).

## Links

- Documentation and examples of the price API: https://github.com/disable-0001/sneaker-price-api
- MCP server page: https://barcodes.gg/mcp-server
- eBay sold prices in an AI client: https://barcodes.gg/ebay-mcp-server
- Apify Actors: [eBay sold prices](https://apify.com/barcodesgg/ebay-sold-prices), [sneaker prices](https://apify.com/barcodesgg/sneaker-resale-price-api), [barcode validator](https://apify.com/barcodesgg/barcode-validator)
- Barcodes.gg barcode API: https://barcodes.gg/barcode-lookup-api
- Barcodes.gg price API: https://barcodes.gg/sneaker-price-api
- Free barcode lookup: https://barcodes.gg/sneaker-barcode-lookup
- Free style-code lookup: https://barcodes.gg/style-code-lookup

## License

The documentation and `server.json` in this repository use the [MIT License](LICENSE).
The data that the server returns belongs to Barcodes.gg.
