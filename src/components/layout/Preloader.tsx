"use client";

import { useEffect, useState } from "react";
import styles from "./preloader.module.css";

/** Counts up once, then gets out of the way. Shown once per session. */
const SESSION_KEY = "am-preloader-shown";
const COUNT_MS = 1600;
const HOLD_MS = 220;
const EXIT_MS = 420;

const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function Preloader() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Reduced motion skips the show, and nobody waits twice in one session.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // Private mode: still show the loader, just without the memo.
    }

    document.documentElement.style.overflow = "hidden";

    let raf = 0;
    let shown = false;
    const timers: number[] = [];
    const start = performance.now();

    const tick = (now: number) => {
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      const t = Math.min(1, (now - start) / COUNT_MS);
      setProgress(easeOutCubic(t) * 100);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
      timers.push(
        window.setTimeout(() => {
          setLeaving(true);
          document.documentElement.style.overflow = "";
          timers.push(
            window.setTimeout(() => setVisible(false), EXIT_MS),
          );
        }, HOLD_MS),
      );
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`${styles.preloader} ${leaving ? styles.leaving : ""}`}
      aria-hidden="true"
    >
      <div className={styles.corner} data-corner="tl">
        FULL-STACK
      </div>
      <div className={styles.corner} data-corner="tr">
        TUNIS &middot; REMOTE
      </div>
      <div className={styles.corner} data-corner="bl">
        RUST + NEXT.JS
      </div>
      <div className={styles.corner} data-corner="br">
        2026
      </div>

      <div
        className={styles.stage}
        style={{ "--fill": `${progress}%` } as React.CSSProperties}
      >
        <div className={styles.wordmark}>
          <span className={styles.outline}>AMINE MABROUK</span>
          <span className={styles.pour}>AMINE MABROUK</span>
        </div>
        <div className={styles.railWrap}>
          <div className={styles.rail}>
            <div className={styles.railBase} />
            {TICKS.map((t) => (
              <div key={t} className={styles.tick} style={{ left: `${t}%` }} />
            ))}
            <div
              className={styles.railFill}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={styles.percent} dir="ltr">
            {Math.round(progress)}%
          </div>
        </div>
      </div>
    </div>
  );
}
