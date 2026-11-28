import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearSession, firstName, getToken, getUser } from "../lib/session";
import { Avatar } from "./ui";

const DESKTOP_APP_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/expense", label: "Expenses" },
  { to: "/pay", label: "Pay" },
  { to: "/payments", label: "Import" },
  { to: "/goals", label: "Goals" },
  { to: "/planner", label: "Planner" },
  { to: "/schemes", label: "Schemes" },
];

const PUBLIC_LINKS = [
  { to: "/planner", label: "Savings planner" },
  { to: "/schemes", label: "Schemes" },
  { to: "/about", label: "About" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-extrabold text-on-brand shadow-sm">₹</span>
      <span className="text-xl font-extrabold tracking-tight">Fin<span className="text-brand">Buddy</span></span>
    </span>
  );
}

const pill = ({ isActive }) =>
  `relative rounded-full px-3.5 py-2 text-sm font-semibold transition duration-200 ${
    isActive ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-ink"
  }`;

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const token = getToken();
  const user = getUser();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <nav
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? "border-line bg-surface/85 backdrop-blur-lg" : "border-transparent bg-bg/0"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to={token ? "/dashboard" : "/"} aria-label="FinBuddy home"><Logo /></Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {(token ? DESKTOP_APP_LINKS : PUBLIC_LINKS).map((link) => (
            <li key={link.to}><NavLink to={link.to} className={pill}>{link.label}</NavLink></li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {token ? (
            <>
              <span className="hidden items-center gap-2 sm:flex">
                <Avatar name={user?.name || "You"} size="sm" />
                <span className="max-w-[9rem] truncate text-sm font-semibold">{firstName(user) || "Your account"}</span>
              </span>
              <button type="button" onClick={handleLogout} className="btn-ghost px-4 py-2">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden px-4 py-2 sm:inline-flex">Log in</Link>
              <Link to="/register" className="btn-primary px-4 py-2">Get started</Link>
              <button
                type="button"
                className="btn-ghost px-3 py-2 lg:hidden"
                aria-label="Toggle navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? "✕" : "☰"}
              </button>
            </>
          )}
        </div>
      </div>

      {!token && menuOpen ? (
        <div className="animate-fade border-t border-line bg-surface px-4 pb-5 pt-3 lg:hidden">
          <ul className="stagger flex flex-col gap-1">
            {[...PUBLIC_LINKS, { to: "/login", label: "Log in" }].map((link, index) => (
              <li key={link.to} style={{ "--i": index }}>
                <NavLink to={link.to} className={({ isActive }) => `block rounded-2xl px-4 py-3 font-semibold ${isActive ? "bg-brand-soft text-brand" : "hover:bg-surface-2"}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}

export default Navbar;
