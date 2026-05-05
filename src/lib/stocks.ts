import { db } from "@/lib/db";

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

export async function fetchStockPrice(ticker: string): Promise<number> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    ticker
  )}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; WealthTracker/1.0; +https://localhost)",
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Yahoo Finance HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    chart?: {
      result?: Array<{ meta?: { regularMarketPrice?: number } }> | null;
      error?: { description?: string } | null;
    };
  };

  if (json.chart?.error) {
    throw new Error(json.chart.error.description ?? "Yahoo Finance error");
  }
  const price = json.chart?.result?.[0]?.meta?.regularMarketPrice;
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    throw new Error(`No price returned for ${ticker}`);
  }
  return price;
}

export type PortfolioRow = {
  ticker: string;
  shares: number;
  lastPrice: number | null;
  lastUpdated: Date;
  value: number | null;
  error: string | null;
};

export async function getPortfolio(): Promise<{
  rows: PortfolioRow[];
  total: number;
}> {
  const stocks = await db.stock.findMany({ orderBy: { ticker: "asc" } });

  const rows: PortfolioRow[] = await Promise.all(
    stocks.map(async (s) => {
      const stale =
        s.lastPrice == null ||
        Date.now() - s.lastUpdated.getTime() > TWENTY_FOUR_HOURS;

      if (!stale) {
        return {
          ticker: s.ticker,
          shares: s.shares,
          lastPrice: s.lastPrice,
          lastUpdated: s.lastUpdated,
          value: s.lastPrice != null ? s.shares * s.lastPrice : null,
          error: null,
        };
      }

      try {
        const price = await fetchStockPrice(s.ticker);
        const updated = await db.stock.update({
          where: { ticker: s.ticker },
          data: { lastPrice: price },
        });
        return {
          ticker: updated.ticker,
          shares: updated.shares,
          lastPrice: price,
          lastUpdated: updated.lastUpdated,
          value: price * updated.shares,
          error: null,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to fetch";
        console.error(`[getPortfolio] ${s.ticker}: ${message}`);
        return {
          ticker: s.ticker,
          shares: s.shares,
          lastPrice: s.lastPrice,
          lastUpdated: s.lastUpdated,
          value: s.lastPrice != null ? s.shares * s.lastPrice : null,
          error: message,
        };
      }
    })
  );

  const total = rows.reduce((sum, r) => sum + (r.value ?? 0), 0);
  return { rows, total };
}

export async function getPortfolioValue(): Promise<number> {
  const stocks = await db.stock.findMany();
  return stocks.reduce(
    (sum, s) => sum + (s.lastPrice != null ? s.shares * s.lastPrice : 0),
    0
  );
}
