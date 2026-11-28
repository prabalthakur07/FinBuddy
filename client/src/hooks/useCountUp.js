import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Animates a number from its previous value to `target` (ease-out cubic).
export default function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const to = Number(target) || 0;
    if (prefersReducedMotion()) {
      fromRef.current = to;
      setValue(to);
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setValue(from + (to - from) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else fromRef.current = to;
    };
    frame = requestAnimationFrame(tick);
    // Browsers pause animation frames in background or throttled tabs; never
    // leave a money figure stuck mid-animation, always land on the real value.
    const settle = setTimeout(() => {
      cancelAnimationFrame(frame);
      fromRef.current = to;
      setValue(to);
    }, duration + 150);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      fromRef.current = to;
    };
  }, [target, duration]);

  return value;
}
