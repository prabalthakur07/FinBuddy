import { Link } from "react-router-dom";
import Footer from "../components/footer";
import { CategoryIcon } from "../components/ui";
import useReveal from "../hooks/useReveal";
import { getToken } from "../lib/session";

const FEATURES = [
  { icon: "₹", title: "Pay & track", text: "Pay saved UPI contacts with Google Pay, PhonePe, Paytm or BHIM, then log it here in one tap.", to: "/pay", tone: "bg-accent text-white" },
  { icon: "🧾", title: "Expenses that sort themselves", text: "Categories with icons, day-wise grouping, search and CSV export, the way payment apps show history.", to: "/expense", tone: "bg-brand-soft" },
  { icon: "⇪", title: "Statement import", text: "Drop a Google Pay, PhonePe, Paytm or bank CSV. Credits are left out and duplicates are skipped.", to: "/payments", tone: "bg-brand-soft" },
  { icon: "🎯", title: "Savings goals", text: "Progress rings, one-tap contributions and the monthly amount you need to reach each goal on time.", to: "/goals", tone: "bg-brand-soft" },
  { icon: "🧮", title: "Free savings planner", text: "See how long a target takes at your pace. No sign-up needed.", to: "/planner", tone: "bg-brand-soft" },
  { icon: "🏛️", title: "Government schemes", text: "PPF, NSC, Sukanya Samriddhi, Post Office RD and more, matched to what you can set aside.", to: "/schemes", tone: "bg-brand-soft" },
];

const PREVIEW = [
  { title: "Swiggy", category: "Food", amount: "₹349" },
  { title: "Paid Ramesh (rent)", category: "Rent", amount: "₹12,000" },
  { title: "Metro card", category: "Transport", amount: "₹200" },
];

function Section({ children, className = "" }) {
  const ref = useReveal();
  return <section ref={ref} className={`reveal ${className}`}>{children}</section>;
}

function PhoneMock() {
  return (
    <div className="relative mx-auto w-full max-w-[330px] animate-float">
      <div aria-hidden="true" className="absolute -inset-6 rounded-[48px] bg-gradient-to-br from-brand/30 to-accent/25 blur-2xl" />
      <div className="relative rounded-[40px] border border-line bg-surface p-4 shadow-lift">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-line" />
        <div className="rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-900 p-5 text-white">
          <p className="text-xs text-emerald-100">Spent in November</p>
          <p className="tnum mt-1 text-3xl font-extrabold">₹18,450</p>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/15">
            <span className="h-full w-[45%] bg-white/95" /><span className="h-full w-[25%] bg-white/70" /><span className="h-full w-[15%] bg-white/45" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[10px] font-semibold">
          {[["₹", "Pay", "bg-accent text-white"], ["＋", "Add", "bg-brand text-on-brand"], ["⇪", "Import", "bg-surface-2"], ["🎯", "Goals", "bg-surface-2"]].map(([icon, label, tone]) => (
            <span key={label} className="flex flex-col items-center gap-1">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ${tone}`}>{icon}</span>{label}
            </span>
          ))}
        </div>
        <p className="mt-4 px-1 text-[10px] font-bold uppercase tracking-wider text-muted">Today</p>
        <ul className="stagger mt-1">
          {PREVIEW.map((item, index) => (
            <li key={item.title} style={{ "--i": index + 4 }} className="flex items-center gap-3 rounded-xl px-1 py-2">
              <CategoryIcon category={item.category} size="sm" />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{item.title}</span><span className="text-xs text-muted">{item.category}</span></span>
              <span className="tnum text-sm font-bold">−{item.amount}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -left-6 top-24 hidden rounded-2xl border border-line bg-surface px-4 py-3 shadow-lift animate-rise sm:block" style={{ animationDelay: "700ms" }}>
        <p className="text-xs text-muted">Goa trip 🏖️</p>
        <p className="text-sm font-bold text-brand">68% saved</p>
      </div>
      <div className="absolute -right-4 bottom-16 hidden items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-lift animate-rise sm:flex" style={{ animationDelay: "900ms" }}>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-on-brand">✓</span>
        <span className="text-sm font-semibold">₹500 paid · logged</span>
      </div>
    </div>
  );
}

function Home() {
  const isLoggedIn = Boolean(getToken());

  return (
    <div>
      <section className="hero-glow overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div className="stagger">
            <p style={{ "--i": 0 }} className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand">
              <span className="h-2 w-2 rounded-full bg-brand animate-pulse" /> Built for UPI-first India
            </p>
            <h1 style={{ "--i": 1 }} className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Track, pay and save, <span className="bg-gradient-to-r from-brand to-accent bg-clip-text text-transparent">all in one calm place.</span>
            </h1>
            <p style={{ "--i": 2 }} className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              FinBuddy turns your UPI payments, bank statements and daily spends into a clear monthly picture, and helps you put money aside for what matters.
            </p>
            <div style={{ "--i": 3 }} className="mt-8 flex flex-wrap gap-3">
              <Link to={isLoggedIn ? "/dashboard" : "/register"} className="btn-primary px-6 py-3.5 text-base">{isLoggedIn ? "Open my dashboard" : "Start free"} →</Link>
              <Link to="/planner" className="btn-ghost px-6 py-3.5 text-base">Try the savings planner</Link>
            </div>
            <ul style={{ "--i": 4 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <li>🔒 No UPI PIN or bank login, ever</li>
              <li>📱 Works on any phone or laptop</li>
              <li>₹ Indian formats: lakh & crore</li>
            </ul>
          </div>
          <PhoneMock />
        </div>
      </section>

      <Section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow mb-3">Everything in one place</p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Familiar like your UPI app. Clearer than your bank statement.</h2>
        </div>
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Link key={feature.title} to={feature.to} style={{ "--i": index }} className="card lift group flex flex-col p-6">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${feature.tone}`}>{feature.icon}</span>
              <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{feature.text}</p>
              <span className="mt-5 text-sm font-semibold text-brand transition-transform duration-300 group-hover:translate-x-1">Open →</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section className="bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="eyebrow mb-3 text-center">How Pay & track works</p>
          <h2 className="mx-auto max-w-2xl text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Pay with the app you trust. We keep the record.</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ["1", "Pick a contact", "Choose a saved UPI contact and enter the amount and category."],
              ["2", "Pay in your UPI app", "Scan their QR or copy their UPI ID. Your PIN stays inside your UPI app."],
              ["3", "It's logged", "Add the 12-digit UTR if you like. It shows in your expenses and dashboard straight away."],
            ].map(([step, title, text]) => (
              <li key={step} className="relative rounded-3xl border border-line bg-bg p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-white">{step}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 p-8 text-white sm:p-12">
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Private by design.</h2>
              <p className="mt-3 max-w-xl text-emerald-100">
                FinBuddy doesn’t read your SMS, doesn’t connect to your bank and never sees your UPI PIN. You choose what to add, and you can export everything as CSV whenever you want.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link to={isLoggedIn ? "/dashboard" : "/register"} className="btn bg-white px-6 py-3.5 text-base text-emerald-800 hover:bg-emerald-50">{isLoggedIn ? "Go to dashboard" : "Create free account"}</Link>
            </div>
          </div>
        </div>
      </Section>

      <Footer />
    </div>
  );
}

export default Home;
