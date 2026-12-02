"use client";

import { useSyncExternalStore } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServer = () => false;

export interface MarqueeProps {
  rows: string[][];
  className?: string;
}

/**
 * A looping line of words.
 *
 * CSS drives it (`data-marquee` in globals.css): two identical halves on one
 * track, translated -50% on a keyframe, so the wrap is seamless. It used to be
 * two infinite GSAP tweens plus a wheel/touch observer, which kept a ticker
 * running on every frame — the single largest main-thread cost on a phone.
 */
export default function Marquee({ rows, className }: MarqueeProps) {
  // Client-only preference, resolved after hydration so server and client
  // render the same markup.
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    getReducedServer
  );

  // One half must stay wider than the viewport at any width; three repeats of
  // a real phrase set clears 1920 comfortably, where six cost the DOM 600 nodes.
  const REPEATS = 3;

  function buildHalf(items: string[]) {
    const half: string[] = [];
    for (let i = 0; i < REPEATS; i++) {
      half.push(...items);
    }
    return half;
  }

  if (prefersReducedMotion) {
    return (
      <div className={className}>
        {rows.map((items, r) => (
          <div key={r} className="overflow-hidden py-2">
            <p className="text-center text-sm text-[var(--color-muted)]">
              {items.join(" • ")}
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={className}>
      {/* The visual rows are aria-hidden because they repeat; the words are
          still available once, as text, for assistive tech. */}
      <p className="sr-only">{rows.flat().join(" · ")}</p>
      {rows.map((items, r) => {
        const half = buildHalf(items);
        return (
          <div key={r} aria-hidden="true" className="overflow-hidden py-2">
            <div data-marquee className="flex w-max">
              {[half, half].map((group, gi) =>
                group.map((text, itemIdx) => (
                  <span
                    key={`${r}-${gi}-${itemIdx}`}
                    className="block shrink-0 whitespace-nowrap px-4 text-[clamp(1rem,2.5vw,1.5rem)] font-bold tracking-tight text-[var(--color-text)] opacity-80"
                  >
                    {text}
                  </span>
                )),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
