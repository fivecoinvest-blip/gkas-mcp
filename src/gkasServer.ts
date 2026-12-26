import crypto from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PAYOUT_BANKS, DEFAULT_ENABLED_PAYOUT_BANKS } from "./payoutBankList.js";
import { validatePayoutAccount, validateRecipientName } from "./recipientValidation.js";

const DEMO_NOTICE =
  "DEMO ONLY — no real money moved. This hosted MCP server returns example output and integration guidance. Live payments must be called from your own backend with your approved merchant API key.";

const DEMO_API_KEY = "gk_demo_api_key_not_real";
const BASE_URL = "https://gpay.fun/api/v1";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function demoOrderNo(prefix: "PAYIN" | "PAYOUT"): string {
  return `${prefix}-DEMO-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
}

function toolText(value: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
      },
    ],
  };
}

function toolError(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

const SECTION_ORDER = ["overview", "approval", "connection", "payin", "payout", "webhook", "deployment", "errors", "tools"] as const;
type GuideTopic = (typeof SECTION_ORDER)[number];

function guideSection(topic: Exclude<GuideTopic, "overview">): string {
  switch (topic) {
    case "approval":
      return `## 1. Approval and API key
GKAS is an approval-based gateway. A live API key is issued only after approval.

1. Apply in Telegram: https://t.me/gpme_bot
2. Wait for admin approval. Pending accounts cannot call the live API.
3. After approval, copy your API key from @gpme_bot or the merchant dashboard.
4. Keep the API key on your backend server only. Never put it in browser code, mobile apps, or public repositories.
5. The IP whitelist is managed in @gpme_bot -> Settings -> Set IP Whitelist, or in Dashboard -> Settings -> IP Whitelist.`;
    case "connection":
      return `## 2. Connection
Base URL: ${BASE_URL}
Authentication header: Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
Amount limits: PHP 100.00 to PHP 50,000.00 per transaction
Order status: GET /order?orderNo=...
Wallet balance: GET /balance
All endpoints accept and return JSON. Keep requests server-side.`;
    case "payin":
      return `## 3. Pay-in (collect money)
Endpoint: POST ${BASE_URL}/pay/order
Required body field: amount (number, 100 to 50000)
Optional body fields: channel (default "GCASH"), notifyUrl (public https URL), metadata (object)
Optional header: Idempotency-Key: unique-key (use one key per intended order)

Example request body:
{
  "amount": 500,
  "channel": "GCASH",
  "notifyUrl": "https://yourdomain.com/webhooks/gkas"
}

Example response (201):
{
  "success": true,
  "data": {
    "orderNo": "PAYIN...",
    "tradeNo": "...",
    "amount": 500,
    "netAmount": 487.5,
    "merchantFee": 12.5,
    "paymentUrl": "https://...",
    "status": "pending"
  }
}

Send the customer to paymentUrl to pay. Wait for the signed webhook or poll GET /order to confirm success. Fees are illustrative; use the values returned by the API.`;
    case "payout":
      return `## 4. Payout (send money) — STRICT IP whitelist
Endpoint: POST ${BASE_URL}/proxy/order
Required fields: amount (100 to 50000), bankNumber, realname (recipient full name, first and last name)
Optional fields: bankCode (default "GCASH"), notifyUrl, metadata
Optional header: Idempotency-Key: unique-key

Payout rules:
- The caller IP MUST be in the merchant IP whitelist. Without a whitelisted IP the API returns 403 IP_WHITELIST_REQUIRED or 403 IP_NOT_WHITELISTED.
- This hosted MCP server is NOT whitelisted to send payouts for you. Demo output only.
- Live payout must run from the merchant's own server or VPS with a fixed public IP. Add that IP in @gpme_bot -> Settings -> Set IP Whitelist.
- The wallet must cover amount + fee. Fee is the merchant payout rate with a PHP 10.00 minimum. Only admin-enabled bank codes are accepted (default set: ${DEFAULT_ENABLED_PAYOUT_BANKS.join(", ")}).
- Never expose the API key in an Android/iOS app or browser. Route mobile requests through your backend.

Example request body:
{
  "amount": 1000,
  "bankNumber": "09360636936",
  "realname": "Juan Dela Cruz",
  "bankCode": "GCASH",
  "notifyUrl": "https://yourdomain.com/webhooks/gkas"
}

Example response (201):
{
  "success": true,
  "data": {
    "orderNo": "PAYOUT...",
    "tradeNo": "...",
    "amount": 1000,
    "merchantFee": 10,
    "destinationAccount": "09360636936",
    "bankCode": "GCASH",
    "status": "pending"
  }
}`;
    case "webhook":
      return `## 5. Webhooks
Pass notifyUrl on an order request, or save default webhook URLs in Dashboard -> Settings -> Webhook URLs. A per-order notifyUrl takes precedence.

Callbacks are JSON POST requests from GKAS.
Headers:
- X-GKAS-Signature: sha256=<hmac-sha256 hex>
- X-GKAS-Timestamp: <milliseconds>

The signature is HMAC-SHA256 of the EXACT raw request body, using your merchant API key as the secret. Verify it before parsing the JSON. Use a timing-safe comparison.

Events:
- payin.success: includes event, merchantId, orderNo, tradeNo, status, amount, netAmount, fee, channel, timestamp
- payout.success / payout.failed / payout.processing: includes event, merchantId, orderNo, tradeNo, status, amount, fee, recipient, timestamp

Handler rules:
- Return HTTP 200 quickly.
- Process idempotently using orderNo + status.
- GKAS retries network errors and 5xx responses up to 3 attempts (0s, 1s, 3s). 4xx responses are not retried.
- Webhook URL must be public http/https. Localhost and private IPs are blocked.

Node.js verification example:
import crypto from "node:crypto";
const expected = "sha256=" + crypto.createHmac("sha256", process.env.GKAS_API_KEY).update(rawBody, "utf8").digest("hex");
const a = Buffer.from(expected);
const b = Buffer.from(String(req.headers["x-gkas-signature"] || ""));
const ok = a.length === b.length && crypto.timingSafeEqual(a, b);`;
    case "deployment":
      return `## 6. Deployment checklist
1. Backend server with public HTTPS and a fixed egress IP (for payout whitelist).
2. Environment variables on the server:
   GKAS_BASE_URL=${BASE_URL}
   GKAS_API_KEY=<approved merchant API key>
   GKAS_WEBHOOK_SECRET=<same value as GKAS_API_KEY for signature checks>
3. Apply in @gpme_bot and wait for approval.
4. Add the server public IP in @gpme_bot -> Settings -> Set IP Whitelist (required for payout).
5. Add your webhook URL in the dashboard Settings, or send notifyUrl per order.
6. Implement POST /webhooks/gkas that verifies X-GKAS-Signature on the raw body and returns 200.
7. Test pay-in first, then payout with a small amount.
8. Keep API keys out of client-side code. Rotate the key in Settings if it leaks.`;
    case "errors":
      return `## 7. Error codes
Error response shape: { "success": false, "code": "CODE", "message": "..." }
400 INVALID_AMOUNT — amount missing, not numeric, or outside PHP 100.00 to 50,000.00
400 INVALID_BANK_CODE — bank code not enabled for payouts
400 INVALID_BANK_NUMBER — invalid recipient account number
400 INVALID_REALNAME — invalid recipient full name
400 INVALID_WEBHOOK_URL — notifyUrl is not a valid public URL
400 MISSING_ORDER_NO — GET /order without orderNo
401 MISSING_AUTH_HEADER — Authorization header missing
401 INVALID_API_KEY — API key invalid or inactive
403 IP_NOT_WHITELISTED — caller IP not on the merchant whitelist
403 IP_WHITELIST_REQUIRED — payout requires a non-empty IP whitelist
403 IP_BLOCKED — caller IP is blocked
404 ORDER_NOT_FOUND — order does not exist for this merchant
422 INSUFFICIENT_BALANCE — wallet cannot cover payout amount and fee
422 ACCOUNT_SUSPENDED — payouts are temporarily unavailable
422 SAFETY_LOCK — too many unpaid pending pay-in orders (50 in 15 minutes)
500 GATEWAY_ERROR — upstream gateway or processing error`;
    case "tools":
      return `## 8. Demo tools on this MCP server
- get_integration_guide — read this guide by topic
- create_payin — demo pay-in output (no real order)
- create_payout — demo payout output (no real money)
- simulate_webhook — sample webhook payload and headers
- verify_webhook_signature — check a webhook signature format
- check_integration — checklist before going live
- get_error_codes — list of API error codes

All payment tools here are DEMO ONLY. For live pay-in and payout, call ${BASE_URL} from the merchant backend after approval.`;
  }
}

function buildGuide(topic: GuideTopic): string {
  const header = `# GKAS B2B Payment Gateway — AI Integration Guide

IMPORTANT: This MCP server is DEMO + GUIDE only. No tool on this server moves real money. Live payments must be called from the merchant's own backend with an approved API key.

`;
  if (topic !== "overview") {
    return `${header}${guideSection(topic)}`;
  }
  return (
    header +
    [
      guideSection("approval"),
      guideSection("connection"),
      guideSection("payin"),
      guideSection("payout"),
      guideSection("webhook"),
      guideSection("deployment"),
      guideSection("errors"),
      guideSection("tools"),
    ].join("\n\n")
  );
}

export function createGkasMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: "gkas-payments",
      version: "1.0.0",
    },
    {
      capabilities: { tools: {} },
      instructions:
        "GKAS Payment Gateway MCP server (demo + integration guide). All payment tools return DEMO output only and never move money. Call get_integration_guide first to learn the live REST API. Live use requires an approved merchant account from @gpme_bot and an API key. Live payouts also require the merchant server IP in the IP whitelist.",
    }
  );

  server.registerTool(
    "get_integration_guide",
    {
      title: "GKAS Integration Guide",
      description:
        "Read the GKAS live integration guide for AI projects: approval, API key, pay-in, payout, IP whitelist, webhook verification, deployment, and error codes. Start here before building.",
      inputSchema: {
        topic: z
          .enum(SECTION_ORDER)
          .optional()
          .describe("Guide section. Use overview (default) for the full guide."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ topic }) => toolText(buildGuide((topic || "overview") as GuideTopic))
  );

  server.registerTool(
    "create_payin",
    {
      title: "Create Pay-in (Demo)",
      description:
        "DEMO ONLY. Returns an example pay-in response using the same rules as GET/POST /api/v1/pay/order. Does not create a real order or payment link. Use the live endpoint from your backend after approval.",
      inputSchema: {
        amount: z.coerce
          .number()
          .finite()
          .min(100, "Amount must be at least PHP 100.00")
          .max(50000, "Amount must be at most PHP 50,000.00")
          .describe("Amount in PHP, 100 to 50000"),
        channel: z.string().trim().min(1).max(20).default("GCASH").describe("Payment channel, default GCASH"),
        notifyUrl: z
          .string()
          .trim()
          .url()
          .optional()
          .describe("Optional public HTTPS webhook URL for the live order"),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ amount, channel, notifyUrl }) => {
      const gross = round2(amount);
      const fee = round2((gross * 2.5) / 100);
      const net = round2(gross - fee);
      const orderNo = demoOrderNo("PAYIN");
      return toolText({
        demo: true,
        warning: DEMO_NOTICE,
        request: {
          method: "POST",
          url: `${BASE_URL}/pay/order`,
          headers: { Authorization: "Bearer YOUR_API_KEY", "Content-Type": "application/json" },
          body: {
            amount: gross,
            channel,
            ...(notifyUrl ? { notifyUrl } : {}),
          },
        },
        response: {
          success: true,
          data: {
            orderNo,
            tradeNo: "H88-DEMO-PAYIN",
            amount: gross,
            netAmount: net,
            merchantFee: fee,
            paymentUrl: `https://demo.gpay.fun/checkout/${orderNo}`,
            status: "pending",
          },
        },
        notes: [
          "Fees above are illustrative (2.5% sample). Live fees depend on your merchant plan.",
          "No real order was created. No real payment link exists.",
          "For live pay-in: apply in @gpme_bot, wait for approval, then call the endpoint from your backend with your API key.",
        ],
      });
    }
  );

  server.registerTool(
    "create_payout",
    {
      title: "Create Payout (Demo)",
      description:
        "DEMO ONLY. Returns an example payout response using the same validation as /api/v1/proxy/order. Does not deduct wallet balance and does not send money. Live payout requires the merchant's own server with a whitelisted public IP.",
      inputSchema: {
        amount: z.coerce
          .number()
          .finite()
          .min(100, "Amount must be at least PHP 100.00")
          .max(50000, "Amount must be at most PHP 50,000.00")
          .describe("Payout amount in PHP, 100 to 50000"),
        bankCode: z
          .string()
          .trim()
          .min(1)
          .max(20)
          .default("GCASH")
          .describe("Destination bank/wallet code, e.g. GCASH, MAYA, GTB"),
        bankNumber: z.string().trim().min(1).describe("Recipient account number or wallet number"),
        realname: z.string().trim().min(1).describe("Recipient full name (first and last name)"),
        notifyUrl: z
          .string()
          .trim()
          .url()
          .optional()
          .describe("Optional public HTTPS webhook URL for the live payout"),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ amount, bankCode, bankNumber, realname, notifyUrl }) => {
      const code = bankCode.trim().toUpperCase();
      const bank = PAYOUT_BANKS.find((b) => b.code.toUpperCase() === code);
      if (!bank) {
        return toolError(
          `Invalid bankCode "${bankCode}". Enabled examples: ${DEFAULT_ENABLED_PAYOUT_BANKS.join(", ")}. The live enabled list is shown in your merchant dashboard.`
        );
      }
      const accountCheck = validatePayoutAccount(bank.code, bankNumber);
      if (!accountCheck.ok) return toolError(accountCheck.message);
      const nameCheck = validateRecipientName(realname);
      if (!nameCheck.ok) return toolError(nameCheck.message);

      const gross = round2(amount);
      const fee = Math.max(round2((gross * 1.0) / 100), 10);
      const gatewayCost = 4;
      const adminProfit = round2(fee - gatewayCost);
      const totalDeduction = round2(gross + fee);
      const orderNo = demoOrderNo("PAYOUT");
      return toolText({
        demo: true,
        warning: DEMO_NOTICE,
        requiresIpWhitelist: true,
        request: {
          method: "POST",
          url: `${BASE_URL}/proxy/order`,
          headers: { Authorization: "Bearer YOUR_API_KEY", "Content-Type": "application/json" },
          body: {
            amount: gross,
            bankNumber: accountCheck.normalized,
            realname: nameCheck.cleanName,
            bankCode: bank.code,
            ...(notifyUrl ? { notifyUrl } : {}),
          },
        },
        response: {
          success: true,
          data: {
            orderNo,
            tradeNo: "H88-DEMO-PAYOUT",
            amount: gross,
            merchantFee: fee,
            adminProfit,
            totalDeduction,
            destinationAccount: accountCheck.normalized,
            destinationName: nameCheck.cleanName,
            bankCode: bank.code,
            status: "pending",
          },
        },
        notes: [
          "DEMO ONLY. No wallet balance was deducted. No real payout was created.",
          "Fees above are illustrative (1% sample with PHP 10 minimum). Live fees follow your merchant plan.",
          "Live payout requires a whitelisted IP. Add your server public IP in @gpme_bot -> Settings -> Set IP Whitelist, then send payouts from that server.",
          "Never call the payout API from a browser or mobile app. Use your backend server.",
        ],
      });
    }
  );

  server.registerTool(
    "simulate_webhook",
    {
      title: "Simulate Webhook",
      description:
        "DEMO ONLY. Generates a sample signed GKAS webhook payload and headers for payin.success, payout.success, payout.failed, or payout.processing so the AI can see the exact format.",
      inputSchema: {
        event: z
          .enum(["payin.success", "payout.success", "payout.failed", "payout.processing"])
          .describe("Webhook event to simulate"),
        amount: z.coerce.number().finite().min(100).max(50000).default(500).describe("Sample amount in PHP"),
        orderNo: z.string().trim().max(80).optional().describe("Optional sample order number"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ event, amount, orderNo }) => {
      const isPayin = event === "payin.success";
      const gross = round2(amount);
      const fee = isPayin ? round2((gross * 2.5) / 100) : Math.max(round2((gross * 1.0) / 100), 10);
      const timestamp = Date.now();
      const payload = isPayin
        ? {
            event,
            merchantId: "M_DEMO",
            orderNo: orderNo || demoOrderNo("PAYIN"),
            tradeNo: "H88-DEMO-PAYIN",
            status: "success",
            amount: gross,
            netAmount: round2(gross - fee),
            fee,
            channel: "GCASH",
            timestamp,
          }
        : {
            event,
            merchantId: "M_DEMO",
            orderNo: orderNo || demoOrderNo("PAYOUT"),
            tradeNo: "H88-DEMO-PAYOUT",
            status: event.split(".")[1],
            amount: gross,
            fee,
            recipient: "09360636936",
            timestamp,
          };
      const rawBody = JSON.stringify(payload);
      const signature = crypto.createHmac("sha256", DEMO_API_KEY).update(rawBody, "utf8").digest("hex");
      return toolText({
        demo: true,
        warning: DEMO_NOTICE,
        request: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "GKAS-Webhook/3.0",
            "X-GKAS-Signature": `sha256=${signature}`,
            "X-GKAS-Timestamp": String(timestamp),
          },
          rawBody,
        },
        payload,
        verification: [
          "Signature is HMAC-SHA256 of the exact rawBody using your merchant API key as the secret.",
          "Header format: sha256=<hex>. Compare using a timing-safe function.",
          "Signature above uses a demo key, so it will not match your real API key.",
        ],
      });
    }
  );

  server.registerTool(
    "verify_webhook_signature",
    {
      title: "Verify Webhook Signature",
      description:
        "Checks whether X-GKAS-Signature matches the HMAC-SHA256 of the raw request body using the provided API key. Use for tests only; prefer running this check on your own backend. This server does not store inputs.",
      inputSchema: {
        rawBody: z.string().min(1).describe("Exact raw request body string"),
        signatureHeader: z.string().min(1).describe("Value of X-GKAS-Signature, e.g. sha256=<hex>"),
        apiKey: z.string().min(1).describe("Merchant API key or demo key used as HMAC secret"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ rawBody, signatureHeader, apiKey }) => {
      const expected = `sha256=${crypto.createHmac("sha256", apiKey).update(rawBody, "utf8").digest("hex")}`;
      const a = Buffer.from(expected, "utf8");
      const b = Buffer.from(signatureHeader.trim(), "utf8");
      const matches = a.length === b.length && crypto.timingSafeEqual(a, b);
      return toolText({
        matches,
        headerFormatValid: /^sha256=[0-9a-f]{64}$/i.test(signatureHeader.trim()),
        note: matches
          ? "Signature matches this raw body and API key."
          : "Signature does not match. Check that you used the exact raw body (no re-stringify) and the correct API key.",
        security: "For production, verify on your own server. Do not send real API keys to untrusted tools. This MCP server is stateless and does not store inputs.",
      });
    }
  );

  server.registerTool(
    "check_integration",
    {
      title: "Check Integration Readiness",
      description:
        "Returns a pre-launch checklist for a live GKAS integration. Mark each item true when done. Nothing is stored.",
      inputSchema: {
        approvedAccount: z.boolean().default(false).describe("Merchant application approved in @gpme_bot"),
        apiKeyConfigured: z.boolean().default(false).describe("GKAS_API_KEY set on the backend server"),
        backendServerReady: z.boolean().default(false).describe("Project deployed on a server with public HTTPS"),
        serverIpWhitelisted: z.boolean().default(false).describe("Server public IP added to the merchant IP whitelist (required for payout)"),
        webhookEndpointReady: z.boolean().default(false).describe("Public HTTPS webhook endpoint responds 200"),
        webhookSignatureVerified: z.boolean().default(false).describe("Webhook handler verifies X-GKAS-Signature on the raw body"),
        idempotencyImplemented: z.boolean().default(false).describe("Idempotency-Key used for payin and payout"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (input) => {
      const items: Array<{ id: string; label: string; done: boolean; action: string }> = [
        {
          id: "approvedAccount",
          label: "Merchant account approved",
          done: input.approvedAccount,
          action: "Apply in https://t.me/gpme_bot and wait for admin approval.",
        },
        {
          id: "apiKeyConfigured",
          label: "API key on backend",
          done: input.apiKeyConfigured,
          action: "Set GKAS_API_KEY in server env. Never put it in browser or mobile code.",
        },
        {
          id: "backendServerReady",
          label: "Backend deployed with HTTPS",
          done: input.backendServerReady,
          action: "Deploy to a VPS or cloud server. Use HTTPS for webhooks.",
        },
        {
          id: "serverIpWhitelisted",
          label: "Server IP whitelisted",
          done: input.serverIpWhitelisted,
          action: "Add the server public IP in @gpme_bot -> Settings -> Set IP Whitelist. Required for live payout.",
        },
        {
          id: "webhookEndpointReady",
          label: "Webhook endpoint ready",
          done: input.webhookEndpointReady,
          action: "Create a public HTTPS POST endpoint that returns HTTP 200.",
        },
        {
          id: "webhookSignatureVerified",
          label: "Webhook signature check",
          done: input.webhookSignatureVerified,
          action: "Verify X-GKAS-Signature = sha256 HMAC of raw body with your API key.",
        },
        {
          id: "idempotencyImplemented",
          label: "Idempotency-Key implemented",
          done: input.idempotencyImplemented,
          action: "Send a unique Idempotency-Key header for each payin and payout.",
        },
      ];
      const missing = items.filter((i) => !i.done);
      return toolText({
        demo: true,
        readyForLive: missing.length === 0,
        completed: items.filter((i) => i.done).length,
        total: items.length,
        checklist: items,
        nextSteps: missing.map((i) => ({ item: i.label, action: i.action })),
        reminder: "This hosted MCP server is demo + guide only. Live calls go from your backend to https://gpay.fun/api/v1.",
      });
    }
  );

  server.registerTool(
    "get_error_codes",
    {
      title: "GKAS API Error Codes",
      description: "Returns the list of live GKAS API error codes, HTTP statuses, and meanings.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      toolText({
        baseUrl: BASE_URL,
        errorShape: { success: false, code: "ERROR_CODE", message: "Description of the error" },
        errors: [
          { status: 400, code: "INVALID_AMOUNT", meaning: "Amount is not numeric or outside PHP 100.00 to 50,000.00" },
          { status: 400, code: "INVALID_BANK_CODE", meaning: "Payout bank code is not enabled" },
          { status: 400, code: "INVALID_BANK_NUMBER", meaning: "Invalid payout recipient account number" },
          { status: 400, code: "INVALID_REALNAME", meaning: "Invalid payout recipient full name" },
          { status: 400, code: "INVALID_WEBHOOK_URL", meaning: "notifyUrl is not a valid public URL" },
          { status: 400, code: "MISSING_ORDER_NO", meaning: "Status request is missing orderNo" },
          { status: 401, code: "MISSING_AUTH_HEADER", meaning: "Bearer API key is missing" },
          { status: 401, code: "INVALID_API_KEY", meaning: "API key is invalid or inactive" },
          { status: 403, code: "IP_NOT_WHITELISTED", meaning: "Caller IP is not on the merchant whitelist" },
          { status: 403, code: "IP_WHITELIST_REQUIRED", meaning: "Payout requires a non-empty IP whitelist" },
          { status: 403, code: "IP_BLOCKED", meaning: "Caller IP is blocked" },
          { status: 404, code: "ORDER_NOT_FOUND", meaning: "Order does not exist for this merchant" },
          { status: 422, code: "INSUFFICIENT_BALANCE", meaning: "Wallet cannot cover payout amount and fee" },
          { status: 422, code: "ACCOUNT_SUSPENDED", meaning: "Payouts are temporarily unavailable" },
          { status: 422, code: "SAFETY_LOCK", meaning: "Too many unpaid pending pay-in orders (50 in 15 minutes)" },
          { status: 500, code: "GATEWAY_ERROR", meaning: "Unexpected gateway or upstream error" },
        ],
      })
  );

  return server;
}
