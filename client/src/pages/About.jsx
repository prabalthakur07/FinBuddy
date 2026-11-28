import { Link } from "react-router-dom";
import { Page, PageHeader } from "../components/ui";

const PRINCIPLES = [
  ["🔒", "Your PIN stays with you", "FinBuddy never asks for your UPI PIN, app password or bank login, and doesn't read your SMS."],
  ["🧾", "You choose what goes in", "Add expenses yourself, record UPI payments, or import a statement you downloaded."],
  ["⬇", "Your data, your copy", "Export your expenses as CSV at any time."],
  ["🚫", "No loan pushing", "No pop-up offers, no fake urgency, and no pre-ticked boxes."],
];

function About() {
  return (
    <Page className="max-w-4xl">
      <PageHeader eyebrow="About" title="A calmer way to manage money" subtitle="FinBuddy is a personal finance companion for India. It helps you track spending, keep a record of UPI payments, save towards goals and learn about official savings schemes." />
      <div className="stagger grid gap-4 sm:grid-cols-2">
        {PRINCIPLES.map(([icon, title, text], index) => (
          <div key={title} style={{ "--i": index }} className="card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-xl" aria-hidden="true">{icon}</span>
            <h2 className="mt-4 font-bold">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3 animate-rise" style={{ animationDelay: "300ms" }}>
        <Link to="/pay" className="btn-accent">₹ Pay & track</Link>
        <Link to="/expense" className="btn-primary">Track an expense</Link>
        <Link to="/schemes" className="btn-ghost">Explore schemes</Link>
      </div>
      <p className="mt-8 text-xs text-muted">FinBuddy provides general information and record-keeping tools. It is not a bank, payment app or registered investment adviser.</p>
    </Page>
  );
}

export default About;
