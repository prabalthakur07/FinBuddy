import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import useCountUp from "../hooks/useCountUp";
import { categoryMeta } from "../lib/categories";
import { formatINR } from "../lib/format";

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

export function Page({ children, className = "" }) {
  return <main className={`mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-16 md:pt-10 ${className}`}>{children}</main>;
}

// Animated rupee amount (count-up) with tabular digits so it doesn't jitter.
export function Amount({ value, className = "" }) {
  const animated = useCountUp(value);
  return <span className={`tnum ${className}`}>{formatINR(Math.round(animated * 100) / 100)}</span>;
}

export function CountUp({ value, className = "" }) {
  const animated = useCountUp(value);
  return <span className={`tnum ${className}`}>{Math.round(animated).toLocaleString("en-IN")}</span>;
}

// Progress bar that grows from 0 after mount.
export function ProgressBar({ value, label, tone = "brand", size = "md" }) {
  const [width, setWidth] = useState(0);
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  useEffect(() => {
    // A short timeout (not rAF) so the bar still fills in throttled tabs.
    const timer = setTimeout(() => setWidth(clamped), 30);
    return () => clearTimeout(timer);
  }, [clamped]);
  const colour = tone === "accent" ? "bg-accent" : tone === "danger" ? "bg-danger" : "bg-brand";
  return (
    <div
      className={`${size === "sm" ? "h-1.5" : "h-2.5"} overflow-hidden rounded-full bg-surface-2`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div className={`bar-fill h-full rounded-full ${colour}`} style={{ width: `${width}%` }} />
    </div>
  );
}

// Circular progress for goals.
export function ProgressRing({ value, size = 64, stroke = 7 }) {
  const [shown, setShown] = useState(0);
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  useEffect(() => {
    const timer = setTimeout(() => setShown(clamped), 30);
    return () => clearTimeout(timer);
  }, [clamped]);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-surface-2" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={stroke}
        strokeLinecap="round"
        className="fill-none stroke-brand"
        style={{
          strokeDasharray: circumference,
          strokeDashoffset: circumference * (1 - shown / 100),
          transition: "stroke-dashoffset 1000ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </svg>
  );
}

export function CategoryIcon({ category, size = "md" }) {
  const meta = categoryMeta(category);
  const dims = size === "sm" ? "h-9 w-9 text-base" : size === "lg" ? "h-14 w-14 text-2xl" : "h-11 w-11 text-xl";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-2xl ${dims}`}
      style={{ backgroundColor: `${meta.tint}1f` }}
    >
      {meta.icon}
    </span>
  );
}

export function Avatar({ name, size = "md" }) {
  // First letters of the first two real words: "Ramesh (landlord)" -> "RL".
  const initials = (name || "?")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
  let hash = 0;
  for (const char of name || "") hash = (hash * 31 + char.charCodeAt(0)) % 360;
  const dims = size === "lg" ? "h-14 w-14 text-lg" : size === "sm" ? "h-9 w-9 text-xs" : "h-12 w-12 text-sm";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${dims}`}
      style={{ background: `linear-gradient(135deg, hsl(${hash} 65% 50%), hsl(${(hash + 40) % 360} 70% 42%))` }}
    >
      {initials}
    </span>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = "✨", title, text, action, to, onAction }) {
  return (
    <div className="animate-fade rounded-3xl border border-dashed border-line bg-surface-2/40 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-2xl animate-float">{icon}</div>
      <p className="text-lg font-semibold">{title}</p>
      {text ? <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">{text}</p> : null}
      {action && to ? <Link to={to} className="btn-primary mt-5">{action}</Link> : null}
      {action && onAction ? <button type="button" onClick={onAction} className="btn-primary mt-5">{action}</button> : null}
    </div>
  );
}

export function Alert({ tone = "danger", children }) {
  if (!children) return null;
  const styles = tone === "danger"
    ? "border-danger/30 bg-danger-soft text-danger"
    : "border-brand/30 bg-brand-soft text-brand";
  return (
    <p role={tone === "danger" ? "alert" : "status"} className={`animate-fade rounded-2xl border px-4 py-3 text-sm font-medium ${styles}`}>
      {children}
    </p>
  );
}

// Animated success tick used after a payment is recorded.
export function SuccessTick() {
  return (
    <div className="relative mx-auto h-24 w-24">
      <span className="absolute inset-0 rounded-full bg-brand/30 animate-ripple" />
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-brand animate-pop">
        <svg viewBox="0 0 32 32" className="h-12 w-12" aria-hidden="true">
          <path d="M8 16.5l5.5 5.5L24 11" fill="none" stroke="rgb(var(--on-brand))" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="check-draw" />
        </svg>
      </div>
    </div>
  );
}

// Accessible modal sheet: bottom sheet on phones, centred dialog on larger screens.
export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  // Portal to <body> so page entrance animations (which create stacking
  // contexts) can't trap the sheet underneath the fixed bottom navigation.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade" />
      <div className="animate-sheet relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-surface p-6 shadow-lift safe-bottom sm:max-w-lg sm:rounded-[28px]">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line sm:hidden" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
