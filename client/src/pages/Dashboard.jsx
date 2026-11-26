import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getExpenses, getGoals } from "../services/api";

const currency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const thisMonthExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter((expense) => {
      const date = new Date(expense.date);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
  }, [expenses]);

  const monthlyTotal = thisMonthExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const overallTotal = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const totalSaved = goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  const categoryTotals = useMemo(() => {
    const totals = {};
    thisMonthExpenses.forEach((expense) => {
      totals[expense.category] = (totals[expense.category] || 0) + Number(expense.amount);
    });
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [thisMonthExpenses]);
  const maxCategory = categoryTotals[0]?.[1] || 1;
  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <main className="min-h-screen bg-gray-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-400">Your money, made clearer</p>
            <h1 className="text-4xl font-bold">{user?.name ? `Hi, ${user.name.split(" ")[0]}` : "Dashboard"}</h1>
            <p className="mt-2 text-gray-400">Here’s your personal spending and savings snapshot.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/payments" className="rounded-xl border border-green-400 px-5 py-3 font-semibold text-green-300 transition hover:bg-green-400 hover:text-gray-950">Import payment records</Link>
            <Link to="/expense" className="rounded-xl bg-green-400 px-5 py-3 font-semibold text-black transition hover:-translate-y-0.5 hover:bg-green-300">+ Add expense</Link>
          </div>
        </div>

        {error ? <div role="alert" className="mb-6 rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</div> : null}
        {loading ? <p className="mb-6 text-gray-400">Loading your financial activity…</p> : null}

        <section aria-label="Financial summary" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Spent this month", value: currency(monthlyTotal), href: "/expense", note: `${thisMonthExpenses.length} transactions` },
            { label: "All recorded expenses", value: currency(overallTotal), href: "/expense", note: `${expenses.length} transactions total` },
            { label: "Goals in progress", value: goals.length, href: "/goals", note: `${currency(totalSaved)} saved so far` },
            { label: "Schemes & support", value: "Explore", href: "/schemes", note: "Official program links" },
          ].map((item) => (
            <Link key={item.label} to={item.href} className="motion-card rounded-2xl border border-gray-800 bg-gray-900 p-5">
              <p className="text-sm text-gray-400">{item.label}</p>
              <p className="mt-3 text-2xl font-bold text-green-400">{item.value}</p>
              <p className="mt-2 text-xs text-gray-500">{item.note}</p>
            </Link>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div><h2 className="text-xl font-semibold">This month by category</h2><p className="mt-1 text-sm text-gray-500">Spending breakdown based on your entries</p></div>
              <Link to="/expense" className="text-sm font-semibold text-green-300 transition hover:text-green-200">View all →</Link>
            </div>
            {categoryTotals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-700 p-6 text-center">
                <p className="text-gray-300">No spending recorded this month.</p>
                <Link to="/expense" className="mt-3 inline-block font-semibold text-green-300 hover:text-green-200">Add your first expense</Link>
              </div>
            ) : (
              <div className="space-y-5">
                {categoryTotals.map(([category, amount]) => (
                  <div key={category}>
                    <div className="mb-2 flex justify-between text-sm"><span>{category}</span><span className="text-gray-300">{currency(amount)}</span></div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-800"><div className="h-full rounded-full bg-green-400 transition-all duration-700" style={{ width: `${(amount / maxCategory) * 100}%` }} /></div>
                  </div>
                ))}
                {categoryTotals[0] && <p className="border-t border-gray-800 pt-4 text-sm text-gray-400">Your highest category is <strong className="text-white">{categoryTotals[0][0]}</strong>. Reviewing recurring purchases here may help free up money for your goals.</p>}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-gray-800 bg-gray-900 p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div><h2 className="text-xl font-semibold">Savings goals</h2><p className="mt-1 text-sm text-gray-500">Keep small contributions moving</p></div>
              <Link to="/goals" className="text-sm font-semibold text-green-300 transition hover:text-green-200">{goals.length ? "Manage →" : "Create →"}</Link>
            </div>
            {goals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-700 p-6 text-center">
                <p className="text-gray-300">Give your savings a destination.</p>
                <Link to="/goals" className="mt-3 inline-block font-semibold text-green-300 hover:text-green-200">Set up a savings goal</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 3).map((goal) => {
                  const progress = Math.min(100, (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100);
                  return (
                    <Link to="/goals" key={goal._id} className="motion-card block rounded-2xl border border-gray-800 bg-gray-950/60 p-4">
                      <div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-medium">{goal.name}</span><span className="text-gray-400">{Math.round(progress)}%</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-gray-800"><div className="h-full rounded-full bg-green-400 transition-all duration-700" style={{ width: `${progress}%` }} /></div>
                      <p className="mt-2 text-xs text-gray-500">{currency(goal.savedAmount)} saved of {currency(goal.targetAmount)}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <section className="mt-6 rounded-3xl border border-gray-800 bg-gray-900 p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><h2 className="text-xl font-semibold">Recent activity</h2><p className="mt-1 text-sm text-gray-500">Your latest recorded expenses</p></div>
            <Link to="/expense" className="text-sm font-semibold text-green-300 transition hover:text-green-200">Manage expenses →</Link>
          </div>
          {expenses.length === 0 ? <p className="rounded-2xl border border-dashed border-gray-700 p-6 text-center text-gray-400">Your recorded transactions will appear here.</p> : (
            <div className="divide-y divide-gray-800">
              {expenses.slice(0, 5).map((expense) => (
                <Link to="/expense" key={expense._id} className="flex items-center justify-between gap-4 py-4 transition hover:bg-gray-800/40">
                  <div><p className="font-medium">{expense.title}</p><p className="mt-1 text-sm text-gray-500">{expense.category} · {new Date(expense.date).toLocaleDateString("en-IN")}</p></div>
                  <p className="shrink-0 font-semibold text-white">−{currency(expense.amount)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
