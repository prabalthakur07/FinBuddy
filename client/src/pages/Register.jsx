import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { registerUser } from "../services/api";

function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match");
      setIsError(true);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setMessage("Account created successfully!");
      setIsError(false);
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
      window.setTimeout(() => navigate("/login", { state: location.state }), 700);
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Unable to connect to server");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-6">
      <div className="bg-gray-900 p-10 rounded-3xl shadow-2xl w-full max-w-md border border-gray-800">

        <h2 className="text-4xl font-bold text-white text-center mb-8">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-gray-400 mb-2">
              Full Name
            </label>

            <input
              name="name"
              type="text"
              maxLength="80"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-400"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">
              Email
            </label>

            <input
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-400"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">
              Password
            </label>

            <input
              name="password"
              type="password"
              minLength="8"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create password"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-400"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">
              Confirm Password
            </label>

            <input
              name="confirmPassword"
              type="password"
              minLength="8"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-400"
            />
          </div>

          {message && (
            <p className={isError ? "text-center text-red-400" : "text-center text-green-400"}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-400 text-black py-3 rounded-xl font-semibold hover:bg-green-300 transition"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
          <p className="text-center text-gray-400">
            Already have an account?{" "}
            <Link to="/login" state={location.state} className="text-green-400 transition hover:text-green-300">Log in</Link>
          </p>

        </form>
      </div>
    </div>
  );
}

export default Register;