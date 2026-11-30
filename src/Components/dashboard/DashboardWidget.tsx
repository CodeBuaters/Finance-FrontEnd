import type { DashboardKpis } from "../../Services/dashboardService";
import type { CategorySpending, MonthlySpending } from "../../Types/dashboard";
import type { WidgetConfig } from "../../Types/dashboardLayout";
import type { Transaction } from "../../Types/transaction";
import { getWidgetDefinition } from "../../Utils/dashboardLayout";
import DashboardCard from "./DashboardCard";
import ExpensePieChart from "./ExpensePieChart";
import KpiCards from "./KpiCards";
import MonthlySpendingChart from "./MonthlySpendingChart";
import RecentTransactionsCard from "./RecentTransactionsCard";
import WidgetSkeleton from "./WidgetSkeleton";
import type { ReactNode } from "react";
import type { BudgetProgressItem } from "../../Types/budget";
import BudgetProgress from "../budget/BudgetProgress";
import { Link } from "react-router-dom";

type Loaded<T> = { data: T | null; error: unknown };

// Everything the widgets need, fetched once by the dashboard page
export type DashboardData = {
  kpis: Loaded<DashboardKpis>;
  monthlySpending: Loaded<MonthlySpending[]>;
  categorySpending: Loaded<CategorySpending[]>;
  transactions: Loaded<Transaction[]>;
  budgetProgress: Loaded<BudgetProgressItem[]>;
};

// Error state in the widget's own card, so the layout doesn't jump
function WidgetError({ widget }: { widget: WidgetConfig }) {
  const { title } = getWidgetDefinition(widget.id);

  return (
    <DashboardCard title={title}>
      <p className="py-10 text-center text-sm text-red-500">
        Could not load this widget.
      </p>
    </DashboardCard>
  );
}

export default function DashboardWidget({
  widget,
  data,
}: {
  widget: WidgetConfig;
  data: DashboardData;
}) {
  const render = <T,>(loaded: Loaded<T>, content: (value: T) => ReactNode) =>
    loaded.data !== null ? (
      // Fades in once loaded, replacing the skeleton
      <div className="animate-content-in motion-reduce:animate-none">
        {content(loaded.data)}
      </div>
    ) : loaded.error ? (
      <WidgetError widget={widget} />
    ) : (
      <WidgetSkeleton widget={widget} />
    );

  switch (widget.id) {
    case "kpis":
      return render(data.kpis, (kpis) => <KpiCards kpis={kpis} />);
    case "monthlySpending":
      return render(data.monthlySpending, (monthlySpending) => (
        <MonthlySpendingChart
          data={monthlySpending}
          maxMonths={widget.settings.months}
        />
      ));
    case "expensesByCategory":
      return render(data.categorySpending, (categorySpending) => (
        <ExpensePieChart data={categorySpending} />
      ));
    case "recentTransactions":
      return render(data.transactions, (transactions) => (
        <RecentTransactionsCard
          transactions={transactions}
          limit={widget.settings.limit}
        />
      ));
    case "budgetProgress":
      return render(data.budgetProgress, (budgets) => (
        <DashboardCard title="Budget Progress">
          <div className="space-y-5">
            {budgets.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                No budgets for this month.
              </p>
            ) : (
              budgets.map((budget) => (
                <BudgetProgress
                  key={budget.id}
                  categoryName={budget.categoryName}
                  spent={budget.spent}
                  budgetAmount={budget.amount}
                />
              ))
            )}

            <div className="flex justify-end">
              <Link
                to="/budgets"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                View all
              </Link>
            </div>
          </div>
        </DashboardCard>
      ));
  }
}
