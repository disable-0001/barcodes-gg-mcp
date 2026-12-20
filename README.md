# Barcodes.gg MCP server

Barcodes.gg runs a free public [MCP](https://modelcontextprotocol.io) server for sneakers and streetwear.
An AI client sends a UPC, EAN or GTIN barcode or a style code, and the server returns the product.
The server also checks the check digit of a barcode.

- Endpoint: `https://barcodes.gg/mcp`
- Transport: Streamable HTTP, JSON answers, no session
- Authentication: none, and you do not need an account
- Tools: `lookup_barcode`, `lookup_style_code`, `validate_barcode` (all read-only)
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

The examples below are real calls to the endpoint on 6 December 2026.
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
  "paid_data": "This server returns no prices. Resale prices (StockX and Alias, per size) are in the Barcodes.gg price API (https://barcodes.gg/sneaker-price-api), and the barcode of every size is in the barcode API (https://barcodes.gg/barcode-lookup-api)."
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
  "paid_data": "This server returns no prices. Resale prices (StockX and Alias, per size) are in the Barcodes.gg price API (https://barcodes.gg/sneaker-price-api), and the barcode of every size is in the barcode API (https://barcodes.gg/barcode-lookup-api)."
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

- Each network can make 60 calls a minute and 3,000 calls a day. A network is one IPv4 address or one IPv6 /48.
- Past the limit, the server returns HTTP 429 with a JSON-RPC error and `Retry-After: 60`.
- The server keeps no session and no account. It answers each call on its own.

## Prices and per-size barcodes

The MCP server returns no prices.
Resale prices per size (StockX and Alias) come from the [Barcodes.gg price API](https://barcodes.gg/sneaker-price-api), and the barcode of every size of a style code comes from the [Barcodes.gg barcode API](https://barcodes.gg/barcode-lookup-api).
The API has a free trial. See the [plans](https://barcodes.gg/pricing).

## Links

- MCP server page: https://barcodes.gg/mcp-server
- Barcodes.gg barcode API: https://barcodes.gg/barcode-lookup-api
- Barcodes.gg price API: https://barcodes.gg/sneaker-price-api
- Free barcode lookup: https://barcodes.gg/sneaker-barcode-lookup
- Free style-code lookup: https://barcodes.gg/style-code-lookup

## License

The documentation and `server.json` in this repository use the [MIT License](LICENSE).
The data that the server returns belongs to Barcodes.gg.
