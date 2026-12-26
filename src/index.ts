import express, { type Request, type Response } from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createGkasMcpServer } from "./gkasServer.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, mcp-session-id, mcp-protocol-version, Last-Event-ID",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version",
};

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "4mb" }));

app.use((req, res, next) => {
  for (const [key, value] of Object.entries(CORS_HEADERS)) res.setHeader(key, value);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
});

app.get("/", (_req, res) => {
  res.json({
    name: "GKAS Payments MCP Server",
    description:
      "Demo + integration guide for GKAS B2B payments (GCash/QRPh pay-in, payout, signed webhooks). This server never moves real money.",
    mcpEndpoint: "/mcp",
    transport: "streamable-http",
    authentication: "none (demo + guide only)",
    hostedEndpoint: "https://gpay.fun/mcp",
    liveApi: "https://gpay.fun/api/v1",
    approval: "https://t.me/gpme_bot",
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

async function handleMcp(req: Request, res: Response) {
  const server = createGkasMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}

app.post("/mcp", async (req, res) => {
  try {
    await handleMcp(req, res);
  } catch (error) {
    console.error("[mcp] request error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

app.get("/mcp", async (req, res) => {
  if (req.accepts(["text/html", "application/json"]) === "text/html") {
    res.type("html").send(
      `<!doctype html><html><head><meta charset="utf-8"><title>GKAS Payments MCP</title></head><body style="font-family:system-ui;max-width:720px;margin:40px auto;line-height:1.5;padding:0 16px"><h1>GKAS Payments MCP Server</h1><p>This is a demo + integration guide MCP server for GKAS B2B payments. It never moves real money.</p><p><strong>MCP endpoint (Streamable HTTP):</strong> <code>https://gpay.fun/mcp</code><br><strong>Authentication:</strong> none (demo only)</p><p>Live payments require an approved merchant account and API key from <a href="https://t.me/gpme_bot">@gpme_bot</a>. Live payouts require a whitelisted server IP.</p><p>Connect an MCP client such as Claude, Cursor, ChatGPT, or Grok to the endpoint above, then call <code>get_integration_guide</code>.</p></body></html>`
    );
    return;
  }
  try {
    await handleMcp(req, res);
  } catch (error) {
    console.error("[mcp] GET error:", error);
    if (!res.headersSent) {
      res.status(405).json({
        jsonrpc: "2.0",
        error: { code: -32000, message: "Method not allowed" },
        id: null,
      });
    }
  }
});

app.delete("/mcp", async (req, res) => {
  try {
    await handleMcp(req, res);
  } catch (error) {
    console.error("[mcp] DELETE error:", error);
    if (!res.headersSent) {
      res.status(405).json({
        jsonrpc: "2.0",
        error: { code: -32000, message: "Method not allowed" },
        id: null,
      });
    }
  }
});

app.listen(PORT, HOST, () => {
  console.log(`GKAS Payments MCP server listening on http://${HOST}:${PORT}/mcp`);
});
