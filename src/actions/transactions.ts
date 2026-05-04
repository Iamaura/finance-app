"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { ALL_CATEGORIES } from "@/lib/categories";

const TransactionInput = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum(ALL_CATEGORIES),
  amount: z.number().positive(),
  date: z.coerce.date(),
  description: z.string().optional(),
  isRecurring: z.boolean().optional(),
});

export type TransactionInput = z.infer<typeof TransactionInput>;

export async function createTransaction(input: TransactionInput) {
  const data = TransactionInput.parse(input);
  await db.transaction.create({ data });
  revalidatePath("/transactions");
  revalidatePath("/dashboard");
}

export async function listTransactions(opts?: {
  search?: string;
  type?: "INCOME" | "EXPENSE";
}) {
  return db.transaction.findMany({
    where: {
      ...(opts?.type ? { type: opts.type } : {}),
      ...(opts?.search
        ? {
            OR: [
              { description: { contains: opts.search } },
              { category: { contains: opts.search } },
            ],
          }
        : {}),
    },
    orderBy: { date: "desc" },
  });
}

export async function deleteTransaction(id: string) {
  await db.transaction.delete({ where: { id } });
  revalidatePath("/transactions");
  revalidatePath("/dashboard");
}
