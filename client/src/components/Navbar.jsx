import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="relative z-20 border-b border-gray-800 bg-gray-900 px-5 py-4 text-white shadow-lg sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Link to="/" onClick={closeMenu} className="text-3xl font-bold text-green-400">FinBuddy</Link>
        <button type="button" className="rounded-lg border border-gray-700 px-3 py-2 text-sm transition hover:border-green-400 md:hidden" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <div className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-5 border-b border-gray-800 bg-gray-900 p-5 md:static md:flex md:flex-row md:items-center md:justify-between md:border-0 md:bg-transparent md:p-0`}>
          <ul className="flex flex-col gap-4 text-base font-medium md:flex-row md:items-center md:gap-6">
            <li><Link to="/" onClick={closeMenu} className="transition hover:text-green-400">Home</Link></li>
            <li><Link to="/planner" onClick={closeMenu} className="transition hover:text-green-400">Savings planner</Link></li>
            {token && <li><Link to="/dashboard" onClick={closeMenu} className="transition hover:text-green-400">Dashboard</Link></li>}
            {token && <li><Link to="/expense" onClick={closeMenu} className="transition hover:text-green-400">Expenses</Link></li>}
            {token && <li><Link to="/payments" onClick={closeMenu} className="transition hover:text-green-400">Payments</Link></li>}
            {token && <li><Link to="/goals" onClick={closeMenu} className="transition hover:text-green-400">Savings goals</Link></li>}
            <li><Link to="/schemes" onClick={closeMenu} className="transition hover:text-green-400">Schemes</Link></li>
            <li><Link to="/about" onClick={closeMenu} className="transition hover:text-green-400">About</Link></li>
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            {token ? (
              <>
                <span className="text-sm text-gray-300">{user?.name || "Your account"}</span>
                <button type="button" onClick={handleLogout} className="rounded-lg border border-green-400 px-4 py-2 transition hover:bg-green-400 hover:text-black">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu} className="rounded-lg border border-green-400 px-4 py-2 transition hover:bg-green-400 hover:text-black">Log in</Link>
                <Link to="/register" onClick={closeMenu} className="rounded-lg bg-green-400 px-4 py-2 font-semibold text-black transition hover:bg-green-300">Create account</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;