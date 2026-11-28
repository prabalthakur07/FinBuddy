import { NavLink } from "react-router-dom";
import { APP_LINKS } from "../lib/nav";

// Thumb-reach navigation for phones, laid out like UPI apps: Pay in the middle.
function BottomNav() {
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 backdrop-blur-lg safe-bottom lg:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
        {APP_LINKS.map((link) => {
          const isPay = link.to === "/pay";
          return (
            <li key={link.to} className="flex justify-center">
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `group flex w-full flex-col items-center gap-1 py-2 text-[11px] font-semibold transition duration-200 ${
                    isActive ? "text-brand" : "text-muted"
                  }`
                }
              >
                {({ isActive }) =>
                  isPay ? (
                    <>
                      <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl font-extrabold text-white shadow-lift ring-4 ring-surface transition duration-200 group-active:scale-90">
                        ₹
                      </span>
                      <span className={isActive ? "text-accent" : ""}>{link.label}</span>
                    </>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-12 items-center justify-center rounded-full text-lg transition duration-300 ease-out group-active:scale-90 ${
                          isActive ? "bg-brand-soft" : ""
                        }`}
                      >
                        {link.icon}
                      </span>
                      {link.label}
                    </>
                  )
                }
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default BottomNav;
