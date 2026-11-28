import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Navbar";

const POINTS = [
  ["🧾", "Track every rupee", "Expenses, UPI payments and imports in one list"],
  ["₹", "Pay & log in one go", "Use your own UPI app; FinBuddy records it"],
  ["🎯", "Save with purpose", "Goals with progress you can see"],
];

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />
        <Link to="/" className="relative w-fit [&_span]:!text-white"><Logo /></Link>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">Your money,<br />finally making sense.</h2>
          <ul className="stagger mt-10 space-y-5">
            {POINTS.map(([icon, heading, text], index) => (
              <li key={heading} style={{ "--i": index + 2 }} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-lg font-bold">{icon}</span>
                <span><strong className="block">{heading}</strong><span className="text-sm text-emerald-100">{text}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-emerald-100">🔒 We never ask for your UPI PIN or bank password.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 hero-glow">
        <div className="w-full max-w-md animate-rise">
          <Link to="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="card mt-7 p-6 sm:p-7">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function PasswordField({ id, label, value, onChange, autoComplete, minLength, hint }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          maxLength="72"
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className="field pr-16"
        />
        <button type="button" onClick={() => setVisible((current) => !current)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink" aria-label={visible ? "Hide password" : "Show password"}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
