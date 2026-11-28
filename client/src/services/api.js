import { clearSession, getToken, SESSION_EXPIRED_EVENT } from "../lib/session";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5050/api";

const request = async (path, { method = "GET", body, auth = true } = {}) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) headers.Authorization = `Bearer ${getToken()}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the FinBuddy server. Check that it is running and try again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // An expired or invalid session: sign out everywhere and send the user to login.
    if (response.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
};

// Auth
export const registerUser = (userData) => request("/auth/register", { method: "POST", body: userData, auth: false });
export const loginUser = (userData) => request("/auth/login", { method: "POST", body: userData, auth: false });

// Expenses
export const getExpenses = () => request("/expenses");
export const addExpense = (expense) => request("/expenses", { method: "POST", body: expense });
export const updateExpense = (id, expense) => request(`/expenses/${encodeURIComponent(id)}`, { method: "PUT", body: expense });
export const deleteExpense = (id) => request(`/expenses/${encodeURIComponent(id)}`, { method: "DELETE" });
export const importPaymentExpenses = (expenses) => request("/expenses/import", { method: "POST", body: { expenses } });

// Savings goals
export const getGoals = () => request("/goals");
export const createGoal = (goal) => request("/goals", { method: "POST", body: goal });
export const addGoalContribution = (id, amount) =>
  request(`/goals/${encodeURIComponent(id)}/contributions`, { method: "POST", body: { amount } });
export const deleteGoal = (id) => request(`/goals/${encodeURIComponent(id)}`, { method: "DELETE" });

// Saved UPI contacts
export const getPayees = () => request("/payees");
export const createPayee = (payee) => request("/payees", { method: "POST", body: payee });
export const deletePayee = (id) => request(`/payees/${encodeURIComponent(id)}`, { method: "DELETE" });
