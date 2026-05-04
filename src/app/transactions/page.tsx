import { listTransactions } from "@/actions/transactions";
import { TransactionForm } from "@/components/transaction-form";
import { TransactionTable } from "@/components/transaction-table";

export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const rows = await listTransactions();
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="text-sm text-muted-foreground">
          Track every dollar in and out.
        </p>
      </div>
      <TransactionForm />
      <TransactionTable rows={rows} />
    </div>
  );
}
