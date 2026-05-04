export const EXPENSE_CATEGORIES = [
  "Food",
  "Rent",
  "Subscription",
  "Transport",
  "Entertainment",
] as const;

export const INCOME_CATEGORIES = ["Salary", "Dividends"] as const;

export const ALL_CATEGORIES = [
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES,
] as const;

export type Category = (typeof ALL_CATEGORIES)[number];
