import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((message, tone = "success") => {
    const id = nextId.current++;
    // Ignore an identical toast that is already showing (e.g. two parallel 401s).
    setToasts((current) => (current.some((toast) => toast.message === message)
      ? current
      : [...current.slice(-2), { id, message, tone }]));
    window.setTimeout(() => dismiss(id), 3600);
  }, [dismiss]);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lift ${
              toast.tone === "error" ? "bg-danger text-white" : "bg-ink text-bg"
            }`}
          >
            <span aria-hidden="true">{toast.tone === "error" ? "⚠️" : "✅"}</span>
            <span>{toast.message}</span>
            <button type="button" onClick={() => dismiss(toast.id)} className="ml-1 opacity-70 transition hover:opacity-100" aria-label="Dismiss">✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
