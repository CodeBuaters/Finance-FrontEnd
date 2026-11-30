import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";
import TransactionsPage from "../TransactionsPage";
import type { Transaction } from "../../Types/transaction";

const { mockCreate, mockUpdate, mockDelete } = vi.hoisted(() => ({
    mockCreate: vi.fn(),
    mockUpdate: vi.fn(),
    mockDelete: vi.fn(),
}));

vi.mock("../../Services/transactionService", () => ({
    createTransaction: mockCreate,
    updateTransaction: mockUpdate,
    deleteTransaction: mockDelete,
}));

vi.mock("../../Services/categoryService", () => ({
    getCategories: () =>
        Promise.resolve([
            { id: 1, name: "Food", default: true },
            { id: 2, name: "Housing", default: true },
        ]),
}));

const coffee = {
    id: "5",
    amount: -4.5,
    transactionDate: "2026-11-02",
    merchant: "Coffee Shop",
    description: "Latte",
    transactionType: "EXPENSE",
    category: { id: 1, name: "Food", default: true },
} as Transaction;

beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear(); // US dollars, so amounts are not converted
});

afterEach(() => {
    cleanup();
});

describe("TransactionsPage create, edit and delete", () => {
    it("creates a transaction from the form", async () => {
        const onSaved = vi.fn();
        const saved = { ...coffee, id: "6", merchant: "Bakery" };
        mockCreate.mockResolvedValue(saved);
        render(<TransactionsPage transactions={[]} onTransactionSaved={onSaved} />);

        fireEvent.click(screen.getByRole("button", { name: /new transaction/i }));
        fireEvent.change(screen.getByLabelText(/amount/i), {
            target: { value: "12.30" },
        });
        fireEvent.change(screen.getByLabelText(/merchant/i), {
            target: { value: " Bakery " },
        });
        fireEvent.change(screen.getByLabelText(/date/i), {
            target: { value: "2026-11-30" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));

        await waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
        // Expenses are saved as negative amounts, like the CSV import does
        expect(mockCreate).toHaveBeenCalledWith({
            amount: -12.3,
            transactionDate: "2026-11-30",
            merchant: "Bakery",
            description: undefined,
            transactionType: "EXPENSE",
            categoryId: undefined,
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("does not save without an amount", () => {
        render(<TransactionsPage transactions={[]} />);

        fireEvent.click(screen.getByRole("button", { name: /new transaction/i }));
        fireEvent.change(screen.getByLabelText(/merchant/i), {
            target: { value: "Bakery" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));

        expect(screen.getByRole("alert").textContent).toMatch(/amount/i);
        expect(mockCreate).not.toHaveBeenCalled();
    });

    it("edits a transaction with its current values filled in", async () => {
        const onSaved = vi.fn();
        mockUpdate.mockResolvedValue({ ...coffee, merchant: "Cafe" });
        render(
            <TransactionsPage transactions={[coffee]} onTransactionSaved={onSaved} />,
        );

        fireEvent.click(screen.getByRole("button", { name: "Edit Coffee Shop" }));

        expect((screen.getByLabelText(/amount/i) as HTMLInputElement).value).toBe(
            "4.50",
        );
        expect((screen.getByLabelText(/category/i) as HTMLSelectElement).value).toBe(
            "1",
        );

        fireEvent.change(screen.getByLabelText(/merchant/i), {
            target: { value: "Cafe" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => expect(onSaved).toHaveBeenCalled());
        expect(mockUpdate).toHaveBeenCalledWith("5", {
            amount: -4.5,
            transactionDate: "2026-11-02",
            merchant: "Cafe",
            description: "Latte",
            transactionType: "EXPENSE",
            categoryId: 1,
        });
    });

    it("shows an error and keeps the form open when saving fails", async () => {
        mockUpdate.mockRejectedValue(new Error("500"));
        render(<TransactionsPage transactions={[coffee]} />);

        fireEvent.click(screen.getByRole("button", { name: "Edit Coffee Shop" }));
        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        expect((await screen.findByRole("alert")).textContent).toMatch(
            /could not save/i,
        );
        expect(screen.getByRole("dialog")).toBeTruthy();
    });

    it("asks for confirmation before deleting", async () => {
        const onDeleted = vi.fn();
        mockDelete.mockResolvedValue(undefined);
        render(
            <TransactionsPage
                transactions={[coffee]}
                onTransactionDeleted={onDeleted}
            />,
        );

        fireEvent.click(screen.getByRole("button", { name: "Delete Coffee Shop" }));

        expect(screen.getByRole("alertdialog")).toBeTruthy();
        expect(mockDelete).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(onDeleted).toHaveBeenCalledWith("5"));
        expect(mockDelete).toHaveBeenCalledWith("5");
        expect(screen.queryByRole("alertdialog")).toBeNull();
    });

    it("does not delete when the confirmation is cancelled", () => {
        render(<TransactionsPage transactions={[coffee]} />);

        fireEvent.click(screen.getByRole("button", { name: "Delete Coffee Shop" }));
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByRole("alertdialog")).toBeNull();
        expect(mockDelete).not.toHaveBeenCalled();
    });
});
