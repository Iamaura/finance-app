import { db } from "@/lib/db";
import { getPortfolioValue } from "@/lib/stocks";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
} from "date-fns";

export type MonthBucket = {
  month: string;
  income: number;
  expense: number;
};

async function sumByType(type: "INCOME" | "EXPENSE", from?: Date, to?: Date) {
  const r = await db.transaction.aggregate({
    _sum: { amount: true },
    where: {
      type,
      ...(from || to
        ? {
            date: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
  });
  return r._sum.amount ?? 0;
}

export async function getDashboardData() {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const [totalIncome, totalExpense, monthExpense, portfolioValue] =
    await Promise.all([
      sumByType("INCOME"),
      sumByType("EXPENSE"),
      sumByType("EXPENSE", monthStart, monthEnd),
      getPortfolioValue(),
    ]);

  const netWorth = portfolioValue + totalIncome - totalExpense;

  const months: MonthBucket[] = [];
  for (let i = 5; i >= 0; i--) {
    const ref = subMonths(now, i);
    const start = startOfMonth(ref);
    const end = endOfMonth(ref);
    const [income, expense] = await Promise.all([
      sumByType("INCOME", start, end),
      sumByType("EXPENSE", start, end),
    ]);
    months.push({
      month: format(start, "MMM"),
      income,
      expense,
    });
  }

  return {
    netWorth,
    portfolioValue,
    totalIncome,
    totalExpense,
    monthExpense,
    months,
  };
}
