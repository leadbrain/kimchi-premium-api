/**
 * Kimchi Premium Calculator
 * Compares Korean exchange prices (Upbit) with global prices (Binance)
 * to calculate the "Kimchi Premium" for BTC, ETH, SOL
 */

const UPBIT_API = "https://api.upbit.com/v1/ticker";
const BINANCE_API = "https://api.binance.com/api/v3/ticker/price";
const EXCHANGE_RATE_API = "https://api.exchangerate-api.com/v4/latest/USD";

export interface CoinPremium {
  coin: string;
  upbit_krw: number;
  global_usd: number;
  global_krw: number;  // USD price × exchange rate
  premium_pct: number;
  signal: "premium_high" | "premium_normal" | "premium_low" | "discount";
}

export interface KimchiPremiumResponse {
  timestamp: string;
  usd_krw_rate: number;
  coins: CoinPremium[];
  overall_signal: string;
}

const COINS = [
  { symbol: "BTC", upbit: "KRW-BTC", binance: "BTCUSDT" },
  { symbol: "ETH", upbit: "KRW-ETH", binance: "ETHUSDT" },
  { symbol: "SOL", upbit: "KRW-SOL", binance: "SOLUSDT" },
  { symbol: "XRP", upbit: "KRW-XRP", binance: "XRPUSDT" },
];

function classifySignal(premiumPct: number): CoinPremium["signal"] {
  if (premiumPct >= 5) return "premium_high";
  if (premiumPct >= 1) return "premium_normal";
  if (premiumPct >= -1) return "premium_low";
  return "discount";
}

async function getUpbitPrices(): Promise<Record<string, number>> {
  const markets = COINS.map((c) => c.upbit).join(",");
  const res = await fetch(`${UPBIT_API}?markets=${markets}`);
  if (!res.ok) throw new Error(`Upbit API error: ${res.status}`);

  const data = (await res.json()) as Array<{ market: string; trade_price: number }>;
  const prices: Record<string, number> = {};
  for (const item of data) {
    prices[item.market] = item.trade_price;
  }
  return prices;
}

async function getBinancePrices(): Promise<Record<string, number>> {
  const symbols = COINS.map((c) => c.binance);
  const res = await fetch(`${BINANCE_API}`);
  if (!res.ok) throw new Error(`Binance API error: ${res.status}`);

  const data = (await res.json()) as Array<{ symbol: string; price: string }>;
  const prices: Record<string, number> = {};
  for (const item of data) {
    if (symbols.includes(item.symbol)) {
      prices[item.symbol] = parseFloat(item.price);
    }
  }
  return prices;
}

async function getUsdKrwRate(): Promise<number> {
  const res = await fetch(EXCHANGE_RATE_API);
  if (!res.ok) throw new Error(`Exchange rate API error: ${res.status}`);

  const data = (await res.json()) as { rates: Record<string, number> };
  return data.rates.KRW;
}

export async function calculateKimchiPremium(): Promise<KimchiPremiumResponse> {
  const [upbitPrices, binancePrices, usdKrwRate] = await Promise.all([
    getUpbitPrices(),
    getBinancePrices(),
    getUsdKrwRate(),
  ]);

  const coins: CoinPremium[] = COINS.map((coin) => {
    const upbitKrw = upbitPrices[coin.upbit] || 0;
    const globalUsd = binancePrices[coin.binance] || 0;
    const globalKrw = globalUsd * usdKrwRate;
    const premiumPct = globalKrw > 0 ? ((upbitKrw - globalKrw) / globalKrw) * 100 : 0;

    return {
      coin: coin.symbol,
      upbit_krw: Math.round(upbitKrw),
      global_usd: Math.round(globalUsd * 100) / 100,
      global_krw: Math.round(globalKrw),
      premium_pct: Math.round(premiumPct * 100) / 100,
      signal: classifySignal(premiumPct),
    };
  });

  const avgPremium = coins.reduce((sum, c) => sum + c.premium_pct, 0) / coins.length;
  let overallSignal: string;
  if (avgPremium >= 5) overallSignal = "FOMO — Korean market overheated";
  else if (avgPremium >= 2) overallSignal = "Elevated premium — moderate bullish sentiment in Korea";
  else if (avgPremium >= 0) overallSignal = "Normal range — no significant divergence";
  else overallSignal = "Discount — Korean market underpricing vs global";

  return {
    timestamp: new Date().toISOString(),
    usd_krw_rate: Math.round(usdKrwRate * 100) / 100,
    coins,
    overall_signal: overallSignal,
  };
}
