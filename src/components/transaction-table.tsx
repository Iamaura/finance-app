"use client";

import { useMemo, useState, useTransition } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteTransaction } from "@/actions/transactions";
import { formatCurrency } from "@/lib/format";

type Row = {
  id: string;
  type: string;
  category: string;
  amount: number;
  date: Date;
  description: string | null;
  isRecurring: boolean;
};

export function TransactionTable({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.category.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  function onDelete(id: string) {
    startTransition(async () => {
      try {
        await deleteTransaction(id);
        toast.success("Deleted");
      } catch {
        toast.error("Failed to delete");
      }
    });
  }

  return (
    <div className="space-y-4">
      <Input
        placeholder="Search by description or category…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-8"
                >
                  No transactions yet.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(r.date, "yyyy-MM-dd")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={r.type === "INCOME" ? "default" : "secondary"}
                    >
                      {r.type === "INCOME" ? "Income" : "Expense"}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.category}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {r.description || "—"}
                    {r.isRecurring ? " · recurring" : ""}
                  </TableCell>
                  <TableCell
                    className={
                      "text-right font-medium " +
                      (r.type === "INCOME"
                        ? "text-emerald-500"
                        : "text-rose-400")
                    }
                  >
                    {r.type === "INCOME" ? "+" : "−"}
                    {formatCurrency(r.amount)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(r.id)}
                      disabled={pending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
