"use client";

import { useRef, useEffect, type ReactNode } from "react";

interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  href?: string;
  className?: string;
  style?: React.CSSProperties;
  target?: string;
  rel?: string;
  "aria-label"?: string;
}

/**
 * A control that leans towards the pointer and springs back when it leaves.
 *
 * Written against the DOM: one transform write per pointermove and a CSS
 * transition for the return. It used to be GSAP plus a custom wiggle ease, which
 * kept the whole motion library in the initial bundle for one hover effect.
 */
export function MagneticButton({
  children,
  strength = 0.35,
  className,
  href,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== "undefined" && "ontouchstart" in window) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: MouseEvent) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = (e.clientX - (left + width / 2)) * strength;
      const y = (e.clientY - (top + height / 2)) * strength;
      el.style.transition = "transform 120ms linear";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transition =
        "transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1)";
      el.style.transform = "translate3d(0, 0, 0)";
    };
    const onEnter = () => {
      el.style.willChange = "transform";
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("mouseenter", onEnter);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("mouseenter", onEnter);
    };
  }, [strength]);

  if (href) {
    return (
      <a ref={ref as React.RefObject<HTMLAnchorElement>} href={href} className={className} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button ref={ref as React.RefObject<HTMLButtonElement>} type="button" className={className} {...props}>
      {children}
    </button>
  );
}
