# 🥬 Kimchi Premium API

Real-time **Kimchi Premium Index** — the price spread between Korean and global crypto exchanges, powered by [x402](https://x402.org) micropayments.

## What is the Kimchi Premium?

The "Kimchi Premium" refers to the price difference for cryptocurrencies on Korean exchanges (like Upbit) compared to global exchanges (like Binance). It's a key indicator of Korean market sentiment and capital flow dynamics.

## Pricing

**$0.003 per call** via x402 protocol (Solana USDC)

No API keys. No subscriptions. Just pay-per-call with USDC on Solana.

## Endpoints

| Endpoint | Auth | Description |
|---|---|---|
| `GET /` | Free | Service info |
| `GET /kimchi-premium` | x402 | Premium data for BTC, ETH, SOL, XRP |

## Usage

### Free — Service Info
```bash
curl https://kimchi-premium-api.leadbrain.workers.dev/
```

### Paid — Kimchi Premium Data
Without payment, you'll receive a `402 Payment Required` response with payment instructions:

```bash
curl https://kimchi-premium-api.leadbrain.workers.dev/kimchi-premium
# → 402 + x402 payment details
```

Use any x402-compatible client to pay and retrieve data automatically.

### Response Example
```json
{
  "timestamp": "2026-02-25T00:45:00.000Z",
  "usd_krw_rate": 1448.5,
  "coins": [
    {
      "coin": "BTC",
      "upbit_krw": 142500000,
      "global_usd": 96500.00,
      "global_krw": 139812250,
      "premium_pct": 1.92,
      "signal": "premium_normal"
    },
    {
      "coin": "ETH",
      "upbit_krw": 4050000,
      "global_usd": 2750.00,
      "global_krw": 3983375,
      "premium_pct": 1.67,
      "signal": "premium_normal"
    }
  ],
  "overall_signal": "Normal range — no significant divergence"
}
```

### Signal Classification
| Signal | Premium Range | Meaning |
|---|---|---|
| `premium_high` | ≥ 5% | FOMO — Korean market overheated |
| `premium_normal` | 1% ~ 5% | Elevated bullish sentiment |
| `premium_low` | -1% ~ 1% | Normal range |
| `discount` | < -1% | Korean market underpricing |

## Data Sources

- **Korean prices**: [Upbit](https://upbit.com) (largest Korean exchange)
- **Global prices**: [Binance](https://binance.com) (largest global exchange)
- **Exchange rate**: [ExchangeRate-API](https://exchangerate-api.com) (USD/KRW)

## Tech Stack

- **Runtime**: Cloudflare Workers
- **Framework**: [Hono](https://hono.dev)
- **Payments**: [x402](https://x402.org) protocol (Solana USDC)
- **Facilitator**: [PayAI](https://payai.network)

## x402 Protocol

This API uses the [x402 protocol](https://x402.org) for micropayments:

1. Client calls `/kimchi-premium`
2. Server responds `402` with payment requirements
3. Client signs a USDC transfer on Solana
4. Client retries with `X-PAYMENT` header
5. Facilitator verifies & settles payment
6. Server returns data

No API keys needed. Any x402-compatible agent or client can pay automatically.

## License

MIT
