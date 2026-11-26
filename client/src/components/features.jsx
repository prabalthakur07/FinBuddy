import { Link } from "react-router-dom";

function Features() {

  const features = [
    {
      title: "Expense Tracking",
      description:
        "Log, edit, filter, and review your spending by category and date.",
      path: "/expense",
      action: "Track spending",
    },

    {
      title: "Savings Goals",
      description:
        "Set a target, add contributions, and see your progress move over time.",
      path: "/goals",
      action: "Plan savings",
    },
    {
      title: "Savings Planner",
      description:
        "Try a free, private monthly plan and estimate how long a target may take without investment assumptions.",
      path: "/planner",
      action: "Build a plan",
    },
    {
      title: "Payment Imports",
      description:
        "Preview a payment-app or bank CSV statement and save outgoing records to your expense history.",
      path: "/payments",
      action: "Import records",
    },

    {
      title: "Government Schemes",
      description:
        "Explore official program links for banking, insurance, pensions, and scholarships.",
      path: "/schemes",
      action: "Explore schemes",
    },

    {
      title: "Spending Insights",
      description:
        "Understand monthly totals, category patterns, and recent activity at a glance.",
      path: "/dashboard",
      action: "View insights",
    },
  ];

  return (
    <section id="features" className="scroll-mt-20 bg-gray-950 py-24 text-white">

      <div className="max-w-7xl mx-auto px-8">

        {/* Heading */}
        <div className="text-center mb-16">

          <h2 className="text-5xl font-bold">
            Powerful Features
          </h2>

          <p className="text-gray-400 mt-4 text-lg">
            Everything you need to manage your finances smarter.
          </p>

        </div>

        {/* Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.path}
              className="motion-card group flex flex-col rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-lg"
            >
              <h3 className="mb-4 text-2xl font-bold text-green-400">{feature.title}</h3>
              <p className="flex-1 leading-relaxed text-gray-400">{feature.description}</p>
              <span className="mt-6 font-semibold text-green-300 transition group-hover:translate-x-1">{feature.action} <span aria-hidden="true">→</span></span>
            </Link>
          ))}

        </div>

      </div>

    </section>
  );
}

export default Features;