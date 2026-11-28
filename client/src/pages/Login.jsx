import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";
import { AuthShell, PasswordField } from "../components/AuthShell";
import { Alert } from "../components/ui";
import { getToken, returnPath, saveSession } from "../lib/session";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (getToken()) return <Navigate to={returnPath(location.state)} replace />;

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginUser({ email: formData.email.trim(), password: formData.password });
      saveSession(data);
      navigate(returnPath(location.state), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your spending, payments and goals.">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" type="email" name="email" autoComplete="email" required value={formData.email} onChange={handleChange} placeholder="you@example.com" className="field" />
        </div>
        <PasswordField id="password" label="Password" autoComplete="current-password" value={formData.password} onChange={handleChange} />
        <Alert>{error}</Alert>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">{loading ? "Logging in…" : "Log in"}</button>
        <p className="text-center text-sm text-muted">
          New to FinBuddy?{" "}
          <Link to="/register" state={location.state} className="font-semibold text-brand hover:underline">Create a free account</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Login;
