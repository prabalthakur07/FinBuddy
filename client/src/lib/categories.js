// Expense categories with an icon and colour so lists scan like a payment app.
export const CATEGORIES = [
  { value: "Food", icon: "🍛", tint: "#f97316" },
  { value: "Groceries", icon: "🛒", tint: "#16a34a" },
  { value: "Transport", icon: "🛺", tint: "#0ea5e9" },
  { value: "Shopping", icon: "🛍️", tint: "#db2777" },
  { value: "Bills", icon: "💡", tint: "#eab308" },
  { value: "Rent", icon: "🏠", tint: "#8b5cf6" },
  { value: "Health", icon: "💊", tint: "#ef4444" },
  { value: "Education", icon: "📚", tint: "#2563eb" },
  { value: "Entertainment", icon: "🎬", tint: "#a855f7" },
  { value: "Travel", icon: "✈️", tint: "#06b6d4" },
  { value: "Transfers", icon: "🔁", tint: "#64748b" },
  { value: "Other", icon: "🧾", tint: "#78716c" },
];

const byName = new Map(CATEGORIES.map((category) => [category.value.toLowerCase(), category]));

export const categoryMeta = (name) =>
  byName.get(String(name || "").toLowerCase()) || { value: name || "Other", icon: "🧾", tint: "#78716c" };

export const SOURCE_LABELS = {
  manual: "Added manually",
  upi: "Paid via UPI",
  "google-pay": "Google Pay",
  phonepe: "PhonePe",
  paytm: "Paytm",
  bank: "Bank statement",
  other: "Imported",
};
