import { Link } from "react-router-dom";
import { Logo } from "./Navbar";

function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            A simple, private money companion for students, families and everyone in between. Made in India.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">Product</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/pay" className="hover:text-brand">Pay & track</Link></li>
            <li><Link to="/expense" className="hover:text-brand">Expenses</Link></li>
            <li><Link to="/goals" className="hover:text-brand">Savings goals</Link></li>
            <li><Link to="/payments" className="hover:text-brand">Import statements</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">Free tools</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/planner" className="hover:text-brand">Savings planner</Link></li>
            <li><Link to="/schemes" className="hover:text-brand">Government schemes</Link></li>
            <li><Link to="/about" className="hover:text-brand">About FinBuddy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} FinBuddy · Educational information only, not financial advice.
      </div>
    </footer>
  );
}

export default Footer;
