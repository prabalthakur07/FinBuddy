import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getExpenses, getGoals } from "../services/api";
import { Alert, Amount, CategoryIcon, EmptyState, ListSkeleton, Page, ProgressBar, ProgressRing, Skeleton } from "../components/ui";
import TransactionRow from "../components/TransactionRow";
import { firstName, getUser } from "../lib/session";
import { formatINR, friendlyDay, greeting, isSameMonth, parseDate } from "../lib/format";

const QUICK_ACTIONS = [
  { to: "/pay", label: "Pay contact", icon: "₹", tone: "bg-accent text-white" },
  { to: "/expense?new=1", label: "Add expense", icon: "＋", tone: "bg-brand text-on-brand" },
  { to: "/payments", label: "Import", icon: "⇪", tone: "bg-surface-2" },
  { to: "/goals", label: "Goals", icon: "🎯", tone: "bg-surface-2" },
  { to: "/planner", label: "Planner", icon: "🧮", tone: "bg-surface-2" },
  { to: "/schemes", label: "Schemes", icon: "🏛️", tone: "bg-surface-2" },
];

function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = getUser();

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [expenseData, goalData] = await Promise.all([getExpenses(), getGoals()]);
      setExpenses(expenseData.expenses || []);
      setGoals(goalData.goals || []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const now = new Date();
  const monthName = now.toLocaleDateString("en-IN", { month: "long" });

  const stats = useMemo(() => {
    const thisMonth = expenses.filter((expense) => isSameMonth(expense.date, now));
    const lastMonthRef = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    // Compare against the same number of days last month so the trend is fair mid-month.
    const lastMonthSoFar = expenses.filter((expense) => {
      const date = parseDate(expense.date);
      return isSameMonth(expense.date, lastMonthRef) && date && date.getDate() <= now.getDate();
    });
    const sum = (list) => list.reduce((total, expense) => total + Number(expense.amount || 0), 0);
    const totals = {};
    thisMonth.forEach((expense) => {
      totals[expense.category] = (totals[expense.category] || 0) + Number(expense.amount || 0);
    });
    const monthTotal = sum(thisMonth);
    const lastTotal = sum(lastMonthSoFar);
    return {
      thisMonth,
      monthTotal,
      lastTotal,
      change: lastTotal > 0 ? ((monthTotal - lastTotal) / lastTotal) * 100 : null,
      categories: Object.entries(totals).sort((a, b) => b[1] - a[1]),
      dailyAverage: monthTotal / now.getDate(),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenses]);

  const totalSaved = goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  const recent = expenses.slice(0, 6);
  const grouped = recent.reduce((groups, expense) => {
    const label = friendlyDay(expense.date);
    (groups[label] ||= []).push(expense);
    return groups;
  }, {});

  return (
    <Page>
      <header className="mb-6 animate-rise">
        <p className="text-sm font-medium text-muted">{greeting()}{firstName(user) ? "," : ""}</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{firstName(user) || "Welcome back"} 👋</h1>
      </header>

      {error ? <div className="mb-5"><Alert>{error}</Alert></div> : null}

      <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Spend card */}
        <div className="relative min-w-0 overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-6 text-white shadow-lift animate-rise sm:p-7">
          <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-emerald-300/20 blur-2xl" />
          <div className="relative">
            <p className="text-sm font-medium text-emerald-100">Spent in {monthName}</p>
            {loading ? <Skeleton className="mt-3 h-11 w-48 !bg-white/15" /> : (
              <p className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl"><Amount value={stats.monthTotal} /></p>
            )}
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-white/15 px-3 py-1 font-medium">{stats.thisMonth.length} payments</span>
              <span className="rounded-full bg-white/15 px-3 py-1 font-medium">~{formatINR(Math.round(stats.dailyAverage))}/day</span>
              {stats.change !== null ? (
                <span className="rounded-full bg-white/15 px-3 py-1 font-medium">
                  {stats.change > 0 ? "▲" : "▼"} {Math.abs(Math.round(stats.change))}% vs last month
                </span>
              ) : null}
            </div>
            {stats.categories.length ? (
              <div className="mt-6">
                <div className="flex h-2.5 overflow-hidden rounded-full bg-white/15">
                  {stats.categories.slice(0, 5).map(([category, amount], index) => (
                    <span
                      key={category}
                      title={`${category}: ${formatINR(amount)}`}
                      className="bar-fill h-full"
                      style={{ width: `${(amount / stats.monthTotal) * 100}%`, background: `rgb(255 255 255 / ${0.95 - index * 0.17})` }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-emerald-100">Most spent on <strong className="text-white">{stats.categories[0][0]}</strong> this month</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card min-w-0 p-5 animate-rise" style={{ animationDelay: "80ms" }}>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted">Quick actions</h2>
          <div className="stagger grid grid-cols-3 gap-y-5">
            {QUICK_ACTIONS.map((action, index) => (
              <Link key={action.label} to={action.to} style={{ "--i": index }} className="group flex flex-col items-center gap-2 text-center text-xs font-semibold">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold shadow-sm transition duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-lift group-active:scale-90 ${action.tone}`}>
                  {action.icon}
                </span>
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="card min-w-0 p-6 animate-rise" style={{ animationDelay: "120ms" }}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Where your money went</h2>
            <Link to="/expense" className="text-sm font-semibold text-brand hover:underline">See all</Link>
          </div>
          {loading ? <ListSkeleton rows={3} /> : stats.categories.length === 0 ? (
            <EmptyState icon="🧾" title={`No spending in ${monthName} yet`} text="Add an expense or record a UPI payment to see your categories here." action="Add expense" to="/expense?new=1" />
          ) : (
            <ul className="stagger space-y-4">
              {stats.categories.slice(0, 6).map(([category, amount], index) => (
                <li key={category} style={{ "--i": index }} className="flex items-center gap-3">
                  <CategoryIcon category={category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between gap-2 text-sm">
                      <span className="font-semibold">{category}</span>
                      <span className="tnum text-muted">{formatINR(amount)} · {Math.round((amount / stats.monthTotal) * 100)}%</span>
                    </div>
                    <ProgressBar value={(amount / stats.categories[0][1]) * 100} label={`${category} share`} size="sm" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card min-w-0 p-6 animate-rise" style={{ animationDelay: "160ms" }}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Savings goals</h2>
              {goals.length ? <p className="text-sm text-muted">{formatINR(totalSaved)} saved across {goals.length} {goals.length === 1 ? "goal" : "goals"}</p> : null}
            </div>
            <Link to="/goals" className="text-sm font-semibold text-brand hover:underline">{goals.length ? "Manage" : "Create"}</Link>
          </div>
          {loading ? <ListSkeleton rows={2} /> : goals.length === 0 ? (
            <EmptyState icon="🎯" title="Give your savings a destination" text="An emergency fund, a trip or a new phone — start with one goal." action="Create a goal" to="/goals" />
          ) : (
            <ul className="stagger space-y-3">
              {goals.slice(0, 3).map((goal, index) => {
                const progress = (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100;
                return (
                  <li key={goal._id} style={{ "--i": index }}>
                    <Link to="/goals" className="lift flex items-center gap-4 rounded-2xl border border-line p-3">
                      <div className="relative">
                        <ProgressRing value={progress} size={56} stroke={6} />
                        <span className="tnum absolute inset-0 flex items-center justify-center text-xs font-bold">{Math.min(100, Math.round(progress))}%</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{goal.name}</p>
                        <p className="tnum text-sm text-muted">{formatINR(goal.savedAmount)} of {formatINR(goal.targetAmount)}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="card mt-5 p-6 animate-rise" style={{ animationDelay: "200ms" }}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent activity</h2>
          <Link to="/expense" className="text-sm font-semibold text-brand hover:underline">View all</Link>
        </div>
        {loading ? <ListSkeleton rows={4} /> : recent.length === 0 ? (
          <EmptyState icon="📭" title="No transactions yet" text="Your payments and expenses will show up here, newest first." action="Record a payment" to="/pay" />
        ) : (
          Object.entries(grouped).map(([day, items]) => (
            <div key={day} className="mt-2">
              <p className="px-2 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-muted">{day}</p>
              <div className="stagger">
                {items.map((expense, index) => <TransactionRow key={expense._id} expense={expense} index={index} />)}
              </div>
            </div>
          ))
        )}
      </section>
    </Page>
  );
}

export default Dashboard;
