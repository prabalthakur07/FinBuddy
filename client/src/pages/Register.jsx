import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import { AuthShell, PasswordField } from "../components/AuthShell";
import { Alert } from "../components/ui";
import { getToken, returnPath, saveSession } from "../lib/session";

const strength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
};
const STRENGTH = [
  ["Too short", "bg-danger"],
  ["Weak", "bg-danger"],
  ["Okay", "bg-warn"],
  ["Good", "bg-brand"],
  ["Strong", "bg-brand"],
];

function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (getToken()) return <Navigate to="/dashboard" replace />;

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  const score = formData.password ? strength(formData.password) : null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      // The server signs the new user in straight away.
      saveSession(data);
      navigate(returnPath(location.state), { replace: true });
    } catch (registerError) {
      setError(registerError.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free, private, and set up in under a minute.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="field-label">Full name</label>
          <input id="name" name="name" required maxLength="80" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="e.g. Priya Sharma" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="field" />
        </div>
        <PasswordField id="password" label="Password" autoComplete="new-password" minLength={8} value={formData.password} onChange={handleChange} />
        {score !== null ? (
          <div className="-mt-1 flex items-center gap-3" aria-live="polite">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((step) => (
                <span key={step} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${score >= step ? STRENGTH[score][1] : "bg-surface-2"}`} />
              ))}
            </div>
            <span className="w-16 text-right text-xs font-semibold text-muted">{formData.password.length < 8 ? STRENGTH[0][0] : STRENGTH[score][0]}</span>
          </div>
        ) : null}
        <PasswordField id="confirmPassword" label="Confirm password" autoComplete="new-password" minLength={8} value={formData.confirmPassword} onChange={handleChange} />
        <Alert>{error}</Alert>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">{loading ? "Creating account…" : "Create account"}</button>
        <p className="text-center text-xs text-muted">By continuing you agree to keep your login private. FinBuddy never asks for your UPI PIN or bank password.</p>
        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-semibold text-brand hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Register;
