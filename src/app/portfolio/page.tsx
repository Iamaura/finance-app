import Link from "next/link";
import { getPortfolio } from "@/lib/stocks";
import { AddStockDialog } from "@/components/add-stock-dialog";
import { PortfolioTable } from "@/components/portfolio-table";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const { rows, total, hasApiKey } = await getPortfolio();
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio</h1>
          <p className="text-sm text-muted-foreground">
            Stocks refresh automatically when older than 24 hours.
          </p>
        </div>
        <AddStockDialog />
      </div>

      {!hasApiKey ? (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          No Alpha Vantage API key configured. Prices won&apos;t update until
          you add one in{" "}
          <Link href="/settings" className="underline">
            Settings
          </Link>
          .
        </div>
      ) : null}

      <PortfolioTable rows={rows} total={total} />
    </div>
  );
}
