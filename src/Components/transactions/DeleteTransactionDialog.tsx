import { useState } from "react";
import type { Transaction } from "../../Types/transaction";
import { deleteTransaction } from "../../Services/transactionService";
import { formatSignedAmount } from "../../Utils/currency";
import Modal from "../common/Modal";

interface DeleteTransactionDialogProps {
  transaction: Transaction;
  onClose: () => void;
  onDeleted: (transactionId: string) => void;
}

// Asks for confirmation before deleting a transaction for good
export default function DeleteTransactionDialog({
  transaction,
  onClose,
  onDeleted,
}: DeleteTransactionDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");
    try {
      await deleteTransaction(transaction.id);
      onDeleted(transaction.id);
    } catch {
      setError("Could not delete the transaction. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <Modal title="Delete transaction?" onClose={onClose} role="alertdialog">
      <p className="text-sm text-slate-600">
        This permanently deletes the transaction below. This cannot be undone.
      </p>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-slate-800">{transaction.merchant}</p>
          <p className="text-xs text-slate-500">{transaction.transactionDate}</p>
        </div>
        <span className="font-bold text-slate-800">
          {formatSignedAmount(transaction.transactionType, transaction.amount)}
        </span>
      </div>
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
