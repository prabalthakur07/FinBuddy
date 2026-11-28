import { useCallback, useEffect, useState } from "react";
import { addGoalContribution, createGoal, deleteGoal, getGoals } from "../services/api";
import { Alert, Amount, EmptyState, Page, PageHeader, ProgressRing, Sheet, Skeleton } from "../components/ui";
import { useToast } from "../components/Toast";
import { formatDate, formatINR, todayInput } from "../lib/format";

const initialForm = { name: "", targetAmount: "", deadline: "" };
const IDEAS = [
  { name: "Emergency fund", icon: "🛟", target: 50000 },
  { name: "New phone", icon: "📱", target: 25000 },
  { name: "Goa trip", icon: "🏖️", target: 30000 },
  { name: "Diwali shopping", icon: "🪔", target: 15000 },
];

const goalIcon = (name) => {
  const text = name.toLowerCase();
  if (/emergenc|rainy|buffer/.test(text)) return "🛟";
  if (/phone|laptop|gadget|tv/.test(text)) return "📱";
  if (/trip|travel|holiday|goa|vacation/.test(text)) return "🏖️";
  if (/diwali|festival|wedding|gift/.test(text)) return "🪔";
  if (/bike|car|scooter/.test(text)) return "🛵";
  if (/home|house|rent|deposit/.test(text)) return "🏠";
  if (/study|course|college|fees|education/.test(text)) return "🎓";
  return "🎯";
};

function monthlyNeeded(goal) {
  if (!goal.deadline) return null;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  if (remaining === 0) return 0;
  const now = new Date();
  const end = new Date(goal.deadline);
  const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth()) + (end.getDate() >= now.getDate() ? 0 : -1);
  return months > 0 ? Math.ceil(remaining / months) : remaining;
}

