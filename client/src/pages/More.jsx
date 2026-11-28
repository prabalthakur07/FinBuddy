import { Link, useNavigate } from "react-router-dom";
import { Avatar, Page } from "../components/ui";
import { clearSession, getUser } from "../lib/session";

const GROUPS = [
  {
    title: "Money",
    items: [
      { to: "/payments", icon: "⇪", label: "Import statement", text: "Google Pay, PhonePe, Paytm or bank CSV" },
      { to: "/expense", icon: "🧾", label: "All expenses", text: "Search, filter and export" },
      { to: "/goals", icon: "🎯", label: "Savings goals", text: "Track progress and add money" },
    ],
  },
  {
    title: "Free tools",
    items: [
      { to: "/planner", icon: "🧮", label: "Savings planner", text: "How long will my target take?" },
      { to: "/schemes", icon: "🏛️", label: "Government schemes", text: "PPF, NSC, SSY, Post Office RD" },
      { to: "/about", icon: "💚", label: "About FinBuddy", text: "Privacy and how it works" },
    ],
  },
];

// Mobile "More" tab: everything that doesn't fit in the bottom bar.
function More() {
  const navigate = useNavigate();
  const user = getUser();

  return (
    <Page className="max-w-2xl">
      <h1 className="sr-only">More</h1>
      <div className="card mb-5 flex items-center gap-4 p-5 animate-rise">
        <Avatar name={user?.name || "You"} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold">{user?.name || "Your account"}</p>
          <p className="truncate text-sm text-muted">{user?.email}</p>
        </div>
      </div>

      {GROUPS.map((group, groupIndex) => (
        <section key={group.title} className="mb-5 animate-rise" style={{ animationDelay: `${(groupIndex + 1) * 80}ms` }}>
          <h2 className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-muted">{group.title}</h2>
          <ul className="card divide-y divide-line overflow-hidden">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="flex items-center gap-4 px-5 py-4 transition duration-200 hover:bg-surface-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-lg" aria-hidden="true">{item.icon}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{item.label}</span><span className="block truncate text-sm text-muted">{item.text}</span></span>
                  <span className="text-muted" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <button type="button" onClick={() => { clearSession(); navigate("/login", { replace: true }); }} className="btn-danger w-full py-3.5 animate-rise" style={{ animationDelay: "260ms" }}>
        Log out
      </button>
    </Page>
  );
}

export default More;
