"use client";

import Image from "next/image";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./wordmark-hero.module.css";

/**
 * The first section: the name at wordmark scale on the left, the portrait
 * standing at the right edge, and the proof (summary, live builds, actions)
 * stacked under the name. The meta line carries identity and availability.
 *
 * Motion stays in CSS: the letters ignite on arrival, and the scroll-driven
 * timeline dissolves the section as the next one arrives. Reduced motion
 * leaves the composed frame.
 */
const liveWork = [
  { key: "proj.castcue.title", href: "https://cast-cue.cast-cue.workers.dev" },
  { key: "proj.budgetiq.title", href: "https://budget-iq-smoky.vercel.app" },
  { key: "proj.crypto.title", href: "https://crypto-stocks-web-taupe.vercel.app" },
];

export default function WordmarkHero() {
  const { t } = useI18n();
  const word = t("wordmark.word") || "AMINE";

  return (
    <section className={styles.hero} aria-label={t("wordmark.label")}>
      <div className={styles.glow} aria-hidden="true" />

      <p className={styles.meta}>
        <span className={styles.metaGroup}>
          <span className={styles.metaName}>{t("wordmark.owner")}</span>
          <span className={styles.sep} aria-hidden="true">·</span>
          <span>{t("wordmark.role")}</span>
          <span className={styles.sep} aria-hidden="true">·</span>
          <span className={styles.metaQuiet}>{t("wordmark.location")}</span>
        </span>
        <span className={styles.status}>
          <i aria-hidden="true" />
          {t("wordmark.availability")}
        </span>
      </p>

      <div className={styles.main}>
        <div className={styles.copy}>
          <h1 className={styles.wordmark}>
            <span className={styles.srOnly}>{t("wordmark.headline")}</span>
            {/* Ignition: the filament, then the letters, then the embers it throws. */}
            <span className={styles.wordmarkInner}>
              <span className={styles.letters} aria-hidden="true">
                {word.split("").map((letter, i) => (
                  <span key={`${letter}-${i}`} style={{ "--i": i } as React.CSSProperties}>
                    {letter}
                  </span>
                ))}
              </span>
              <span className={styles.strike} aria-hidden="true" />
              <span className={styles.sparks} aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <i key={i} style={{ "--i": i } as React.CSSProperties} />
                ))}
              </span>
            </span>
          </h1>

          <p className={styles.summary}>{t("wordmark.summary")}</p>

          <ul className={styles.work}>
            {liveWork.map(({ key, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <span aria-hidden="true">↗</span>
                  {t(key).split(" — ")[0]}
                </a>
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <a className={styles.btnPrimary} href="#contact">
              {t("hero.cta1")}
            </a>
            <a className={styles.btnGhost} href="#projects">
              {t("hero.cta2")}
            </a>
          </div>
        </div>

        <figure className={styles.portrait}>
          <Image
            src="/hero-amine.png"
            alt={t("hero.portraitAlt")}
            width={820}
            height={1150}
            priority
            sizes="(min-width: 800px) 40vw, 86vw"
          />
        </figure>
      </div>
    </section>
  );
}
