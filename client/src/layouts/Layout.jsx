import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import { getToken } from "../lib/session";

function Layout({ children }) {
  const { pathname } = useLocation();
  const signedIn = Boolean(getToken());

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Keyed by path so each page fades in on navigation */}
      <div key={pathname} className="animate-fade">{children}</div>
      {signedIn ? <BottomNav /> : null}
    </div>
  );
}

export default Layout;
