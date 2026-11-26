import { Link } from "react-router-dom";

function About() {
  return (
    <div className="min-h-screen bg-gray-950 text-white px-6 py-16">
      <div className="max-w-3xl mx-auto bg-gray-900 border border-gray-800 rounded-3xl p-8 md:p-12">
        <h1 className="text-4xl font-bold text-green-400 mb-6">About FinBuddy</h1>
        <p className="text-gray-300 text-lg leading-relaxed">
          FinBuddy is a personal finance companion for tracking expenses, understanding spending patterns,
          and discovering relevant financial schemes in India.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/expense" className="rounded-xl bg-green-400 px-5 py-3 font-semibold text-black transition hover:bg-green-300">Track an expense</Link>
          <Link to="/goals" className="rounded-xl border border-gray-600 px-5 py-3 transition hover:border-green-400 hover:text-green-300">Create a savings goal</Link>
          <Link to="/schemes" className="rounded-xl border border-gray-600 px-5 py-3 transition hover:border-green-400 hover:text-green-300">Explore schemes</Link>
        </div>
      </div>
    </div>
  );
}

export default About;