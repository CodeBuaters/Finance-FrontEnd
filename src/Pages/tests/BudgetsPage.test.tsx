
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import BudgetsPage from "../BudgetsPage";
import { getCategories } from "../../Services/categoryService";
import {
    getBudgets,
    getExpensesByCategoryForMonth,
    createBudget,
    updateBudget,
    deleteBudget,
} from "../../Services/budgetService";



vi.mock("../../Services/budgetService", () => ({
    getBudgets: vi.fn(),
    getExpensesByCategoryForMonth: vi.fn(),
    createBudget: vi.fn(),
    updateBudget: vi.fn(),
    deleteBudget: vi.fn(),
}));

vi.mock("../../Services/categoryService", () => ({
    getCategories: vi.fn(),
}));

vi.mock("../../Utils/categoryChart", () => ({
    getCategoryColor: vi.fn(() => "#00aa00"),
}));

const currentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const mockBudget = {
    id: 1,
    category: { id: 1, name: "Food" },
    amount: 200,
    month: currentMonth(),
};

const mockCategory = {
    id: 1,
    name: "Food",
};

beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getBudgets).mockResolvedValue([mockBudget] as never);
    vi.mocked(getExpensesByCategoryForMonth).mockResolvedValue([] as never);
    vi.mocked(getCategories).mockResolvedValue([mockCategory] as never);
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe("BudgetsPage", () => {
    it("displays loaded budgets", async () => {
        vi.mocked(getExpensesByCategoryForMonth).mockResolvedValue([
            {
                category: mockCategory,
                total: 50,
            },
        ] as never);

        render(<BudgetsPage />);

        expect(await screen.findByText("Food")).toBeTruthy();
        expect(screen.getByText("50.00 €")).toBeTruthy();
        expect(screen.getByText("200.00 €")).toBeTruthy();
    });

    it("displays a message when there are no budgets", async () => {
        vi.mocked(getBudgets).mockResolvedValue([] as never);

        render(<BudgetsPage />);

        expect(
            await screen.findByText("No budgets for this month"),
        ).toBeTruthy();
    });

    it("creates a new budget", async () => {
        const newBudget = {
            id: 2,
            category: { id: 1, name: "Food" },
            amount: 300,
            month: currentMonth(),
        };

        vi.mocked(createBudget).mockResolvedValue(newBudget as never);

        /* vi.spyOn(window, "alert").mockImplementation(() => { }); */

        render(<BudgetsPage />);

        fireEvent.click(screen.getByRole("button", { name: "+ Create Budget" }));

        // Wait until categories have loaded
        await screen.findByRole("option", { name: "Food" });

        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "1" },
        });

        fireEvent.change(screen.getByPlaceholderText("e.g. 300"), {
            target: { value: "300" },
        });

        fireEvent.click(
            screen.getByRole("button", { name: /^Create Budget$/ }),
        );

        await waitFor(() => {
            expect(createBudget).toHaveBeenCalledWith({
                category: { id: 1 },
                amount: 300,
                month: currentMonth(),
            });
        });
    });

    it("deletes a budget after confirmation", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        vi.mocked(deleteBudget).mockResolvedValue(undefined);

        render(<BudgetsPage />);

        expect(await screen.findByText("Food")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        await waitFor(() => {
            expect(deleteBudget).toHaveBeenCalledWith(1);
        });

        await waitFor(() => {
            expect(screen.queryByText("Food")).toBeNull();
        });
    });

    it("updates an existing budget", async () => {
        const updatedBudget = {
            ...mockBudget,
            amount: 250,
        };

        vi.mocked(updateBudget).mockResolvedValue(updatedBudget as never);

        render(<BudgetsPage />);

        // Wait until the budget has loaded
        expect(await screen.findByText("Food")).toBeTruthy();

        // Open the edit modal
        fireEvent.click(screen.getByRole("button", { name: "Edit" }));

        // Change the budget amount
        const amountInput = screen.getByPlaceholderText("e.g. 300");

        fireEvent.change(amountInput, {
            target: { value: "250" },
        });

        // Save the changes
        fireEvent.click(
            screen.getByRole("button", { name: "Save Changes" }),
        );

        await waitFor(() => {
            expect(updateBudget).toHaveBeenCalledWith(1, {
                category: { id: 1 },
                amount: 250,
                month: currentMonth(),
            });
        });
    });

});
