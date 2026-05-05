"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { fetchStockPrice } from "@/lib/stocks";

const StockInput = z.object({
  ticker: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z.\-]{1,10}$/, "Invalid ticker"),
  shares: z.number().positive(),
});

export async function addStock(input: { ticker: string; shares: number }) {
  const { ticker, shares } = StockInput.parse(input);

  let lastPrice: number | null = null;
  try {
    lastPrice = await fetchStockPrice(ticker);
  } catch {
    lastPrice = null;
  }

  await db.stock.upsert({
    where: { ticker },
    create: { ticker, shares, lastPrice },
    update: { shares, ...(lastPrice != null ? { lastPrice } : {}) },
  });
  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
}

export async function deleteStock(ticker: string) {
  await db.stock.delete({ where: { ticker } });
  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
}

export type RefreshResult = {
  refreshed: number;
  failures: { ticker: string; error: string }[];
};

export async function refreshAllPrices(): Promise<RefreshResult> {
  const stocks = await db.stock.findMany({ orderBy: { ticker: "asc" } });
  const failures: { ticker: string; error: string }[] = [];
  let refreshed = 0;

  for (const s of stocks) {
    try {
      const price = await fetchStockPrice(s.ticker);
      await db.stock.update({
        where: { ticker: s.ticker },
        data: { lastPrice: price },
      });
      refreshed++;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch";
      console.error(`[refreshAllPrices] ${s.ticker}: ${message}`);
      failures.push({ ticker: s.ticker, error: message });
    }
  }

  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
  return { refreshed, failures };
}
