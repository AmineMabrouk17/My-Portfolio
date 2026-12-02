"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nContext";
import s from "./LoopingPanels.module.css";

const REPEATS = 3;
const ACCENTS = ["bg-[var(--color-accent)]", "bg-[var(--color-accent-2)]", "bg-[var(--color-status)]"];

/**
 * Inter-section looping strip.
 *
 * A 56px band of repeated labels scrolling forever without a seam. The travel
 * is a CSS keyframe (`data-marquee`), not a GSAP tween, and the direction flip
 * on scroll-back is gone with it: one infinite tween plus a global wheel
 * observer cost more on a phone than the band is worth. Decorative only, so the
 * strip is hidden from assistive tech and parks under reduced motion.
 */
export default function LoopingPanels({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const stripRef = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const items = t("strip.items")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    // Reduced motion parks the band; the slit animation is hidden in CSS, so
    // there is nothing to mark as seen.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.4 }
    );
    io.observe(strip);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={stripRef}
      data-looping-panels
      data-seen={seen ? "true" : "false"}
      aria-hidden="true"
      className={`${s.band} relative flex h-14 items-center overflow-hidden border-y border-[var(--color-border)] bg-[var(--color-surface)]/40 select-none ${className}`}
    >
      <span aria-hidden="true" className={s.reader} />
      <span aria-hidden="true" className={s.slit} />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[var(--color-bg)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[var(--color-bg)] to-transparent" />
      <div
        data-marquee
        style={{ ["--marquee-duration" as string]: "48s" }}
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {Array.from({ length: REPEATS }).flatMap((_, repeat) =>
              items.map((item, index) => {
                const accent = ACCENTS[(repeat * items.length + index) % ACCENTS.length];
                return (
                  <span key={`${repeat}-${index}`} className="flex shrink-0 items-center">
                    <span className="whitespace-nowrap px-7 font-mono text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--color-muted-2)]">
                      {item}
                    </span>
                    <span className={`h-1.5 w-1.5 rotate-45 ${accent}`} />
                  </span>
                );
              }),
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
