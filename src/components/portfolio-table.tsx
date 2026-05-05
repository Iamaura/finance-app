"use client";

import { useTransition } from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Trash2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteStock, refreshAllPrices } from "@/actions/stocks";
import { formatCurrency } from "@/lib/format";

type Row = {
  ticker: string;
  shares: number;
  lastPrice: number | null;
  lastUpdated: Date;
  value: number | null;
  error: string | null;
};

export function PortfolioTable({
  rows,
  total,
}: {
  rows: Row[];
  total: number;
}) {
  const [pending, startTransition] = useTransition();
  const [refreshing, startRefresh] = useTransition();

  function onDelete(ticker: string) {
    startTransition(async () => {
      try {
        await deleteStock(ticker);
        toast.success(`Removed ${ticker}`);
      } catch {
        toast.error("Failed to delete");
      }
    });
  }

  function onRefresh() {
    startRefresh(async () => {
      try {
        const { refreshed, failures } = await refreshAllPrices();
        if (failures.length === 0) {
          toast.success(`Refreshed ${refreshed} ticker${refreshed === 1 ? "" : "s"}`);
        } else {
          const first = failures[0];
          toast.error(
            `Failed ${failures.length}/${rows.length}: ${first.ticker} — ${first.error}`
          );
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Refresh failed");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={refreshing || rows.length === 0}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing…" : "Refresh prices"}
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticker</TableHead>
              <TableHead className="text-right">Shares</TableHead>
              <TableHead className="text-right">Last price</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  No stocks yet. Add one to get started.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.ticker}>
                  <TableCell className="font-medium">{r.ticker}</TableCell>
                  <TableCell className="text-right">{r.shares}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(r.lastPrice)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(r.value)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {r.error ? (
                      <span
                        className="inline-flex items-center gap-1 text-amber-400"
                        title={r.error}
                      >
                        <AlertCircle className="h-3 w-3" /> {r.error}
                      </span>
                    ) : (
                      formatDistanceToNow(r.lastUpdated, { addSuffix: true })
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(r.ticker)}
                      disabled={pending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
            {rows.length > 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-right font-semibold text-muted-foreground"
                >
                  Total portfolio value
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatCurrency(total)}
                </TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
