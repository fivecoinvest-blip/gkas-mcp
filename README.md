# GKAS Payments MCP Server

Demo tools and integration guide for **GKAS B2B payments** (GCash/QRPh pay-in, payout, and signed webhooks) for Philippine businesses.

> **DEMO + GUIDE ONLY.** No tool on this server moves real money. Every payment tool returns example output with `demo: true`. Live payments must be called from your own backend with an approved merchant API key.

- **Hosted MCP endpoint:** `https://gpay.fun/mcp`
- **Transport:** Streamable HTTP
- **Authentication:** none on the hosted server (demo + guide only)
- **Live REST API base URL:** `https://gpay.fun/api/v1`
- **Merchant approval:** [@gpme_bot](https://t.me/gpme_bot)

## Connect

Add this server to any MCP client that supports remote Streamable HTTP servers, such as Claude, Cursor, ChatGPT, or Grok.

```json
{
  "mcpServers": {
    "gkas-payments": {
      "url": "https://gpay.fun/mcp"
    }
  }
}
```

Ask the AI to call `get_integration_guide` first. It returns the full setup guide for approval, API key, pay-in, payout, IP whitelist, webhooks, deployment, and error codes.

## Tools

| Tool | What it does |
| --- | --- |
| `get_integration_guide` | Full integration guide by topic: overview, approval, connection, payin, payout, webhook, deployment, errors, tools |
| `create_payin` | Demo pay-in response. Creates no real order or payment link |
| `create_payout` | Demo payout response with the same checks as the live API. Moves no real money |
| `simulate_webhook` | Sample signed webhook payload and headers for pay-in and payout events |
| `verify_webhook_signature` | Checks `X-GKAS-Signature` (HMAC-SHA256) against a raw body and key |
| `check_integration` | Pre-launch checklist for a live integration |
| `get_error_codes` | Live API error codes, HTTP statuses, and meanings |

## Going live

The hosted MCP server is not a live payment gateway. To accept real payments:

1. Apply for a merchant account in [@gpme_bot](https://t.me/gpme_bot) and wait for approval.
2. Copy your live API key after approval. Keep it on your backend server only.
3. Call `https://gpay.fun/api/v1` from your backend with `Authorization: Bearer YOUR_API_KEY`.
4. Add your server public IP in @gpme_bot -> Settings -> Set IP Whitelist. **Live payout requires a whitelisted IP.**
5. Verify `X-GKAS-Signature` on the exact raw webhook body with your API key.

Never put the API key in browser code, mobile apps, or public repositories.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

The MCP endpoint is then at `http://localhost:3000/mcp`.

Build and run production:

```bash
npm run build
npm start
```

Environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |

## Docker

```bash
docker build -t gkas-mcp .
docker run --rm -p 3000:3000 gkas-mcp
```

## Project structure

```text
src/
  index.ts              Express HTTP server with /mcp endpoint
  gkasServer.ts         MCP server factory and tool definitions
  payoutBankList.ts     Payout bank codes and defaults
  recipientValidation.ts Payout account and recipient name checks
Dockerfile
```

## Security

- The server is stateless. It stores no inputs and no database exists.
- `verify_webhook_signature` is for tests. In production, verify signatures on your own server and do not send real API keys to untrusted tools.
- The hosted server has no access to any merchant wallet or live API key.

## License

MIT
