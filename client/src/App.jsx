import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Layout from "./layouts/Layout";
import { ToastProvider, useToast } from "./components/Toast";
import { getToken, SESSION_EXPIRED_EVENT } from "./lib/session";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expense from "./pages/Expense";
import Schemes from "./pages/Schemes";
import About from "./pages/About";
import Goals from "./pages/Goals";
import Payments from "./pages/Payments";
import Pay from "./pages/Pay";
import More from "./pages/More";
import SavingsPlanner from "./pages/SavingsPlanner";

function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!getToken()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

// When any API call returns 401, the session is cleared and we land here.
function SessionWatcher() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    const onExpired = () => {
      toast("Your session ended. Please log in again.", "error");
      navigate("/login", { replace: true, state: { from: location } });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [navigate, location, toast]);

  return null;
}

const page = (element) => <Layout>{element}</Layout>;
const privatePage = (element) => <ProtectedRoute><Layout>{element}</Layout></ProtectedRoute>;

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SessionWatcher />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={page(<Home />)} />
          <Route path="/planner" element={page(<SavingsPlanner />)} />
          <Route path="/schemes" element={page(<Schemes />)} />
          <Route path="/about" element={page(<About />)} />

          <Route path="/dashboard" element={privatePage(<Dashboard />)} />
          <Route path="/expense" element={privatePage(<Expense />)} />
          <Route path="/pay" element={privatePage(<Pay />)} />
          <Route path="/payments" element={privatePage(<Payments />)} />
          <Route path="/goals" element={privatePage(<Goals />)} />
          <Route path="/more" element={privatePage(<More />)} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
