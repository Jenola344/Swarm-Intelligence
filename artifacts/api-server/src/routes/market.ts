import { Router, type IRouter } from "express";

const router: IRouter = Router();

const COINGECKO_IDS: Record<string, string> = {
  ETH: "ethereum",
  BTC: "bitcoin",
  USDT: "tether",
  BNB: "binancecoin",
  SOL: "solana",
  MATIC: "matic-network",
  AVAX: "avalanche-2",
  LINK: "chainlink",
  UNI: "uniswap",
  AAVE: "aave",
};

const TOKEN_NAMES: Record<string, string> = {
  ETH: "Ethereum",
  BTC: "Bitcoin",
  USDT: "Tether",
  BNB: "BNB",
  SOL: "Solana",
  MATIC: "Polygon",
  AVAX: "Avalanche",
  LINK: "Chainlink",
  UNI: "Uniswap",
  AAVE: "Aave",
};

function getSignal(change24h: number): "bullish" | "bearish" | "neutral" {
  if (change24h > 3) return "bullish";
  if (change24h < -3) return "bearish";
  return "neutral";
}

async function fetchCoinGeckoPrice(coinId: string): Promise<{
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
} | null> {
  try {
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`;
    const response = await fetch(url, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json() as Record<string, {
      usd: number;
      usd_24h_change: number;
      usd_24h_vol: number;
      usd_market_cap: number;
    }>;
    return data[coinId] ?? null;
  } catch {
    return null;
  }
}

const FALLBACK_PRICES: Record<string, { price: number; change24h: number }> = {
  ETH: { price: 3247.82, change24h: 5.2 },
  BTC: { price: 67834.12, change24h: 2.8 },
  USDT: { price: 1.0, change24h: 0.01 },
  BNB: { price: 412.56, change24h: -1.3 },
  SOL: { price: 178.34, change24h: 8.7 },
  MATIC: { price: 0.8734, change24h: -2.1 },
  AVAX: { price: 38.92, change24h: 4.5 },
  LINK: { price: 18.45, change24h: 3.2 },
  UNI: { price: 11.23, change24h: -0.8 },
  AAVE: { price: 124.67, change24h: 6.1 },
};

router.get("/market/prices", async (_req, res) => {
  const symbols = Object.keys(COINGECKO_IDS);
  const coinIds = Object.values(COINGECKO_IDS).join(",");

  let liveData: Record<string, {
    usd: number;
    usd_24h_change: number;
    usd_24h_vol: number;
    usd_market_cap: number;
  }> = {};

  try {
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`;
    const response = await fetch(url, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (response.ok) {
      liveData = await response.json() as typeof liveData;
    }
  } catch {
    // use fallback
  }

  const prices = symbols.map((symbol) => {
    const coinId = COINGECKO_IDS[symbol]!;
    const live = liveData[coinId];
    const fallback = FALLBACK_PRICES[symbol] ?? { price: 1.0, change24h: 0 };
    const price = live?.usd ?? fallback.price;
    const change24h = live?.usd_24h_change ?? fallback.change24h;
    return {
      symbol,
      name: TOKEN_NAMES[symbol] ?? symbol,
      price,
      change24h,
      volume24h: live?.usd_24h_vol ?? 0,
      marketCap: live?.usd_market_cap ?? 0,
      signal: getSignal(change24h),
    };
  });

  res.json(prices);
});

router.get("/market/token/:symbol", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const coinId = COINGECKO_IDS[symbol];
  const fallback = FALLBACK_PRICES[symbol] ?? { price: 1.0, change24h: 0 };

  let price = fallback.price;
  let change24h = fallback.change24h;

  if (coinId) {
    const live = await fetchCoinGeckoPrice(coinId);
    if (live) {
      price = live.usd;
      change24h = live.usd_24h_change;
    }
  }

  res.json({
    symbol,
    name: TOKEN_NAMES[symbol] ?? symbol,
    price,
    change24h,
    volume24h: 0,
    marketCap: 0,
    signal: getSignal(change24h),
  });
});

export default router;
