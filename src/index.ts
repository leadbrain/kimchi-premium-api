import { Hono } from "hono";
import { cors } from "hono/cors";
import { paymentMiddlewareFromConfig } from "@x402/hono";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactSvmScheme } from "@x402/svm/exact/server";
import { calculateKimchiPremium } from "./kimchi";

type Bindings = {
  RECIPIENT_ADDRESS: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// CORS for browser access
app.use("*", cors());

// Health check (free)
app.get("/", (c) => {
  return c.json({
    service: "Kimchi Premium API",
    version: "1.0.0",
    description:
      "Real-time BTC/ETH/SOL/XRP Kimchi Premium Index — Korea vs Global exchange price spread",
    endpoints: {
      "/": "This info (free)",
      "/kimchi-premium": "Premium data ($0.003/call via x402, Solana USDC)",
    },
    source: "Upbit (KR) vs Binance (Global)",
    pricing: "$0.003 per call via x402 protocol",
  });
});

// x402 payment middleware for paid endpoint
app.use(
  "/kimchi-premium",
  async (c, next) => {
    const recipient = c.env.RECIPIENT_ADDRESS;
    if (!recipient) {
      return c.json({ error: "Payment recipient not configured" }, 500);
    }

    const routes = {
      "/kimchi-premium": {
        accepts: {
          scheme: "exact",
          payTo: recipient,
          price: "$0.003",
          network: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp" as const,
        },
        description: "BTC/ETH/SOL/XRP Kimchi Premium Index",
      },
    };

    const facilitator = new HTTPFacilitatorClient({
      url: "https://facilitator.payai.network",
    });

    const middleware = paymentMiddlewareFromConfig(
      routes,
      facilitator,
      [{ network: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp", server: new ExactSvmScheme() }],
    );

    return middleware(c, next);
  }
);

// Paid endpoint: Kimchi Premium data
app.get("/kimchi-premium", async (c) => {
  try {
    const data = await calculateKimchiPremium();
    return c.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return c.json({ error: "Failed to fetch price data", detail: message }, 502);
  }
});

export default app;
