import { TrendingUp, TrendingDown, Wallet, Flame } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardData } from "@/lib/aggregations";
import { formatCurrency } from "@/lib/format";
import { IncomeExpenseChart } from "@/components/income-expense-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();

  const cards = [
    {
      label: "Net worth",
      value: formatCurrency(data.netWorth),
      icon: Wallet,
      tone: "text-primary",
    },
    {
      label: "Portfolio value",
      value: formatCurrency(data.portfolioValue),
      icon: TrendingUp,
      tone: "text-emerald-500",
    },
    {
      label: "Total income",
      value: formatCurrency(data.totalIncome),
      icon: TrendingUp,
      tone: "text-emerald-500",
    },
    {
      label: "Monthly burn",
      value: formatCurrency(data.monthExpense),
      icon: Flame,
      tone: "text-rose-400",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          A snapshot of your finances right now.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
              <Icon className={`h-4 w-4 ${tone}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Income vs. expenses (last 6 months)</CardTitle>
        </CardHeader>
        <CardContent>
          <IncomeExpenseChart data={data.months} />
        </CardContent>
      </Card>

      {data.totalExpense > data.totalIncome ? (
        <p className="text-sm text-muted-foreground inline-flex items-center gap-1">
          <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
          Spending is currently outpacing income.
        </p>
      ) : null}
    </div>
  );
}
