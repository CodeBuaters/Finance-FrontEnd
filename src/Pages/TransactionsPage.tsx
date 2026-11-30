import { useMemo, useState } from "react";
import type { Category } from "../Types/category";
import type { Transaction } from "../Types/transaction";
import Skeleton from "../Components/common/Skeleton";
import TransactionTable from "../Components/transactions/TransactionsTable";
import TransactionsPagination from "../Components/transactions/TransactionsPagination";
import TransactionsToolbar from "../Components/transactions/TransactionsToolbar";
import TransactionDialog from "../Components/transactions/TransactionDialog";
import DeleteTransactionDialog from "../Components/transactions/DeleteTransactionDialog";
import type { SortDirection } from "../Types/sort";

type TransactionFilter = "ALL" | Transaction["transactionType"];

type TransactionsPageProps = {
  transactions: Transaction[];
  isLoading?: boolean;
  // True when the transactions could not be loaded
  error?: boolean;
  // Called after a transaction was created or edited, with the saved version
  onTransactionSaved?: (transaction: Transaction) => void;
  // Called after a transaction was deleted
  onTransactionDeleted?: (transactionId: string) => void;
};

// Which dialog is open: the create/edit form or the delete confirmation
type OpenDialog =
  | { kind: "create" }
  | { kind: "edit"; transaction: Transaction }
  | { kind: "delete"; transaction: Transaction }
  | null;

export default function TransactionsPage({
  transactions,
  isLoading = false,
  error = false,
  onTransactionSaved,
  onTransactionDeleted,
}: TransactionsPageProps) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const closeDialog = () => setOpenDialog(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TransactionFilter>("ALL");
  const [category, setCategory] = useState("All");
  // Unique categories for the filter, by id: every transaction has its own category
  // object, and uncategorized transactions have category null
  const categories = [
    ...new Map(
      transactions
        .map(({ category: itemCategory }) => itemCategory)
        .filter(
          (itemCategory): itemCategory is Category => itemCategory != null,
        )
        .map((itemCategory) => [itemCategory.id, itemCategory]),
    ).values(),
  ];
  const filteredTransactions = useMemo(
    () =>
      transactions.filter((transaction) => {
        const matchesQuery =
          `${transaction.merchant} ${transaction.description ?? ""}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesType =
          type === "ALL" || transaction.transactionType === type;
        const matchesCategory =
          category === "All" || String(transaction.category?.id) === category;
        return matchesQuery && matchesType && matchesCategory;
      }),
    [category, query, transactions, type],
  );

  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedTransactions = useMemo(() => {
    // Newest first is "desc"
    const direction = sortDirection === "asc" ? 1 : -1;
    return [...filteredTransactions].sort(
      (a, b) =>
        direction *
        (new Date(a.transactionDate).getTime() -
          new Date(b.transactionDate).getTime()),
    );
  }, [filteredTransactions, sortDirection]);

  return (
    <section className="mx-auto max-w-[1100px]">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-slate-400">Overview</p>
          <h2 className="text-[25px] font-bold tracking-[-0.04em] text-slate-950">
            All transactions
          </h2>
        </div>
        <div className="flex items-center gap-4">
          {isLoading ? (
            <Skeleton className="h-3 w-28" />
          ) : (
            !error && (
              <p className="animate-content-in text-xs text-slate-400 motion-reduce:animate-none">
                {filteredTransactions.length} of {transactions.length}{" "}
                transactions
              </p>
            )
          )}
          <button
            type="button"
            onClick={() => setOpenDialog({ kind: "create" })}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-emerald-700"
          >
            + New transaction
          </button>
        </div>
      </div>
      <TransactionsToolbar
        query={query}
        type={type}
        category={category}
        categories={categories}
        onQueryChange={setQuery}
        onTypeChange={setType}
        onCategoryChange={setCategory}
      />
      <TransactionTable
        transactions={sortedTransactions}
        isLoading={isLoading}
        error={error}
        sortDirection={sortDirection}
        onSortToggle={() =>
          setSortDirection((d) => (d === "desc" ? "asc" : "desc"))
        }
        onEdit={(transaction) => setOpenDialog({ kind: "edit", transaction })}
        onDelete={(transaction) =>
          setOpenDialog({ kind: "delete", transaction })
        }
      />
      <TransactionsPagination count={sortedTransactions.length} />
      {(openDialog?.kind === "create" || openDialog?.kind === "edit") && (
        <TransactionDialog
          transaction={
            openDialog.kind === "edit" ? openDialog.transaction : undefined
          }
          onClose={closeDialog}
          onSaved={(transaction) => {
            onTransactionSaved?.(transaction);
            closeDialog();
          }}
        />
      )}
      {openDialog?.kind === "delete" && (
        <DeleteTransactionDialog
          transaction={openDialog.transaction}
          onClose={closeDialog}
          onDeleted={(transactionId) => {
            onTransactionDeleted?.(transactionId);
            closeDialog();
          }}
        />
      )}
    </section>
  );
}
