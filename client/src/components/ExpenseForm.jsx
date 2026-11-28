import { useState } from "react";
import { CATEGORIES } from "../lib/categories";
import { todayInput } from "../lib/format";
import { Alert } from "./ui";

// Shared add/edit form. Category is a chip grid; imported custom categories stay selectable.
function ExpenseForm({ initial, submitLabel, busy, error, onSubmit, onDelete }) {
  const [form, setForm] = useState(initial);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [localError, setLocalError] = useState("");
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const categoryOptions = CATEGORIES.some((item) => item.value === form.category) || !form.category
    ? CATEGORIES
    : [{ value: form.category, icon: "🏷️" }, ...CATEGORIES];

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.category) {
      setLocalError("Pick a category.");
      return;
    }
    setLocalError("");
    onSubmit({
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date || undefined,
      description: form.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="expense-amount" className="field-label">Amount</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted">₹</span>
          <input id="expense-amount" type="number" inputMode="decimal" min="0.01" step="0.01" required autoFocus value={form.amount} onChange={set("amount")} placeholder="0" className="field tnum py-4 pl-10 text-3xl font-extrabold" />
        </div>
      </div>
      <div>
        <label htmlFor="expense-title" className="field-label">What was it for?</label>
        <input id="expense-title" required maxLength="120" value={form.title} onChange={set("title")} placeholder="e.g. Lunch with team" className="field" />
      </div>
      <fieldset>
        <legend className="field-label">Category</legend>
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((category) => (
            <button
              key={category.value}
              type="button"
              aria-pressed={form.category === category.value}
              onClick={() => setForm((current) => ({ ...current, category: category.value }))}
              className={`chip ${form.category === category.value ? "chip-active" : ""}`}
            >
              <span aria-hidden="true">{category.icon}</span>{category.value}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="expense-date" className="field-label">Date</label>
          <input id="expense-date" type="date" max={todayInput()} value={form.date} onChange={set("date")} className="field" />
        </div>
        <div>
          <label htmlFor="expense-note" className="field-label">Note (optional)</label>
          <input id="expense-note" maxLength="500" value={form.description} onChange={set("description")} placeholder="Add a note" className="field" />
        </div>
      </div>

      <Alert>{localError || error}</Alert>

      <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-base">{busy ? "Saving…" : submitLabel}</button>

      {onDelete ? (
        confirmDelete ? (
          <div className="animate-fade flex gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} className="btn-ghost flex-1">Keep it</button>
            <button type="button" onClick={onDelete} disabled={busy} className="btn-danger flex-1">Yes, delete</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="btn w-full text-danger hover:bg-danger-soft">Delete this expense</button>
        )
      ) : null}
    </form>
  );
}

export default ExpenseForm;
