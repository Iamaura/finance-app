"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

const API_KEY = "ALPHA_VANTAGE_API_KEY";

export async function getApiKey(): Promise<string | null> {
  const row = await db.setting.findUnique({ where: { key: API_KEY } });
  return row?.value ?? process.env.ALPHA_VANTAGE_API_KEY ?? null;
}

export async function setApiKey(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    await db.setting
      .delete({ where: { key: API_KEY } })
      .catch(() => undefined);
  } else {
    await db.setting.upsert({
      where: { key: API_KEY },
      create: { key: API_KEY, value: trimmed },
      update: { value: trimmed },
    });
  }
  revalidatePath("/settings");
  revalidatePath("/portfolio");
}
