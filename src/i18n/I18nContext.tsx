"use client";

import { createContext, useContext, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import en from "./locales/en/common.json";
import fr from "./locales/fr/common.json";
import ar from "./locales/ar/common.json";

const locales = { en, fr, ar } as const;
type Locale = keyof typeof locales;

const STORAGE_KEY = "preferred-lang";

/** The cookie the server reads so the first paint is already in the right
 *  language and direction. `localStorage` alone can only be read after
 *  hydration, which flashed English over an RTL shell for returning visitors. */
export const LOCALE_COOKIE = "preferred-lang";

function persistLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* storage disabled: the session still works, it just will not be remembered */
  }
}

interface I18nContextType {
  locale: Locale;
  t: (key: string) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj) as string;
}

function subscribeToStorage(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function getSnapshot(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
  return saved && saved in locales ? saved : "en";
}

export function I18nProvider({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  // The server snapshot is the locale the server already rendered, so hydration
  // matches; the client snapshot then reads storage and takes over.
  const getServerSnapshot = useCallback(() => initialLocale, [initialLocale]);
  const locale = useSyncExternalStore(subscribeToStorage, getSnapshot, getServerSnapshot);
  const [, forceRender] = useState(0);

  const setLocale = useCallback((newLocale: Locale) => {
    persistLocale(newLocale);
    forceRender((n) => n + 1);
  }, []);

  // A visitor who stored a locale before the cookie existed gets one written on
  // their next visit, so the following server render matches their choice.
  useEffect(() => {
    if (getSnapshot() !== initialLocale) persistLocale(getSnapshot());
  }, [initialLocale]);

  // Keep <html lang/dir> in sync with the stored locale on first paint and on
  // every change. Without this a returning Arabic visitor keeps LTR layout
  // until they switch languages again.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("lang", locale);
    root.setAttribute("dir", locale === "ar" ? "rtl" : "ltr");
  }, [locale]);

  const t = useCallback(
    (key: string): string => {
      return getNestedValue(locales[locale], key) || key;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, t, setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

export type { Locale };
