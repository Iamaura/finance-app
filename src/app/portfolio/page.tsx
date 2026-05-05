import { getPortfolio } from "@/lib/stocks";
import { AddStockDialog } from "@/components/add-stock-dialog";
import { PortfolioTable } from "@/components/portfolio-table";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const { rows, total } = await getPortfolio();
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio</h1>
          <p className="text-sm text-muted-foreground">
            Prices come from Yahoo Finance and refresh after 24 hours.
          </p>
        </div>
        <AddStockDialog />
      </div>

      <PortfolioTable rows={rows} total={total} />
    </div>
  );
}
