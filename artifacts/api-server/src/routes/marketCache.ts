export type MarketToken = {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  signal: "bullish" | "bearish" | "neutral";
};

export type CacheEntry = {
  data: MarketToken[];
  fetchedAt: number;
  isLive: boolean;
};

const COINGECKO_IDS: Record<string, string> = {
  ETH:  "ethereum",
  BTC:  "bitcoin",
  SOL:  "solana",
  BNB:  "binancecoin",
  AVAX: "avalanche-2",
  LINK: "chainlink",
  UNI:  "uniswap",
  AAVE: "aave",
  MATIC:"matic-network",
  USDT: "tether",
};

const TOKEN_NAMES: Record<string, string> = {
  ETH:  "Ethereum",
  BTC:  "Bitcoin",
  SOL:  "Solana",
  BNB:  "BNB",
  AVAX: "Avalanche",
  LINK: "Chainlink",
  UNI:  "Uniswap",
  AAVE: "Aave",
  MATIC:"Polygon",
  USDT: "Tether",
};

const FALLBACK_PRICES: Record<string, { price: number; change24h: number }> = {
  ETH:  { price: 3247.82,  change24h: 5.2  },
  BTC:  { price: 67834.12, change24h: 2.8  },
  SOL:  { price: 178.34,   change24h: 8.7  },
  BNB:  { price: 412.56,   change24h: -1.3 },
  AVAX: { price: 38.92,    change24h: 4.5  },
  LINK: { price: 18.45,    change24h: 3.2  },
  UNI:  { price: 11.23,    change24h: -0.8 },
  AAVE: { price: 124.67,   change24h: 6.1  },
  MATIC:{ price: 0.8734,   change24h: -2.1 },
  USDT: { price: 1.0,      change24h: 0.01 },
};

export function getSignal(change24h: number): "bullish" | "bearish" | "neutral" {
  if (change24h > 5) return "bullish";
  if (change24h < -5) return "bearish";
  return "neutral";
}

let cache: CacheEntry | null = null;
export const CACHE_TTL_MS = 30_000;

async function fetchAllPrices(): Promise<CacheEntry> {
  const coinIds = Object.values(COINGECKO_IDS).join(",");
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`;

  let rawData: Record<string, { usd: number; usd_24h_change: number; usd_24h_vol: number; usd_market_cap: number }> = {};
  let isLive = false;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      rawData = await res.json() as typeof rawData;
      isLive = true;
    }
  } catch {
    // fall through to fallback
  }

  const data: MarketToken[] = Object.entries(COINGECKO_IDS).map(([symbol, coinId]) => {
    const live = rawData[coinId];
    const fallback = FALLBACK_PRICES[symbol] ?? { price: 1.0, change24h: 0 };
    const price     = live?.usd ?? fallback.price;
    const change24h = live?.usd_24h_change ?? fallback.change24h;
    return {
      symbol,
      name: TOKEN_NAMES[symbol] ?? symbol,
      price,
      change24h,
      volume24h: live?.usd_24h_vol    ?? 0,
      marketCap: live?.usd_market_cap ?? 0,
      signal: getSignal(change24h),
    };
  });

  return { data, fetchedAt: Date.now(), isLive };
}

export async function getCachedPrices(): Promise<CacheEntry> {
  if (!cache || Date.now() - cache.fetchedAt > CACHE_TTL_MS) {
    cache = await fetchAllPrices();
  }
  return cache;
}
