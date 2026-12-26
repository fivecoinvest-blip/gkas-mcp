# GKAS Payments MCP Server — Philippine Payment Gateway API for AI Agents (GCash, Maya, QRPh, Bank Payouts)

**GKAS Payments MCP** is a free, remote Model Context Protocol (MCP) server that helps AI agents and developers integrate a **Philippine payment gateway** — GCash and QRPh pay-in, GCash/Maya/GoTyme/bank payouts, and signed webhooks — into apps for the Philippines.

> **DEMO + GUIDE ONLY.** No tool on this server moves real money. Every payment tool returns example output with `demo: true`. Live payments must be called from your own backend with an approved merchant API key.

- **Hosted MCP endpoint:** `https://gpay.fun/mcp`
- **AI/LLM guide (llms.txt):** [`https://gpay.fun/llms.txt`](https://gpay.fun/llms.txt)
- **Transport:** Streamable HTTP
- **Authentication:** none on the hosted server (demo + guide only)
- **Live REST API base URL:** `https://gpay.fun/api/v1`
- **Merchant approval:** [@gpme_bot on Telegram](https://t.me/gpme_bot)
- **Country focus:** Philippines (PHP)
- **Public repository:** `https://github.com/fivecoinvest-blip/gkas-mcp`

## What is GKAS Payments MCP?

GKAS Payments MCP is an **AI-ready payment integration guide for the Philippines**. Connect it to Claude, ChatGPT, Grok, Cursor, or any MCP-compatible client. Then ask the AI to explain the live GKAS API, generate sample pay-in and payout requests, simulate signed webhooks, or check your launch checklist.

It is made for:

- **Philippine online stores and e-commerce** that accept GCash or QRPh payments.
- **SaaS, billing, and subscription apps** that collect PHP payments.
- **Lending, remittance, payroll, and payout platforms** that send money to GCash, Maya, GoTyme, and Philippine bank accounts.
- **Developers in the Philippines** building with Laravel/PHP, Node.js, Express, WordPress, WooCommerce, or Shopify.
- **AI builders** who want an MCP server for Philippine fintech and payment workflows.

## Philippine payment flows

| Flow | What it does | Live API endpoint |
| --- | --- | --- |
| **Pay-in (collect PHP)** | Create a GCash/QRPh payment order and send the customer to the payment URL | `POST https://gpay.fun/api/v1/pay/order` |
| **Payout (send PHP)** | Send funds to GCash, Maya, GoTyme, or supported Philippine bank accounts | `POST https://gpay.fun/api/v1/proxy/order` |
| **Order status** | Check whether a pay-in or payout succeeded | `GET https://gpay.fun/api/v1/order?orderNo=...` |
| **Wallet balance** | Read the merchant wallet balance | `GET https://gpay.fun/api/v1/balance` |
| **Webhooks** | Receive signed `payin.success` and payout status events | Your public HTTPS endpoint |

Live amount range: **PHP 100.00 to PHP 50,000.00 per transaction**. All endpoints use JSON and `Authorization: Bearer YOUR_API_KEY`.

## Connect the MCP server

Add this remote MCP server to your AI client:

```json
{
  "mcpServers": {
    "gkas-payments": {
      "url": "https://gpay.fun/mcp"
    }
  }
}
```

Ask the AI to call `get_integration_guide` first. It returns the full guide for approval, API key, pay-in, payout, IP whitelist, webhooks, deployment, and error codes.

### For AI agents and crawlers

- **llms.txt:** [`https://gpay.fun/llms.txt`](https://gpay.fun/llms.txt) — short guide for LLMs, with the MCP URL, tool list, and live API info.
- **MCP info page:** [`https://gpay.fun/mcp`](https://gpay.fun/mcp) — open in a browser for connection details.
- **robots.txt:** `https://gpay.fun/robots.txt` — links to `/llms.txt` and `/mcp`.
- **Sitemap:** `https://gpay.fun/sitemap.xml`

### Example prompts

- "Read the GKAS integration guide and show me how to accept GCash payments in a Philippine online store."
- "Generate a Node.js webhook handler for GKAS pay-in events in the Philippines."
- "Show a demo payout to Maya and explain the IP whitelist rule."
- "Check my launch checklist for a Philippine payment gateway integration."
- "Paano mag-integrate ng GCash pay-in at payout API sa Laravel para sa online shop sa Pilipinas?"

## MCP tools

| Tool | What it does |
| --- | --- |
| `get_integration_guide` | Full integration guide by topic: overview, approval, connection, payin, payout, webhook, deployment, errors, tools |
| `create_payin` | Demo pay-in response. Creates no real order or payment link |
| `create_payout` | Demo payout response with the same checks as the live API. Moves no real money |
| `simulate_webhook` | Sample signed webhook payload and headers for pay-in and payout events |
| `verify_webhook_signature` | Checks `X-GKAS-Signature` (HMAC-SHA256) against a raw body and key |
| `check_integration` | Pre-launch checklist for a live integration |
| `get_error_codes` | Live API error codes, HTTP statuses, and meanings |

All payment tools return `demo: true`. The server is stateless and stores no inputs.

## Going live in the Philippines

The hosted MCP server is not a live payment gateway. To accept real PHP payments:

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
  index.ts               Express HTTP server with /mcp endpoint
  gkasServer.ts          MCP server factory and tool definitions
  payoutBankList.ts      Payout bank codes and defaults
  recipientValidation.ts Payout account and recipient name checks
Dockerfile
```

## FAQ — Philippine payment gateway and MCP

**Is this a live GCash payment gateway?**
No. The hosted MCP server is demo + guide only. Live GCash, QRPh, and bank payouts run through `https://gpay.fun/api/v1` from your own backend after merchant approval.

**How do I get a live API key for the Philippines payment API?**
Apply in [@gpme_bot](https://t.me/gpme_bot), wait for approval, then copy the API key from the bot or merchant dashboard.

**Which payout destinations are supported?**
Default enabled codes are GCash (`GCASH`), Maya (`MAYA`), and GoTyme Bank (`GTB`). More Philippine banks can be enabled in the merchant dashboard.

**Why is the payout IP whitelist required?**
It protects merchant wallets. Live payout only accepts requests from a public IP that you add in @gpme_bot -> Settings -> Set IP Whitelist.

**Does this work with Claude, ChatGPT, Grok, and Cursor?**
Yes. Use the remote Streamable HTTP endpoint `https://gpay.fun/mcp` in any MCP-compatible client.

**Do I need to install anything to try the hosted server?**
No. The hosted server runs at `https://gpay.fun/mcp`. Clone this repository only if you want to run your own copy locally or with Docker.

## Para sa mga developer sa Pilipinas

Ang GKAS Payments MCP ay gabay at demo para sa **payment gateway sa Pilipinas**. Puwede mong tanungin ang AI tungkol sa **GCash API**, **Maya payout**, **QRPh**, **bank transfer payout**, at **webhook signature** bago ka mag-integrate. Lahat ng tools dito ay demo lang at walang totoong pera na gumagalaw. Para sa live payments, mag-apply muna sa [@gpme_bot](https://t.me/gpme_bot), gamitin ang API key sa backend server, at ilagay ang server IP sa whitelist para sa payout.

## Security

- The server is stateless. It stores no inputs and no database exists.
- `verify_webhook_signature` is for tests. In production, verify signatures on your own server and do not send real API keys to untrusted tools.
- The hosted server has no access to any merchant wallet or live API key.

## License

MIT
