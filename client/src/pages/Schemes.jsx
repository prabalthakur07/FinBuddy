import { useState } from "react";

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

const formatCurrency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function Schemes() {
  const [available, setAvailable] = useState("");
  const [monthly, setMonthly] = useState("");
  const [eligibleChild, setEligibleChild] = useState(false);
  const recommendationInput = {
    available: Number(available) || 0,
    monthly: Number(monthly) || 0,
    yearly: (Number(monthly) || 0) * 12,
    eligibleChild,
  };
  const recommendations = savingsOptions.filter((option) => option.matches(recommendationInput));

  return (
    <main className="min-h-screen bg-gray-950 px-5 py-12 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-400">Explore before you decide</p>
          <h1 className="text-4xl font-bold">Savings options & schemes</h1>
          <p className="mt-3 max-w-3xl leading-relaxed text-gray-400">
            Compare official information based on the amount you may set aside. The results are educational matches, not a promise of profit or personalized investment advice. Rates, rules, taxes, and eligibility can change—confirm everything with the official provider.
          </p>
        </div>

        <section className="mb-12 rounded-3xl border border-gray-800 bg-gray-900 p-6 md:p-8">
          <div className="grid items-end gap-5 md:grid-cols-[1fr_1fr_auto]">
            <div>
              <label htmlFor="available-savings" className="mb-2 block text-sm text-gray-300">Available savings to consider (₹)</label>
              <input id="available-savings" type="number" min="0" step="100" value={available} onChange={(event) => setAvailable(event.target.value)} placeholder="e.g. 10000" className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
            </div>
            <div>
              <label htmlFor="monthly-savings" className="mb-2 block text-sm text-gray-300">Possible monthly contribution (₹)</label>
              <input id="monthly-savings" type="number" min="0" step="100" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder="e.g. 1000" className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400" />
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-gray-300 md:col-span-2 lg:col-span-1">
              <input type="checkbox" checked={eligibleChild} onChange={(event) => setEligibleChild(event.target.checked)} className="h-4 w-4 accent-green-400" />
              Eligible girl child under 10
            </label>
          </div>

          <div className="mt-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="text-2xl font-semibold">Potential small-savings matches</h2><p className="mt-1 text-sm text-gray-500">Based on the amounts and eligibility you entered; your answers stay in this page.</p></div>
              <p className="text-sm text-gray-400">Monthly set-aside: {formatCurrency(recommendationInput.monthly)}</p>
            </div>
            {recommendations.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {recommendations.map((option) => (
                  <a key={option.name} href={option.href} target="_blank" rel="noopener noreferrer" className="motion-card rounded-2xl border border-gray-800 bg-gray-950/70 p-5">
                    <div className="flex items-start gap-4">
                      <span className="text-3xl" aria-hidden="true">{option.icon}</span>
                      <div><p className="font-semibold text-green-300">{option.name}</p><p className="mt-2 text-sm leading-relaxed text-gray-400">{option.description}</p><p className="mt-4 text-sm font-semibold text-green-300">Read official terms ↗</p></div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-700 p-6 text-center">
                <p className="font-medium">Enter a savings amount to see matching options.</p>
                <p className="mt-2 text-sm text-gray-500">The matches use published minimum contribution thresholds and any eligibility details you select.</p>
              </div>
            )}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Keep emergency needs, debts, time horizon, and lock-in periods in mind. Thresholds shown are minimum-deposit guides only, not a determination that you qualify.
          </p>
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold">Other financial support programs</h2>
            <p className="mt-1 text-sm text-gray-400">Open a government portal to review current eligibility, benefits, and application steps.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {publicSchemes.map(([name, description, href, icon]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="motion-card rounded-2xl border border-gray-800 bg-gray-900 p-6">
                <span className="text-3xl" aria-hidden="true">{icon}</span>
                <h3 className="mt-4 text-lg font-semibold text-green-300">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-400">{description}</p>
                <p className="mt-5 text-sm font-semibold text-green-300">Explore official portal ↗</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Schemes;
