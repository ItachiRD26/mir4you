const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=wemix-token&vs_currencies=usd";
const CACHE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_FALLBACK_USD = 0.26;

let cachedRate: number | null = null;
let cachedAt = 0;

export async function getWemixUsdRate(fallbackUsd: number = DEFAULT_FALLBACK_USD): Promise<number> {
  const now = Date.now();
  if (cachedRate !== null && now - cachedAt < CACHE_TTL_MS) {
    return cachedRate;
  }

  try {
    const res = await fetch(COINGECKO_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
    const data = await res.json();
    const usd = data?.["wemix-token"]?.usd;
    if (typeof usd !== "number" || usd <= 0) throw new Error("Invalid CoinGecko response");
    cachedRate = usd;
    cachedAt = now;
    return usd;
  } catch {
    cachedRate = fallbackUsd;
    cachedAt = now;
    return cachedRate;
  }
}
