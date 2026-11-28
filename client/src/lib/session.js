// Single place for reading and clearing the signed-in session.
export const SESSION_EXPIRED_EVENT = "finbuddy:session-expired";

export const getToken = () => {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

export const saveSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearSession = () => {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch {
    // Storage can be unavailable in private windows; nothing to clear then.
  }
};

export const firstName = (user) => (user?.name || "").trim().split(/\s+/)[0] || "";

// Where to go after login: back to the page that required it, else the dashboard.
export const returnPath = (state) => {
  const from = state?.from;
  return from?.pathname && from.pathname !== "/login" && from.pathname !== "/register"
    ? `${from.pathname}${from.search || ""}${from.hash || ""}`
    : "/dashboard";
};
