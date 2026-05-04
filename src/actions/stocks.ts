"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { fetchStockPrice } from "@/lib/stocks";
import { getApiKey } from "@/actions/settings";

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

  const apiKey = await getApiKey();
  let lastPrice: number | null = null;
  if (apiKey) {
    try {
      lastPrice = await fetchStockPrice(ticker, apiKey);
    } catch {
      lastPrice = null;
    }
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
