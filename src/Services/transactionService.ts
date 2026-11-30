import { api } from "./api";
import type { Transaction } from "../Types/transaction";

export async function getTransaction(): Promise<Transaction[]> {
  const response = await api.get<Transaction[]>("/api/transactions");

  return response.data;
}

export async function getTransactionsByUserId(
  userId: number,
): Promise<Transaction[]> {
  const response = await api.get<Transaction[]>(
    `/api/user/${userId}/transactions`
  );

  return response.data;
}

export async function updateTransactionCategory(
  transactionId: string,
  categoryId: number,
): Promise<Transaction> {
  const response = await api.put<Transaction>(`/api/transactions/${transactionId}/category`, { categoryId },
  );

  return response.data;
}

// Body for creating or editing a transaction. Leaving categoryId out lets the
// backend pick the category from the merchant name.
export interface TransactionRequest {
  amount: number;
  transactionDate: string;
  merchant: string;
  description?: string;
  transactionType: Transaction["transactionType"];
  categoryId?: number;
}

export async function createTransaction(
  transaction: TransactionRequest,
): Promise<Transaction> {
  const response = await api.post<Transaction>("/api/transactions", transaction);

  return response.data;
}

export async function updateTransaction(
  transactionId: string,
  transaction: TransactionRequest,
): Promise<Transaction> {
  const response = await api.put<Transaction>(
    `/api/transactions/${transactionId}`,
    transaction,
  );

  return response.data;
}

export async function deleteTransaction(transactionId: string): Promise<void> {
  await api.delete(`/api/transactions/${transactionId}`);
}
