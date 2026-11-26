import { useCallback, useEffect, useState } from "react";
import {
  addGoalContribution,
  createGoal,
  deleteGoal,
  getGoals,
} from "../services/api";

const initialForm = { name: "", targetAmount: "", deadline: "" };
const currency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function Goals() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [contributions, setContributions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadGoals = useCallback(async () => {
    setError("");
    try {
      const data = await getGoals();
      setGoals(data.goals || []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await createGoal({
        ...form,
        targetAmount: Number(form.targetAmount),
      });
      setForm(initialForm);
      setMessage("Your savings goal is ready.");
      await loadGoals();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleContribution = async (goal) => {
    const amount = Number(contributions[goal._id]);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a contribution greater than zero.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await addGoalContribution(goal._id, amount);
      setContributions((current) => ({ ...current, [goal._id]: "" }));
      setMessage(`Added ${currency(amount)} to ${goal.name}.`);
      await loadGoals();
    } catch (contributionError) {
      setError(contributionError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (goal) => {
    if (!window.confirm(`Delete the "${goal.name}" savings goal?`)) return;
    setSaving(true);
    setError("");
    try {
      await deleteGoal(goal._id);
      setMessage("Savings goal deleted.");
      await loadGoals();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-400">Plan with purpose</p>
            <h1 className="text-4xl font-bold">Savings goals</h1>
            <p className="mt-2 text-gray-400">Turn a big goal into small, trackable contributions.</p>
          </div>
          <p className="rounded-full border border-gray-800 bg-gray-900 px-4 py-2 text-sm text-gray-300">
            {goals.length} active {goals.length === 1 ? "goal" : "goals"}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Your savings goals">
            {loading ? <p className="text-gray-400">Loading goals…</p> : null}
            {!loading && goals.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-gray-700 bg-gray-900/60 p-10 text-center">
                <p className="text-xl font-semibold">Start with one goal</p>
                <p className="mt-2 text-gray-400">Emergency fund, a trip, a new laptop — give your savings a destination.</p>
              </div>
            ) : null}
            <div className="grid gap-5">
              {goals.map((goal) => {
                const progress = Math.min(100, (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100);
                return (
                  <article key={goal._id} className="motion-card rounded-3xl border border-gray-800 bg-gray-900 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-semibold">{goal.name}</h2>
                        {goal.deadline ? (
                          <p className="mt-1 text-sm text-gray-400">Target date: {new Date(goal.deadline).toLocaleDateString("en-IN")}</p>
                        ) : <p className="mt-1 text-sm text-gray-500">No target date set</p>}
                      </div>
                      <button type="button" onClick={() => handleDelete(goal)} disabled={saving} className="text-sm text-gray-500 transition hover:text-red-400 disabled:opacity-50" aria-label={`Delete ${goal.name}`}>
                        Delete
                      </button>
                    </div>
                    <div className="mt-6 flex items-baseline justify-between gap-3">
                      <p className="text-2xl font-bold text-green-400">{currency(goal.savedAmount)}</p>
                      <p className="text-sm text-gray-400">of {currency(goal.targetAmount)}</p>
                    </div>
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-800" role="progressbar" aria-label={`${goal.name} progress`} aria-valuenow={Math.round(progress)} aria-valuemin="0" aria-valuemax="100">
                      <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-300 transition-all duration-700" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-gray-500">
                      <span>{Math.round(progress)}% saved</span>
                      <span>{currency(Math.max(0, goal.targetAmount - goal.savedAmount))} to go</span>
                    </div>
                    <form className="mt-5 flex gap-2" onSubmit={(event) => { event.preventDefault(); handleContribution(goal); }}>
                      <label className="sr-only" htmlFor={`contribution-${goal._id}`}>Contribution amount</label>
                      <input id={`contribution-${goal._id}`} type="number" min="1" step="0.01" required value={contributions[goal._id] || ""} onChange={(event) => setContributions((current) => ({ ...current, [goal._id]: event.target.value }))} placeholder="Add contribution" className="min-w-0 flex-1 rounded-xl border border-gray-700 bg-gray-800 px-4 py-2 text-white outline-none transition focus:border-green-400" />
                      <button type="submit" disabled={saving} className="rounded-xl bg-green-400 px-4 py-2 font-semibold text-gray-950 transition hover:bg-green-300 disabled:opacity-50">Add</button>
                    </form>
                  </article>
                );
              })}
            </div>
          </section>

          <aside className="h-fit rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <h2 className="text-xl font-semibold">Create a goal</h2>
            <p className="mt-2 text-sm text-gray-400">Set a target and keep building toward it at your own pace.</p>
            <form onSubmit={handleCreate} className="mt-6 space-y-4">
              <div>
                <label htmlFor="goal-name" className="mb-2 block text-sm text-gray-300">What are you saving for?</label>
                <input id="goal-name" name="name" required maxLength="80" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Emergency fund" className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
              <div>
                <label htmlFor="goal-amount" className="mb-2 block text-sm text-gray-300">Target amount (₹)</label>
                <input id="goal-amount" name="targetAmount" type="number" min="1" step="0.01" required value={form.targetAmount} onChange={(event) => setForm((current) => ({ ...current, targetAmount: event.target.value }))} placeholder="50000" className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
              <div>
                <label htmlFor="goal-deadline" className="mb-2 block text-sm text-gray-300">Target date (optional)</label>
                <input id="goal-deadline" name="deadline" type="date" min={new Date().toISOString().slice(0, 10)} value={form.deadline} onChange={(event) => setForm((current) => ({ ...current, deadline: event.target.value }))} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
              {error ? <p role="alert" className="text-sm text-red-400">{error}</p> : null}
              {message ? <p role="status" className="text-sm text-green-400">{message}</p> : null}
              <button type="submit" disabled={saving} className="w-full rounded-xl bg-green-400 py-3 font-semibold text-gray-950 transition hover:bg-green-300 disabled:opacity-50">{saving ? "Saving…" : "Create savings goal"}</button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Goals;
