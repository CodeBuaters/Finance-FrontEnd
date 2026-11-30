import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    createTransaction,
    deleteTransaction,
    getTransaction,
    getTransactionsByUserId,
    updateTransaction,
} from "../transactionService";


const { mockGet, mockPost, mockPut, mockDelete } = vi.hoisted(() => ({
    mockGet: vi.fn(),
    mockPost: vi.fn(),
    mockPut: vi.fn(),
    mockDelete: vi.fn(),
}));

vi.mock("../api", () => ({
    api: {
        get: mockGet,
        post: mockPost,
        put: mockPut,
        delete: mockDelete,
    },
}));

const request = {
    amount: -4.5,
    transactionDate: "2026-11-30",
    merchant: "Coffee Shop",
    transactionType: "EXPENSE" as const,
    categoryId: 3,
};


describe("getTransaction", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("fetches transactions and returns response data", async () => {
        const transactions = [
            { id: 1, amount: 25 },
            { id: 2, amount: 50 },
        ];

        mockGet.mockResolvedValue({ data: transactions });

        const result = await getTransaction();

        expect(mockGet).toHaveBeenCalledWith("/api/transactions");
        expect(result).toEqual(transactions);
    });
});

describe("getTransactionsByUserId", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("fetches transactions for the given user", async () => {
        const transactions = [{ id: 1, amount: 25 }];

        mockGet.mockResolvedValue({ data: transactions });

        const result = await getTransactionsByUserId(7);

        expect(mockGet).toHaveBeenCalledWith("/api/user/7/transactions");
        expect(result).toEqual(transactions);
    });
});

describe("createTransaction", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("posts the transaction and returns the saved one", async () => {
        const saved = { id: "9", ...request };
        mockPost.mockResolvedValue({ data: saved });

        const result = await createTransaction(request);

        expect(mockPost).toHaveBeenCalledWith("/api/transactions", request);
        expect(result).toEqual(saved);
    });
});

describe("updateTransaction", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("puts the new values to the transaction's URL", async () => {
        const saved = { id: "9", ...request };
        mockPut.mockResolvedValue({ data: saved });

        const result = await updateTransaction("9", request);

        expect(mockPut).toHaveBeenCalledWith("/api/transactions/9", request);
        expect(result).toEqual(saved);
    });
});

describe("deleteTransaction", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deletes the transaction by id", async () => {
        mockDelete.mockResolvedValue({ status: 204 });

        await deleteTransaction("9");

        expect(mockDelete).toHaveBeenCalledWith("/api/transactions/9");
    });
});
