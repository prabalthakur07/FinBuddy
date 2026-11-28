import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { addExpense, deleteExpense, getExpenses, updateExpense } from "../services/api";
import { Alert, Amount, EmptyState, ListSkeleton, Page, PageHeader, Sheet } from "../components/ui";
import ExpenseForm from "../components/ExpenseForm";
import { emptyExpense, expenseToForm } from "../lib/expenseForm";
import TransactionRow from "../components/TransactionRow";
import { useToast } from "../components/Toast";
import { categoryMeta, SOURCE_LABELS } from "../lib/categories";
import { formatINR, friendlyDay, isSameMonth, toInputDate } from "../lib/format";
import { downloadCsv } from "../lib/csv";

const PERIODS = [
  { id: "month", label: "This month" },
  { id: "all", label: "All time" },
];

function Expense() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [expenses, setExpenses] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, expense = edit
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [period, setPeriod] = useState("all");

  const fetchExpenses = useCallback(async () => {
    try {
      setLoadError("");
      const data = await getExpenses();
      setExpenses(data.expenses || []);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Dashboard's "Add expense" quick action opens the sheet directly.
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing({});
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const inPeriod = useMemo(
    () => (period === "month" ? expenses.filter((expense) => isSameMonth(expense.date)) : expenses),
    [expenses, period]
  );
  const categories = useMemo(() => [...new Set(inPeriod.map((expense) => expense.category))].sort(), [inPeriod]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inPeriod.filter((expense) =>
      (category === "All" || expense.category === category) &&
      (!query || `${expense.title} ${expense.description || ""} ${expense.category}`.toLowerCase().includes(query))
    );
  }, [inPeriod, search, category]);
  const filteredTotal = filtered.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

  const grouped = useMemo(() => {
    const groups = [];
    const index = new Map();
    filtered.forEach((expense) => {
      const label = friendlyDay(expense.date);
      if (!index.has(label)) {
        index.set(label, groups.length);
        groups.push({ label, items: [], total: 0 });
      }
      const group = groups[index.get(label)];
      group.items.push(expense);
      group.total += Number(expense.amount || 0);
    });
    return groups;
  }, [filtered]);

  const closeSheet = () => {
    setEditing(null);
    setFormError("");
  };

  const handleSave = async (data) => {
    setBusy(true);
    setFormError("");
    try {
      if (editing?._id) {
        await updateExpense(editing._id, data);
        toast("Expense updated");
      } else {
        await addExpense(data);
        toast(`${formatINR(data.amount)} added to ${data.category}`);
      }
      closeSheet();
      await fetchExpenses();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteExpense(editing._id);
      toast("Expense deleted");
      closeSheet();
      await fetchExpenses();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    const rows = [
      ["Date", "Title", "Category", "Amount (INR)", "Note", "Source", "UTR / Reference"],
      ...filtered.map((expense) => [
        toInputDate(expense.date),
        expense.title,
        expense.category,
        Number(expense.amount),
        expense.description || "",
        SOURCE_LABELS[expense.source || "manual"] || expense.source,
        expense.paymentReference || "",
      ]),
    ];
    downloadCsv(`finbuddy-expenses-${toInputDate(new Date())}.csv`, rows);
    toast(`Exported ${filtered.length} expenses`);
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Every rupee, accounted for"
        title="Expenses"
        subtitle="Add what you spend, or record UPI payments from the Pay tab."
        actions={
          <>
            <Link to="/payments" className="btn-ghost">⇪ Import statement</Link>
            <button type="button" onClick={() => setEditing({})} className="btn-primary">＋ Add expense</button>
          </>
        }
      />

      {loadError ? <div className="mb-5"><Alert>{loadError}</Alert></div> : null}

      <section className="card p-5 sm:p-6 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{period === "month" ? "Spent this month" : "Total recorded"}{category !== "All" ? ` · ${category}` : ""}</p>
            <p className="mt-1 text-3xl font-extrabold"><Amount value={filteredTotal} /></p>
            <p className="text-sm text-muted">{filtered.length} {filtered.length === 1 ? "transaction" : "transactions"}</p>
          </div>
          <div className="flex gap-2 rounded-full bg-surface-2 p-1" role="tablist" aria-label="Time period">
            {PERIODS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={period === option.id}
                onClick={() => { setPeriod(option.id); setCategory("All"); }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-200 ${period === option.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="expense-search" className="sr-only">Search expenses</label>
          <input id="expense-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="🔍  Search by name, note or category" className="field flex-1" />
          <button type="button" onClick={handleExport} disabled={!filtered.length} className="btn-ghost">⬇ Export CSV</button>
        </div>

        {categories.length > 1 ? (
          <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by category">
            {["All", ...categories].map((name) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={`chip shrink-0 ${category === name ? "chip-active" : ""}`}>
                {name === "All" ? "All" : <><span aria-hidden="true">{categoryMeta(name).icon}</span>{name}</>}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <section className="card mt-5 p-4 sm:p-6 animate-rise" style={{ animationDelay: "80ms" }}>
        {fetching ? <ListSkeleton rows={5} /> : expenses.length === 0 ? (
          <EmptyState icon="🧾" title="No expenses yet" text="Start with today's chai or this month's rent. Small entries add up to a clear picture." action="Add your first expense" onAction={() => setEditing({})} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="🔍" title="Nothing matches" text="Try a different search, category or time period." action="Clear filters" onAction={() => { setSearch(""); setCategory("All"); setPeriod("all"); }} />
        ) : (
          grouped.map((group) => (
            <div key={group.label} className="mb-2">
              <div className="flex items-center justify-between px-2 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-muted">
                <span>{group.label}</span>
                <span className="tnum">{formatINR(group.total)}</span>
              </div>
              <div className="stagger">
                {group.items.map((expense, index) => (
                  <TransactionRow key={expense._id} expense={expense} index={index} onClick={(item) => setEditing(item)} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      <Sheet open={editing !== null} onClose={closeSheet} title={editing?._id ? "Edit expense" : "Add expense"}>
        {editing !== null ? (
          <ExpenseForm
            key={editing._id || "new"}
            initial={editing._id ? expenseToForm(editing) : emptyExpense()}
            submitLabel={editing._id ? "Save changes" : "Add expense"}
            busy={busy}
            error={formError}
            onSubmit={handleSave}
            onDelete={editing._id ? handleDelete : undefined}
          />
        ) : null}
      </Sheet>
    </Page>
  );
}

export default Expense;
