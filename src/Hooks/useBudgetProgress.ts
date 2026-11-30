import { useEffect, useState } from "react";
import {
    getBudgets,
    getExpensesByCategoryForMonth,
} from "../Services/budgetService";
import type { BudgetProgressItem } from "../Types/budget";

export function useBudgetProgress(enabled = true) {
    const [data, setData] = useState<BudgetProgressItem[] | null>(null);
    const [error, setError] = useState<unknown>(null);

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(
        now.getMonth() + 1,
    ).padStart(2, "0")}`;

    useEffect(() => {
        if (!enabled) return;

        let cancelled = false;

        Promise.all([
            getBudgets(),
            getExpensesByCategoryForMonth(currentMonth),
        ])
            .then(([budgets, expenses]) => {
                if (cancelled) return;

                const currentMonthBudgets = budgets.filter(
                    (budget) => budget.month === currentMonth,
                );

                const progressItems = currentMonthBudgets.map((budget) => {
                    const expense = expenses.find(
                        (item) => item.category.id === budget.category.id,
                    );

                    return {
                        id: budget.id,
                        categoryName: budget.category.name,
                        amount: budget.amount,
                        spent: expense?.total ?? 0,
                    };
                });

                setData(progressItems);
            })
            .catch((err) => {
                if (!cancelled) setError(err);
            });

        return () => {
            cancelled = true;
        };
    }, [enabled, currentMonth]);

    return {
        data,
        isLoading: data === null && error === null,
        error,
    };
}
