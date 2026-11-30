import { useEffect, useState } from "react";
import type { Category } from "../../Types/category";
import type { Transaction } from "../../Types/transaction";
import { getCategories } from "../../Services/categoryService";
import {
  createTransaction,
  updateTransaction,
  type TransactionRequest,
} from "../../Services/transactionService";
import {
  fromCurrencyInput,
  getCurrency,
  toCurrencyInput,
} from "../../Utils/currency";
import { toDateInputValue } from "../../Utils/date";
import Modal from "../common/Modal";

type TransactionType = Transaction["transactionType"];
type TransferDirection = "IN" | "OUT";

interface TransactionDialogProps {
  // The transaction to edit, or undefined to create a new one
  transaction?: Transaction;
  onClose: () => void;
  onSaved: (transaction: Transaction) => void;
}

// Value of the category select that lets the backend pick the category
const AUTO_CATEGORY = "";

// Saved amounts follow the CSV import: income is positive, expenses are
// negative and a transfer's sign is its direction
const signedAmount = (
  amount: number,
  type: TransactionType,
  direction: TransferDirection,
) =>
  type === "INCOME" || (type === "TRANSFER" && direction === "IN")
    ? amount
    : -amount;

// Form for creating a transaction or editing an existing one
export default function TransactionDialog({
  transaction,
  onClose,
  onSaved,
}: TransactionDialogProps) {
  const isEditing = transaction !== undefined;
  const currency = getCurrency();

  // Amounts are shown and typed in the currency picked in Settings
  const initialAmount = transaction ? toCurrencyInput(transaction.amount) : "";
  const [amount, setAmount] = useState(initialAmount);
  const [transactionType, setTransactionType] = useState<TransactionType>(
    transaction?.transactionType ?? "EXPENSE",
  );
  const [direction, setDirection] = useState<TransferDirection>(
    transaction && transaction.amount > 0 ? "IN" : "OUT",
  );
  const [merchant, setMerchant] = useState(transaction?.merchant ?? "");
  const [description, setDescription] = useState(
    transaction?.description ?? "",
  );
  // The backend may send a date with a time; the date input wants YYYY-MM-DD
  const [transactionDate, setTransactionDate] = useState(
    transaction?.transactionDate.slice(0, 10) ?? toDateInputValue(new Date()),
  );
  const [categoryId, setCategoryId] = useState(
    transaction?.category ? String(transaction.category.id) : AUTO_CATEGORY,
  );
  const [categories, setCategories] = useState<Category[]>(
    transaction?.category ? [transaction.category] : [],
  );
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => console.error("Loading categories failed:", err));
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const parsedAmount = Number(amount);
    if (!amount || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (!merchant.trim()) {
      setError("Enter a merchant.");
      return;
    }

    // An untouched amount keeps its exact saved value, so converting to the
    // display currency and back cannot change it by rounding
    const dollarAmount =
      transaction && amount === initialAmount
        ? Math.abs(transaction.amount)
        : fromCurrencyInput(parsedAmount);

    const request: TransactionRequest = {
      amount: signedAmount(dollarAmount, transactionType, direction),
      transactionDate,
      merchant: merchant.trim(),
      description: description.trim() || undefined,
      transactionType,
      categoryId: categoryId === AUTO_CATEGORY ? undefined : Number(categoryId),
    };

    setIsSaving(true);
    setError("");
    try {
      const saved = isEditing
        ? await updateTransaction(transaction.id, request)
        : await createTransaction(request);
      onSaved(saved);
    } catch {
      setError("Could not save the transaction. Please try again.");
      setIsSaving(false);
    }
  };

  const labelClass = "flex flex-col gap-1.5 text-sm font-medium text-slate-700";
  const inputClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-500";

  return (
    <Modal
      title={isEditing ? "Edit transaction" : "New transaction"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>
            Type
            <select
              className={inputClass}
              value={transactionType}
              onChange={(e) =>
                setTransactionType(e.target.value as TransactionType)
              }
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </label>
          <label className={labelClass}>
            Amount ({currency.code})
            <input
              className={inputClass}
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
          </label>
        </div>
        {transactionType === "TRANSFER" && (
          <label className={labelClass}>
            Direction
            <select
              className={inputClass}
              value={direction}
              onChange={(e) => setDirection(e.target.value as TransferDirection)}
            >
              <option value="OUT">Money out</option>
              <option value="IN">Money in</option>
            </select>
          </label>
        )}
        <label className={labelClass}>
          Merchant
          <input
            className={inputClass}
            type="text"
            maxLength={150}
            placeholder="Coffee Shop"
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
          />
        </label>
        <label className={labelClass}>
          Description
          <input
            className={inputClass}
            type="text"
            maxLength={500}
            placeholder="Optional"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>
            Date
            <input
              className={inputClass}
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
            />
          </label>
          <label className={labelClass}>
            Category
            <select
              className={inputClass}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value={AUTO_CATEGORY}>Automatic</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add transaction"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
