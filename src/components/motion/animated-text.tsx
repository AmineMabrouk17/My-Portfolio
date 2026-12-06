"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type AnimatedTextProps = {
  /** Full sentence to split into masked, staggered words. */
  text: string;
  /** Element to render. */
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  className?: string;
  /** Delay before the first word moves, in seconds. */
  delay?: number;
  /** Time between consecutive word starts, in seconds. */
  stagger?: number;
  /** Per-word travel time, in seconds. */
  duration?: number;
  /** Kept for call-site compatibility; the reveal triggers on intersection. */
  threshold?: string;
};

/**
 * A sentence revealed word by word from behind a mask.
 *
 * CSS does all of it: the words start translated inside their overflow-hidden
 * wrapper (globals.css), and flipping `data-reveal` runs a staggered transform
 * transition. The only JavaScript is an IntersectionObserver that flips the
 * attribute once — GSAP used to animate every heading on a throttled phone, and
 * that work showed up as main-thread time in Lighthouse.
 */
export function AnimatedText({
  text,
  as: Tag = "p",
  className,
  delay = 0,
  stagger = 0.03,
  duration = 0.9,
}: AnimatedTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ").filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el || words.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.reveal = "visible";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          el.dataset.reveal = "visible";
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);

    // Never leave copy hidden if the observer or hydration never runs.
    const failsafe = window.setTimeout(() => {
      if (el.dataset.reveal === "pending") el.dataset.reveal = "visible";
    }, 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [words.length]);

  if (words.length === 0) return null;

  const Component = Tag as React.ElementType;

  return (
    <Component
      ref={ref}
      aria-label={text}
      data-reveal="pending"
      className={cn(className)}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-stagger": `${stagger}s`,
          "--reveal-duration": `${duration}s`,
        } as CSSProperties
      }
    >
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden align-top">
            <span
              aria-hidden="true"
              data-animated-text-word
              style={{ "--i": i } as CSSProperties}
              className="inline-block will-change-transform"
            >
              {word}
            </span>
          </span>
          {/* The gap must live between the two masked boxes, not inside one:
              a space after an inline-block child is trimmed, which fused every
              heading into "Engineerwhoships." */}
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Component>
  );
}
