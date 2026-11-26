const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

// =========================
// REGISTER
// =========================
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return parseResponse(response);
};

// =========================
// LOGIN
// =========================
export const loginUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return parseResponse(response);
};

// =========================
// ADD EXPENSE
// =========================
export const addExpense = async (expenseData) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(expenseData),
  });

  return parseResponse(response);
};

// =========================
// GET EXPENSES
// =========================
export const getExpenses = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expenses`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseResponse(response);
};

// =========================
// UPDATE EXPENSE
// =========================
export const updateExpense = async (id, expenseData) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expenses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(expenseData),
  });

  return parseResponse(response);
};

// =========================
// DELETE EXPENSE
// =========================
export const deleteExpense = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expenses/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseResponse(response);
};

export const importPaymentExpenses = async (expenses) => {
  const response = await fetch(`${API_URL}/expenses/import`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({ expenses }),
  });
  return parseResponse(response);
};

export const getGoals = async () => {
  const response = await fetch(`${API_URL}/goals`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  return parseResponse(response);
};

export const createGoal = async (goal) => {
  const response = await fetch(`${API_URL}/goals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(goal),
  });
  return parseResponse(response);
};

export const addGoalContribution = async (id, amount) => {
  const response = await fetch(`${API_URL}/goals/${id}/contributions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({ amount }),
  });
  return parseResponse(response);
};

export const deleteGoal = async (id) => {
  const response = await fetch(`${API_URL}/goals/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  return parseResponse(response);
};