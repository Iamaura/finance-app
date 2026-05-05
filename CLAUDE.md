# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — start Next.js dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)
- `npx prisma migrate dev --name <name>` — create + apply a migration to `prisma/dev.db`
- `npx prisma generate` — regenerate the Prisma client after editing `schema.prisma`
- `npx prisma studio` — open the local DB browser

There is no test runner configured.

## Stack

Next.js 16 (App Router) + React 19, TypeScript, Tailwind v4 (PostCSS), shadcn/ui (style `base-nova`, neutral, Lucide icons; aliases in `components.json`), TanStack Query, react-hook-form + Zod, Prisma 6 over SQLite (`prisma/dev.db`, configured via `DATABASE_URL`).

Note `AGENTS.md`: Next 16 has breaking changes from prior versions — consult `node_modules/next/dist/docs/` before authoring routing/data/cache code rather than relying on memory.

## Architecture

The app is a single-user personal finance + investment tracker ("WealthTracker"). Routes under `src/app/`: `dashboard`, `transactions`, `portfolio`. The root layout (`src/app/layout.tsx`) forces `dark` mode, mounts `NavSidebar`, and wraps children in `Providers` (a client component that owns the `QueryClient` and the Sonner `Toaster`).

Data flow is **server-first via server actions**, not API routes:

- `src/actions/*.ts` are `"use server"` modules (`transactions.ts`, `stocks.ts`). Mutations validate input with Zod, write through Prisma, then call `revalidatePath` for each affected route. When adding a mutation, revalidate **every** page that reads the touched model — e.g. transaction writes revalidate both `/transactions` and `/dashboard`.
- `src/lib/db.ts` exports a singleton `PrismaClient` cached on `globalThis` to survive dev hot reload — always import `db` from here, never construct `new PrismaClient()`.
- `src/lib/aggregations.ts` (`getDashboardData`) and `src/lib/stocks.ts` (`getPortfolio`, `getPortfolioValue`) are server-only read helpers that page components call directly. Page components are RSCs that `await` these helpers; client components receive the data as props.

**Stock pricing.** `getPortfolio` lazily refreshes prices via Yahoo Finance's keyless chart endpoint (`query1.finance.yahoo.com/v8/finance/chart/<TICKER>`, reading `chart.result[0].meta.regularMarketPrice`). A row is considered stale if `lastPrice` is null or `lastUpdated` is older than 24h, and only stale rows trigger a `fetchStockPrice` call (which writes the new price back to the DB). Per-row fetch errors are captured into `PortfolioRow.error` rather than thrown, so the table can render partial data. The endpoint is unofficial — if it starts returning 401/429, `fetchStockPrice` is the single place to swap providers.

**Domain model** (`prisma/schema.prisma`): `Transaction` (type is the string `"INCOME"` | `"EXPENSE"`, no enum at the DB level — the union is enforced in Zod and TS) and `Stock` (keyed by `ticker`). Net worth = `portfolioValue + totalIncome − totalExpense`.

**Categories** are a closed set in `src/lib/categories.ts` (`EXPENSE_CATEGORIES`, `INCOME_CATEGORIES`). The Zod schema in `src/actions/transactions.ts` uses `ALL_CATEGORIES`, so adding a category requires editing only that file.

**Path alias** `@/*` → `src/*` (see `tsconfig.json`).
