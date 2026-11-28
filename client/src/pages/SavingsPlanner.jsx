import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Amount, Page, PageHeader, ProgressBar } from "../components/ui";
import { formatINR, formatINRCompact } from "../lib/format";
import { getToken } from "../lib/session";

const storageKey = "finbuddy:savings-plan";
const defaultPlan = { target: "50000", saved: "0", monthly: "5000" };
const PRESETS = [
  { title: "Emergency buffer", icon: "🛟", target: 30000, monthly: 2500 },
  { title: "Learning fund", icon: "🎓", target: 24000, monthly: 2000 },
  { title: "Travel fund", icon: "🏖️", target: 60000, monthly: 5000 },
];

const readPlan = () => {
  try {
    const savedPlan = JSON.parse(localStorage.getItem(storageKey) || "null");
    return savedPlan ? { ...defaultPlan, ...savedPlan } : defaultPlan;
  } catch {
    return defaultPlan;
  }
};

const writePlan = (plan) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plan));
  } catch {
    // Private mode or blocked storage: the planner still works for this visit.
  }
};

function SavingsPlanner() {
  const [plan, setPlan] = useState(readPlan);
  const update = (next) => {
    setPlan(next);
    writePlan(next);
  };

  const target = Math.max(0, Number(plan.target) || 0);
  const saved = Math.max(0, Number(plan.saved) || 0);
  const monthly = Math.max(0, Number(plan.monthly) || 0);
  const remaining = Math.max(0, target - saved);
  const months = monthly > 0 ? Math.ceil(remaining / monthly) : null;
  const progress = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

  const projection = useMemo(() => {
    if (monthly <= 0 || target <= 0) return [];
    const steps = Math.min(12, Math.max(6, months || 6));
    return Array.from({ length: steps }, (_, index) => ({
      month: index + 1,
      amount: Math.min(target, saved + monthly * (index + 1)),
    }));
  }, [monthly, saved, target, months]);

  const estimatedDate = months
    ? new Date(new Date().getFullYear(), new Date().getMonth() + months, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : "";

  return (
    <Page>
      <PageHeader eyebrow="Free tool · no account needed" title="Savings planner" subtitle="Set a target and find a monthly amount that fits your life. Your plan stays in this browser." />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card min-w-0 p-5 sm:p-7 animate-rise">
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              ["target", "Savings target", "1", "1000"],
              ["saved", "Already saved", "0", "500"],
              ["monthly", "Each month", "0", "500"],
            ].map(([field, label, min, step]) => (
              <div key={field}>
                <label htmlFor={`plan-${field}`} className="field-label">{label}</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted">₹</span>
                  <input id={`plan-${field}`} type="number" inputMode="decimal" min={min} step={step} value={plan[field]} onChange={(event) => update({ ...plan, [field]: event.target.value })} className="field tnum pl-8 font-bold" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <label htmlFor="plan-slider" className="sr-only">Monthly amount slider</label>
            <input id="plan-slider" type="range" min="0" max={Math.max(20000, monthly)} step="250" value={monthly} onChange={(event) => update({ ...plan, monthly: event.target.value })} className="w-full accent-[rgb(var(--brand))]" />
          </div>

          <div className="mt-6 rounded-3xl bg-surface-2/60 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm text-muted">Progress toward your target</p>
                <p className="mt-1 text-3xl font-extrabold text-brand"><Amount value={saved} /> <span className="tnum text-base font-medium text-muted">of {formatINR(target)}</span></p>
              </div>
              <p className="tnum text-sm font-semibold text-muted">{Math.round(progress)}%</p>
            </div>
            <div className="mt-4"><ProgressBar value={progress} label="Savings plan progress" /></div>
            <p key={`${months}-${remaining}`} className="mt-4 animate-fade text-ink">
              {remaining === 0 && target > 0
                ? "🎉 You've reached this target. Set a new one or keep building."
                : months
                  ? <>At {formatINR(monthly)}/month you’ll get there in about <strong>{months} {months === 1 ? "month" : "months"}</strong> ({estimatedDate}).</>
                  : "Enter a monthly amount above ₹0 to see your timeline."}
            </p>
          </div>

          {projection.length > 0 ? (
            <div className="mt-7">
              <h2 className="font-bold">Your path, month by month</h2>
              <div className="mt-4 flex h-44 items-end gap-1.5 sm:gap-2" role="img" aria-label={`Projected savings rising to ${formatINR(projection.at(-1).amount)} over ${projection.length} months`}>
                {projection.map((step, index) => {
                  const height = Math.max(6, (step.amount / target) * 100);
                  const complete = step.amount >= target;
                  return (
                    <div key={step.month} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                      <span className="tnum hidden whitespace-nowrap text-[10px] font-semibold text-muted opacity-0 transition group-hover:opacity-100 sm:block">{formatINRCompact(step.amount)}</span>
                      <div
                        className={`w-full origin-bottom rounded-t-xl animate-rise transition-all duration-500 ${complete ? "bg-brand" : "bg-brand/45 group-hover:bg-brand/70"}`}
                        style={{ height: `${height}%`, animationDelay: `${index * 45}ms` }}
                        title={`${formatINR(step.amount)} after ${step.month} ${step.month === 1 ? "month" : "months"}`}
                      />
                      <span className="text-[11px] text-muted">M{step.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>

        <aside className="min-w-0 space-y-5">
          <section className="card p-6 animate-rise" style={{ animationDelay: "80ms" }}>
            <h2 className="font-bold">Start from an idea</h2>
            <div className="stagger mt-4 space-y-2">
              {PRESETS.map((preset, index) => (
                <button key={preset.title} type="button" style={{ "--i": index }} onClick={() => update({ ...plan, target: String(preset.target), monthly: String(preset.monthly) })} className="lift flex w-full items-center gap-3 rounded-2xl border border-line p-3 text-left">
                  <span className="text-2xl" aria-hidden="true">{preset.icon}</span>
                  <span><span className="block font-semibold">{preset.title}</span><span className="tnum block text-sm text-muted">{formatINR(preset.target)} · {formatINR(preset.monthly)}/month</span></span>
                </button>
              ))}
            </div>
          </section>
          <section className="card p-6 animate-rise" style={{ animationDelay: "140ms" }}>
            <h2 className="font-bold">Make it stick</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>✅ Choose an amount you can repeat even in a tight month.</li>
              <li>✅ Move it on salary day, before you start spending.</li>
              <li>ℹ️ This estimate leaves out interest, tax and inflation. It isn’t an investment forecast.</li>
            </ul>
            <Link to={getToken() ? "/goals" : "/register"} className="btn-primary mt-5 w-full">Save this as a goal →</Link>
          </section>
        </aside>
      </div>
    </Page>
  );
}

export default SavingsPlanner;
