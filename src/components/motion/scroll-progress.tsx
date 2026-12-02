"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ScrollProgressProps {
  className?: string;
  /** Bar thickness in px. */
  height?: number;
  position?: "top" | "bottom";
  fixed?: boolean;
  /** Follow the scroll with a short spring instead of snapping. */
  spring?: boolean;
}

/**
 * The reading-progress hairline.
 *
 * Written against the platform rather than a motion library: this component is
 * mounted in the root layout, so importing `motion/react` here dragged the whole
 * animation runtime into the initial bundle for a two-pixel bar. The transform
 * is written straight to the node on a rAF that stops as soon as it settles.
 */
export function ScrollProgress({
  className,
  height = 2,
  position = "top",
  fixed = true,
  spring = true,
}: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0;
    let value = 0;
    let frame = 0;

    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${reduce ? target : value})`;
      if (!frame && !reduce) frame = requestAnimationFrame(tick);
    };

    const tick = () => {
      frame = 0;
      value += (target - value) * 0.18;
      if (Math.abs(target - value) < 0.001) value = target;
      el.style.transform = `scaleX(${value})`;
      if (value !== target) frame = requestAnimationFrame(tick);
    };

    read();
    value = target;
    el.style.transform = `scaleX(${value})`;

    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [spring]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "inset-x-0 z-50 origin-left bg-foreground rtl:origin-right",
        fixed ? "fixed" : "absolute",
        position === "top" ? "top-0" : "bottom-0",
        className,
      )}
      style={{ height, transform: "scaleX(0)" }}
    />
  );
}
