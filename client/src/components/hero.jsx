import { Link } from "react-router-dom";

function Hero() {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <section className="flex min-h-[78vh] items-center text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:px-8">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-green-400/30 bg-green-400/10 px-4 py-2 text-sm text-green-300">A calmer way to manage money</p>
          <h1 className="text-5xl font-bold leading-tight md:text-7xl">
            Make your money <span className="text-green-400">make sense.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-400">
            Track everyday spending, build savings goals, and find financial support resources — all in one private account.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to={isLoggedIn ? "/dashboard" : "/register"} className="rounded-xl bg-green-400 px-6 py-3 font-semibold text-black transition hover:-translate-y-0.5 hover:bg-green-300">
              {isLoggedIn ? "Open dashboard" : "Get started"}
            </Link>
            <a href="#features" className="rounded-xl border border-gray-600 px-6 py-3 transition hover:border-green-400 hover:text-green-400">Explore features</a>
          </div>
        </div>
        <Link to={isLoggedIn ? "/dashboard" : "/register"} className="motion-card block rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 to-gray-900/50 p-8 shadow-2xl">
          <img
            src="/finance-illustration.svg"
            alt="Illustration of a savings card, progress bar, and growing chart"
            className="mb-7 h-auto w-full rounded-2xl"
          />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400">Your next step</p>
              <h2 className="mt-2 text-2xl font-bold text-green-400">Build a money habit</h2>
            </div>
            <span className="rounded-full bg-green-400/10 px-3 py-1 text-sm text-green-300">Start today ↗</span>
          </div>
          <div className="mt-8 space-y-4">
            {[
              ["01", "Record spending", "See where your money goes"],
              ["02", "Set a savings goal", "Turn intentions into progress"],
              ["03", "Explore support", "Find official scheme information"],
            ].map(([number, title, caption]) => (
              <div key={number} className="flex items-center gap-4 rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-400/10 font-semibold text-green-300">{number}</span>
                <div><p className="font-semibold">{title}</p><p className="text-sm text-gray-500">{caption}</p></div>
              </div>
            ))}
          </div>
        </Link>
      </div>
    </section>
  );
}

export default Hero;