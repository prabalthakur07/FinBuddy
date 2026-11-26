import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const storageKey = "finbuddy:savings-plan";
const defaultPlan = { target: "50000", saved: "0", monthly: "5000" };

const readPlan = () => {
  try {
    const savedPlan = JSON.parse(localStorage.getItem(storageKey) || "null");
    return savedPlan ? { ...defaultPlan, ...savedPlan } : defaultPlan;
  } catch {
    return defaultPlan;
  }
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

function SavingsPlanner() {
  const [plan, setPlan] = useState(readPlan);
  const updatePlan = (field, value) => {
    const nextPlan = { ...plan, [field]: value };
    setPlan(nextPlan);
    localStorage.setItem(storageKey, JSON.stringify(nextPlan));
  };
  const applyPreset = (preset) => {
    const nextPlan = {
      ...plan,
      target: String(preset.target),
      monthly: String(preset.monthly),
    };
    setPlan(nextPlan);
    localStorage.setItem(storageKey, JSON.stringify(nextPlan));
  };

  const target = Math.max(0, Number(plan.target) || 0);
  const saved = Math.max(0, Number(plan.saved) || 0);
  const monthly = Math.max(0, Number(plan.monthly) || 0);
  const remaining = Math.max(0, target - saved);
  const months = monthly > 0 ? Math.ceil(remaining / monthly) : null;
  const progress = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
  const projection = useMemo(() => {
    if (monthly <= 0 || target <= 0) return [];
    return Array.from({ length: 6 }, (_, index) => ({
      month: index + 1,
      amount: Math.min(target, saved + monthly * (index + 1)),
    }));
  }, [monthly, saved, target]);

  const estimatedDate = months
    ? new Date(new Date().getFullYear(), new Date().getMonth() + months, 1)
        .toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : "";
  const presets = [
    { title: "Emergency buffer", target: 30000, monthly: 2500 },
    { title: "Learning fund", target: 24000, monthly: 2000 },
    { title: "Travel fund", target: 60000, monthly: 5000 },
  ];

  return (
    <main className="min-h-screen bg-gray-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-400">Free tool · no account needed</p>
          <h1 className="text-4xl font-bold">Savings planner</h1>
          <p className="mt-2 max-w-2xl text-gray-400">Set a target and find a monthly amount that fits your timeline. Your plan stays in this browser until you clear it.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-3xl border border-gray-800 bg-gray-900 p-6 md:p-8">
            <h2 className="text-2xl font-semibold">Shape your plan</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-target" className="mb-2 block text-sm text-gray-300">Savings target (₹)</label>
                <input id="plan-target" type="number" min="1" step="100" value={plan.target} onChange={(event) => updatePlan("target", event.target.value)} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
              <div>
                <label htmlFor="plan-saved" className="mb-2 block text-sm text-gray-300">Already saved (₹)</label>
                <input id="plan-saved" type="number" min="0" step="100" value={plan.saved} onChange={(event) => updatePlan("saved", event.target.value)} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="plan-monthly" className="mb-2 block text-sm text-gray-300">Amount you can set aside each month (₹)</label>
                <input id="plan-monthly" type="number" min="0" step="100" value={plan.monthly} onChange={(event) => updatePlan("monthly", event.target.value)} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-gray-800 bg-gray-950/70 p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-sm text-gray-400">Progress toward your target</p><p className="mt-2 text-3xl font-bold text-green-400">{formatCurrency(saved)} <span className="text-lg font-normal text-gray-500">of {formatCurrency(target)}</span></p></div>
                <p className="text-sm text-gray-400">{Math.round(progress)}% complete</p>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-800" role="progressbar" aria-label="Savings plan progress" aria-valuenow={Math.round(progress)} aria-valuemin="0" aria-valuemax="100">
                <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-300 transition-all duration-700" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-4 text-gray-300">
                {remaining === 0 && target > 0
                  ? "You’ve reached this target. Set a new one or keep building your savings."
                  : months
                    ? `At this pace, you could reach your target in about ${months} ${months === 1 ? "month" : "months"} (${estimatedDate}).`
                    : "Enter a monthly contribution above zero to estimate your timeline."}
              </p>
            </div>

            {projection.length > 0 ? (
              <div className="mt-7">
                <h3 className="font-semibold">Six-month contribution path</h3>
                <div className="mt-4 grid h-36 grid-cols-6 items-end gap-3" aria-label="Projected savings over six months">
                  {projection.map((step) => (
                    <div key={step.month} className="flex h-full flex-col items-center justify-end gap-2">
                      <div className="w-full rounded-t-lg bg-green-400/80 transition-all duration-500" style={{ height: `${Math.max(8, (step.amount / target) * 100)}%` }} title={`${formatCurrency(step.amount)} after ${step.month} months`} />
                      <span className="text-xs text-gray-500">M{step.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <aside className="space-y-5">
            <section className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
              <h2 className="text-xl font-semibold">Start from an idea</h2>
              <p className="mt-2 text-sm text-gray-400">Choose a preset, then adjust it to what feels realistic.</p>
              <div className="mt-5 space-y-3">
                {presets.map((preset) => (
                  <button key={preset.title} type="button" onClick={() => applyPreset(preset)} className="motion-card w-full rounded-2xl border border-gray-800 bg-gray-950 p-4 text-left">
                    <span className="block font-semibold text-green-300">{preset.title}</span>
                    <span className="mt-1 block text-sm text-gray-400">{formatCurrency(preset.target)} target · {formatCurrency(preset.monthly)}/month</span>
                  </button>
                ))}
              </div>
            </section>
            <section className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
              <h2 className="text-xl font-semibold">Make the plan stick</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-gray-400">
                <li>Pick a contribution you can repeat even in a tight month.</li>
                <li>Review spending regularly and adjust the target when life changes.</li>
                <li>This estimate excludes interest, fees, tax, and inflation; it is not an investment return forecast.</li>
              </ul>
              <Link to="/goals" className="mt-5 inline-flex rounded-xl bg-green-400 px-4 py-3 font-semibold text-gray-950 transition hover:bg-green-300">Save a goal to your account →</Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default SavingsPlanner;
