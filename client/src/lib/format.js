// Indian number formatting: ₹1,25,000 and compact ₹1.25 L / ₹2.4 Cr.
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export const formatINR = (amount) => `₹${inr.format(Number(amount) || 0)}`;

export const formatINRCompact = (amount) => {
  const value = Number(amount) || 0;
  const abs = Math.abs(value);
  if (abs >= 1e7) return `₹${trim(value / 1e7)} Cr`;
  if (abs >= 1e5) return `₹${trim(value / 1e5)} L`;
  return formatINR(Math.round(value));
};

const trim = (value) => Number(value.toFixed(2)).toString();

// Dates typed as YYYY-MM-DD must stay on that calendar day in every time zone.
// `new Date("2026-11-05")` is UTC midnight, which shows as 4 Nov west of UTC.
export const parseDate = (value) => {
  if (!value) return null;
  if (typeof value === "string") {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const toInputDate = (value) => {
  const date = parseDate(value) || new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const todayInput = () => toInputDate(new Date());

export const formatDate = (value, options = { day: "numeric", month: "short", year: "numeric" }) => {
  const date = parseDate(value);
  return date ? date.toLocaleDateString("en-IN", options) : "";
};

// "Today", "Yesterday", or "12 Nov" — the way payment apps group activity.
export const friendlyDay = (value) => {
  const date = parseDate(value);
  if (!date) return "Earlier";
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const diff = Math.round((start - day) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === start.getFullYear() ? undefined : "numeric",
  });
};

export const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export const isSameMonth = (value, reference = new Date()) => {
  const date = parseDate(value);
  return Boolean(date) &&
    date.getMonth() === reference.getMonth() &&
    date.getFullYear() === reference.getFullYear();
};
