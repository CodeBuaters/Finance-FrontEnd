interface BudgetProgressProps {
    spent: number;
    budgetAmount: number;
    categoryName?: string;
}

export default function BudgetProgress({
    spent,
    budgetAmount,
    categoryName,
}: BudgetProgressProps) {
    const overBudget = spent > budgetAmount;
    const percentage =
        budgetAmount > 0
            ? Math.min((spent / budgetAmount) * 100, 100)
            : 0;

    return (
        <div className="w-full space-y-2">
            {/* show category name*/}
            {categoryName && (
                <p className="font-medium text-sm">{categoryName}</p>
            )}

            <div className="flex justify-between gap-2 text-sm">
                {/* used sum and whole budget */}
                <span>
                    {spent.toFixed(2)} € / {budgetAmount.toFixed(2)} €
                </span>
                {/* overbudget or left over sum */}
                <span className={overBudget ? "text-red-500" : "text-gray-500"}>
                    {overBudget
                        ? `${(spent - budgetAmount).toFixed(2)} € over budget`
                        : `${(budgetAmount - spent).toFixed(2)} € remaining`}
                </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                    className={`h-full rounded-full ${overBudget ? "bg-red-500" : "bg-emerald-500"
                        }`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