function Goals() {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [contributions, setContributions] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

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

  const openCreate = (idea) => {
    setForm(idea ? { name: idea.name, targetAmount: String(idea.target), deadline: "" } : initialForm);
    setFormError("");
    setSheetOpen(true);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setCreating(true);
    setFormError("");
    try {
      await createGoal({ ...form, name: form.name.trim(), targetAmount: Number(form.targetAmount) });
      setSheetOpen(false);
      toast(`"${form.name.trim()}" goal created`);
      setForm(initialForm);
      await loadGoals();
    } catch (createError) {
      setFormError(createError.message);
    } finally {
      setCreating(false);
    }
  };

  const contribute = async (goal, value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast("Enter an amount greater than ₹0.", "error");
      return;
    }
    setSavingId(goal._id);
    try {
      const data = await addGoalContribution(goal._id, amount);
      setContributions((current) => ({ ...current, [goal._id]: "" }));
      const reached = data.goal.savedAmount >= data.goal.targetAmount && goal.savedAmount < goal.targetAmount;
      toast(reached ? `🎉 You reached your "${goal.name}" goal!` : `Added ${formatINR(amount)} to ${goal.name}`);
      setGoals((current) => current.map((item) => (item._id === goal._id ? data.goal : item)));
    } catch (contributionError) {
      toast(contributionError.message, "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (goal) => {
    if (!window.confirm(`Delete the "${goal.name}" goal? The ${formatINR(goal.savedAmount)} you logged here will no longer be tracked.`)) return;
    setSavingId(goal._id);
    try {
      await deleteGoal(goal._id);
      setGoals((current) => current.filter((item) => item._id !== goal._id));
      toast("Goal deleted");
    } catch (deleteError) {
      toast(deleteError.message, "error");
    } finally {
      setSavingId(null);
    }
  };

  const totalSaved = goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  const totalTarget = goals.reduce((sum, goal) => sum + Number(goal.targetAmount || 0), 0);

  return (
    <Page>
      <PageHeader
        eyebrow="Plan with purpose"
        title="Savings goals"
        subtitle="Turn a big goal into small, regular contributions you can see adding up."
        actions={<button type="button" onClick={() => openCreate()} className="btn-primary">＋ New goal</button>}
      />

      {error ? <div className="mb-5"><Alert>{error}</Alert></div> : null}

      {goals.length > 0 ? (
        <section className="card mb-5 flex flex-wrap items-center gap-6 p-5 sm:p-6 animate-rise">
          <div className="relative">
            <ProgressRing value={totalTarget ? (totalSaved / totalTarget) * 100 : 0} size={84} stroke={9} />
            <span className="tnum absolute inset-0 flex items-center justify-center text-sm font-extrabold">{totalTarget ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0}%</span>
          </div>
          <div>
            <p className="text-sm text-muted">Saved across {goals.length} {goals.length === 1 ? "goal" : "goals"}</p>
            <p className="text-3xl font-extrabold"><Amount value={totalSaved} /></p>
            <p className="tnum text-sm text-muted">of {formatINR(totalTarget)}</p>
          </div>
        </section>
      ) : null}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[0, 1].map((key) => <Skeleton key={key} className="h-64 rounded-3xl" />)}
        </div>
      ) : goals.length === 0 ? (
        <div className="card p-6 animate-rise">
          <EmptyState icon="🎯" title="Start with one goal" text="Pick an idea below or create your own. Even ₹500 a month adds up to ₹6,000 in a year." action="Create a goal" onAction={() => openCreate()} />
          <div className="stagger mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {IDEAS.map((idea, index) => (
              <button key={idea.name} type="button" onClick={() => openCreate(idea)} style={{ "--i": index }} className="lift rounded-2xl border border-line bg-surface p-4 text-left">
                <span className="text-2xl" aria-hidden="true">{idea.icon}</span>
                <p className="mt-2 font-semibold">{idea.name}</p>
                <p className="tnum text-sm text-muted">{formatINR(idea.target)}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="stagger grid gap-5 md:grid-cols-2">
          {goals.map((goal, index) => {
            const progress = (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100;
            const reached = progress >= 100;
            const perMonth = monthlyNeeded(goal);
            const busy = savingId === goal._id;
            return (
              <article key={goal._id} style={{ "--i": index }} className={`card lift p-6 ${reached ? "ring-2 ring-brand/40" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <ProgressRing value={progress} size={72} stroke={8} />
                    <span className="absolute inset-0 flex items-center justify-center text-2xl" aria-hidden="true">{reached ? "🎉" : goalIcon(goal.name)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold">{goal.name}</h2>
                    <p className="text-sm text-muted">
                      {goal.deadline ? `By ${formatDate(goal.deadline, { month: "short", year: "numeric" })}` : "No target date"}
                      {perMonth ? ` · ${formatINR(perMonth)}/month to stay on track` : ""}
                    </p>
                  </div>
                  <button type="button" onClick={() => handleDelete(goal)} disabled={busy} className="rounded-full p-2 text-muted transition hover:bg-danger-soft hover:text-danger" aria-label={`Delete ${goal.name}`}>🗑</button>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <p className="text-2xl font-extrabold text-brand"><Amount value={goal.savedAmount} /></p>
                  <p className="tnum text-sm text-muted">{Math.min(100, Math.round(progress))}% of {formatINR(goal.targetAmount)}</p>
                </div>
                <p className="mt-1 text-sm text-muted">{reached ? "Goal reached — well done! 🎉" : `${formatINR(Math.max(0, goal.targetAmount - goal.savedAmount))} to go`}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {[500, 1000, 2000].map((amount) => (
                    <button key={amount} type="button" disabled={busy} onClick={() => contribute(goal, amount)} className="chip">+{formatINR(amount)}</button>
                  ))}
                </div>
                <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); contribute(goal, contributions[goal._id]); }}>
                  <label className="sr-only" htmlFor={`contribution-${goal._id}`}>Custom amount for {goal.name}</label>
                  <input id={`contribution-${goal._id}`} type="number" inputMode="decimal" min="1" step="0.01" required value={contributions[goal._id] || ""} onChange={(event) => setContributions((current) => ({ ...current, [goal._id]: event.target.value }))} placeholder="Other amount" className="field min-w-0 flex-1 py-2.5" />
                  <button type="submit" disabled={busy} className="btn-primary py-2.5">{busy ? "…" : "Add"}</button>
                </form>
              </article>
            );
          })}
        </div>
      )}

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="New savings goal">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="goal-name" className="field-label">What are you saving for?</label>
            <input id="goal-name" required maxLength="80" autoFocus value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Emergency fund" className="field" />
          </div>
          <div>
            <label htmlFor="goal-amount" className="field-label">Target amount</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted">₹</span>
              <input id="goal-amount" type="number" inputMode="decimal" min="1" step="0.01" required value={form.targetAmount} onChange={(event) => setForm((current) => ({ ...current, targetAmount: event.target.value }))} placeholder="50000" className="field tnum pl-9 text-xl font-bold" />
            </div>
          </div>
          <div>
            <label htmlFor="goal-deadline" className="field-label">Target date (optional)</label>
            <input id="goal-deadline" type="date" min={todayInput()} value={form.deadline} onChange={(event) => setForm((current) => ({ ...current, deadline: event.target.value }))} className="field" />
          </div>
          <Alert>{formError}</Alert>
          <button type="submit" disabled={creating} className="btn-primary w-full py-3.5 text-base">{creating ? "Creating…" : "Create goal"}</button>
        </form>
      </Sheet>
    </Page>
  );
}

export default Goals;
