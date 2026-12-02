"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n, type Locale } from "@/i18n/I18nContext";

type CvLanguage = "en" | "fr";

const options: { code: CvLanguage; labelKey: string }[] = [
  { code: "en", labelKey: "cv.en" },
  { code: "fr", labelKey: "cv.fr" },
];

const SITE_LOCALE_TO_CV: Partial<Record<Locale, CvLanguage>> = {
  en: "en",
  fr: "fr",
};

function filenameFromHeader(header: string | null): string | null {
  if (!header) return null;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8) return decodeURIComponent(utf8[1]);
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1] : null;
}

/**
 * "Download CV" disclosure: two languages, keyboard operable, a busy state
 * while the PDF is fetched and an inline error if it cannot be prepared.
 * Modelled on the language switcher so the nav keeps one interaction contract.
 */
export default function DownloadCv({ className = "" }: { className?: string }) {
  const { t, locale } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState<CvLanguage | null>(null);
  const [error, setError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = SITE_LOCALE_TO_CV[locale] ?? "en";

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  async function download(code: CvLanguage) {
    setBusy(code);
    setError(false);

    try {
      const response = await fetch(`/api/cv/${code}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`CV request failed with ${response.status}`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download =
        filenameFromHeader(response.headers.get("content-disposition")) ??
        `Amine_Mabrouk_CV_${code.toUpperCase()}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      setBusy(null);
      setIsOpen(false);
      triggerRef.current?.focus();
    } catch (cause) {
      console.error("[cv] PDF download failed", cause);
      setBusy(null);
      setError(true);
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="cv-menu"
        aria-label={`${t("cv.download")} — ${t(`cv.${current}`)}`}
        aria-busy={busy !== null}
        className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-white/5 px-3 text-[14px] font-medium text-[var(--color-muted)] cursor-pointer transition-colors duration-200 hover:border-[var(--color-border-2)] hover:bg-white/10 hover:text-[var(--color-text)] font-[inherit] disabled:cursor-wait disabled:opacity-70"
        disabled={busy !== null}
        onClick={(event) => {
          event.stopPropagation();
          setError(false);
          setIsOpen((open) => !open);
        }}
      >
        {busy ? (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
            className="animate-spin"
          >
            <path d="M12 3a9 9 0 1 0 9 9" />
          </svg>
        ) : (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M4 21h16" />
          </svg>
        )}
        <span>{t("cv.short")}</span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M2.5 3.5L5 6L7.5 3.5" />
        </svg>
      </button>

      {/* Same disclosure recipe as the language menu: always mounted so it can
          grow from its trigger, hidden from the tab order while collapsed. */}
      <div
        id="cv-menu"
        data-open={isOpen}
        aria-label={t("cv.choose")}
        className="cv-menu absolute top-[calc(100%+6px)] end-0 min-w-[188px] rounded-xl border border-[var(--color-border-2)] bg-[var(--color-surface)] p-1.5"
        style={{ boxShadow: "0 12px 32px -8px rgba(0,0,0,0.6)" }}
      >
        <p className="px-3 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-muted-2)]">
          {t("cv.choose")}
        </p>

        {options.map((option) => {
          const isCurrent = option.code === current;
          return (
            <button
              key={option.code}
              type="button"
              lang={option.code}
              aria-current={isCurrent ? "true" : undefined}
              disabled={busy !== null}
              className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border-none bg-transparent px-3 text-start text-[14px] cursor-pointer transition-colors duration-150 font-[inherit] disabled:cursor-wait disabled:opacity-60 ${
                isCurrent
                  ? "text-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)]"
                  : "text-[var(--color-muted)] hover:bg-white/5 hover:text-[var(--color-text)]"
              }`}
              onClick={() => {
                void download(option.code);
              }}
            >
              <span>{t(option.labelKey)}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted-2)]">
                {busy === option.code ? t("cv.preparing") : option.code}
              </span>
            </button>
          );
        })}

        {error && (
          <div
            role="alert"
            className="mt-1 flex items-start justify-between gap-2 rounded-lg border border-[var(--color-accent)]/40 px-3 py-2 text-[12px] text-[var(--color-accent-2)]"
          >
            <span>{t("cv.error")}</span>
            <button
              type="button"
              className="shrink-0 cursor-pointer border-none bg-transparent p-0 text-[12px] font-semibold text-[var(--color-accent)] underline underline-offset-2 font-[inherit]"
              onClick={() => {
                setError(false);
                void download(current);
              }}
            >
              {t("cv.retry")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
