import { useState } from "react";
import { Page, PageHeader } from "../components/ui";

const savingsOptions = [
  {
    name: "Public Provident Fund (PPF)",
    description: "A long-term, government-backed small-savings account. Published minimum contribution: ₹500 per financial year.",
    matches: ({ yearly, available }) => yearly >= 500 || available >= 500,
    href: "https://www.nsiindia.gov.in/",
    icon: "🌱",
  },
  {
    name: "National Savings Certificate (NSC)",
    description: "A fixed-term post-office savings certificate. Published minimum purchase: ₹1,000; check current terms and lock-in.",
    matches: ({ available }) => available >= 1000,
    href: "https://www.indiapost.gov.in/",
    icon: "📜",
  },
  {
    name: "Post Office Recurring Deposit",
    description: "A monthly-deposit option for building a habit. Published minimum monthly deposit: ₹100.",
    matches: ({ monthly }) => monthly >= 100,
    href: "https://www.indiapost.gov.in/",
    icon: "📆",
  },
  {
    name: "Sukanya Samriddhi Account",
    description: "A long-term savings account for an eligible girl child under age 10. Published minimum contribution: ₹250 per financial year.",
    matches: ({ yearly, available, eligibleChild }) => eligibleChild && (yearly >= 250 || available >= 250),
    href: "https://www.indiapost.gov.in/",
    icon: "🎓",
  },
];

const publicSchemes = [
  ["PM Jan Dhan Yojana", "Basic bank-account access and related financial services.", "https://pmjdy.gov.in/", "🏦"],
  ["Atal Pension Yojana", "A contributory pension scheme with age and other eligibility conditions.", "https://www.pfrda.org.in/web/pfrda/atal-pension-yojana", "🧓"],
  ["PM Suraksha Bima Yojana", "Accident insurance information for eligible bank account holders.", "https://jansuraksha.gov.in/", "🛡️"],
  ["PM Jeevan Jyoti Bima Yojana", "Life-insurance information for eligible bank account holders.", "https://jansuraksha.gov.in/", "❤️"],
  ["National Scholarship Portal", "Search government scholarship opportunities and application information.", "https://scholarships.gov.in/", "📚"],
  ["PM-KISAN", "Official information and services for eligible farmer families.", "https://pmkisan.gov.in/", "🌾"],
];

function Schemes() {
  const [available, setAvailable] = useState("");
  const [monthly, setMonthly] = useState("");
  const [eligibleChild, setEligibleChild] = useState(false);
  const input = {
    available: Number(available) || 0,
    monthly: Number(monthly) || 0,
    yearly: (Number(monthly) || 0) * 12,
    eligibleChild,
  };
  const hasInput = input.available > 0 || input.monthly > 0;
  const recommendations = hasInput ? savingsOptions.filter((option) => option.matches(input)) : [];

  return (
    <Page>
      <PageHeader
        eyebrow="Explore before you decide"
        title="Savings options & schemes"
        subtitle="See which government small-savings options fit what you can set aside. These are educational matches, not advice. Rates and rules change, so always confirm on the official site."
      />

      <section className="card p-5 sm:p-7 animate-rise">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label htmlFor="available-savings" className="field-label">Savings you could put in now</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted">₹</span>
              <input id="available-savings" type="number" inputMode="decimal" min="0" step="100" value={available} onChange={(event) => setAvailable(event.target.value)} placeholder="10000" className="field tnum pl-8" />
            </div>
          </div>
          <div>
            <label htmlFor="monthly-savings" className="field-label">Amount you could add each month</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted">₹</span>
              <input id="monthly-savings" type="number" inputMode="decimal" min="0" step="100" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder="1000" className="field tnum pl-8" />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-2/60 px-4 py-3 text-sm font-medium transition hover:border-brand/40">
            <input type="checkbox" checked={eligibleChild} onChange={(event) => setEligibleChild(event.target.checked)} className="h-4 w-4 accent-[rgb(var(--brand))]" />
            I have a daughter under 10
          </label>
        </div>

        <div className="mt-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-lg font-bold">Options that match</h2>
            {hasInput ? <p className="text-sm text-muted">{recommendations.length} of {savingsOptions.length} options</p> : null}
          </div>
          {recommendations.length ? (
            <div key={recommendations.map((option) => option.name).join()} className="stagger grid gap-4 md:grid-cols-2">
              {recommendations.map((option, index) => (
                <a key={option.name} href={option.href} target="_blank" rel="noopener noreferrer" style={{ "--i": index }} className="lift flex items-start gap-4 rounded-3xl border border-line bg-surface p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-2xl" aria-hidden="true">{option.icon}</span>
                  <span>
                    <span className="block font-bold">{option.name}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{option.description}</span>
                    <span className="mt-3 block text-sm font-semibold text-brand">Read official terms ↗</span>
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-surface-2/40 p-6 text-center">
              <p className="font-semibold">{hasInput ? "No option matches these amounts yet" : "Enter an amount to see matching options"}</p>
              <p className="mt-1 text-sm text-muted">Matches use each scheme’s published minimum deposit and the details you select.</p>
            </div>
          )}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">Keep an emergency fund, any debts, your time horizon and lock-in periods in mind. A match only means you meet the minimum deposit; it doesn’t mean you’re eligible.</p>
      </section>

      <section className="mt-8">
        <h2 className="mb-1 text-xl font-bold">Other government support programmes</h2>
        <p className="mb-5 text-sm text-muted">Open the official portal to check current eligibility, benefits and how to apply.</p>
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {publicSchemes.map(([name, description, href, icon], index) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" style={{ "--i": index }} className="card lift flex flex-col p-6">
              <span className="text-3xl" aria-hidden="true">{icon}</span>
              <h3 className="mt-3 font-bold">{name}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{description}</p>
              <span className="mt-4 text-sm font-semibold text-brand">Official portal ↗</span>
            </a>
          ))}
        </div>
      </section>
    </Page>
  );
}

export default Schemes;
