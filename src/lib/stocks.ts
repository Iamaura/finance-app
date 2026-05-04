import { db } from "@/lib/db";
import { getApiKey } from "@/actions/settings";

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

export async function fetchStockPrice(
  ticker: string,
  apiKey: string
): Promise<number> {
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(
    ticker
  )}&apikey=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Alpha Vantage HTTP ${res.status}`);
  }
  const json = (await res.json()) as Record<string, unknown>;

  if (json["Note"] || json["Information"]) {
    throw new Error(
      String(json["Note"] ?? json["Information"] ?? "Rate limited")
    );
  }
  const quote = json["Global Quote"] as Record<string, string> | undefined;
  const priceStr = quote?.["05. price"];
  const price = priceStr ? Number(priceStr) : NaN;
  if (!Number.isFinite(price) || price <= 0) {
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
  hasApiKey: boolean;
}> {
  const stocks = await db.stock.findMany({ orderBy: { ticker: "asc" } });
  const apiKey = await getApiKey();

  const rows: PortfolioRow[] = await Promise.all(
    stocks.map(async (s) => {
      const stale =
        s.lastPrice == null ||
        Date.now() - s.lastUpdated.getTime() > TWENTY_FOUR_HOURS;

      if (!stale || !apiKey) {
        return {
          ticker: s.ticker,
          shares: s.shares,
          lastPrice: s.lastPrice,
          lastUpdated: s.lastUpdated,
          value: s.lastPrice != null ? s.shares * s.lastPrice : null,
          error: !apiKey && s.lastPrice == null ? "No API key" : null,
        };
      }

      try {
        const price = await fetchStockPrice(s.ticker, apiKey);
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
        return {
          ticker: s.ticker,
          shares: s.shares,
          lastPrice: s.lastPrice,
          lastUpdated: s.lastUpdated,
          value: s.lastPrice != null ? s.shares * s.lastPrice : null,
          error: err instanceof Error ? err.message : "Failed to fetch",
        };
      }
    })
  );

  const total = rows.reduce((sum, r) => sum + (r.value ?? 0), 0);
  return { rows, total, hasApiKey: !!apiKey };
}

export async function getPortfolioValue(): Promise<number> {
  const stocks = await db.stock.findMany();
  return stocks.reduce(
    (sum, s) => sum + (s.lastPrice != null ? s.shares * s.lastPrice : 0),
    0
  );
}
