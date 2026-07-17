"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { translateContent } from "../content-translations";

export type SiteLocale = "uk" | "en";

type LanguageContextValue = {
  language: SiteLocale;
  locale: SiteLocale;
  setLanguage: (locale: SiteLocale) => void;
  setLocale: (locale: SiteLocale) => void;
  t: (value: string) => string;
};

const LANGUAGE_STORAGE_KEY = "novex-terminal-language-v1";
const LANGUAGE_CHANGE_EVENT = "novex:language-change";
const DEFAULT_LOCALE: SiteLocale = "uk";
let inMemoryLocale: SiteLocale = DEFAULT_LOCALE;

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isSiteLocale(value: unknown): value is SiteLocale {
  return value === "uk" || value === "en";
}

function applyDocumentLocale(locale: SiteLocale) {
  document.documentElement.lang = locale;
}

function getLocalizedDocumentTitle(pathname: string, locale: SiteLocale) {
  const english = locale === "en";

  if (pathname === "/") return english
    ? "Novex Terminal — Grain Logistics Operator"
    : "Novex Terminal — оператор зернової логістики";
  if (pathname === "/quote") return english
    ? "Request a Quotation — Novex Terminal"
    : "Отримати розрахунок — Novex Terminal";
  if (pathname === "/request") return english
    ? "Submit a Request — Novex Terminal"
    : "Залишити заявку — Novex Terminal";
  if (pathname === "/privacy") return english
    ? "Privacy Policy — Novex Terminal"
    : "Політика приватності — Novex Terminal";
  if (pathname === "/photo-credits") return english
    ? "Photo Credits — Novex Terminal"
    : "Джерела фотографій — Novex Terminal";
  if (pathname === "/news" || pathname.startsWith("/news/")) return english
    ? "News — Novex Terminal"
    : "Новини — Novex Terminal";
  if (pathname === "/details/about") return english
    ? "About Us — Novex Terminal"
    : "Про компанію — Novex Terminal";
  if (pathname.startsWith("/details/")) return english
    ? "Services — Novex Terminal"
    : "Послуги — Novex Terminal";

  return null;
}

function readBrowserLocale(): SiteLocale {
  try {
    const storedValue = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSiteLocale(storedValue)) inMemoryLocale = storedValue;
    return inMemoryLocale;
  } catch {
    return inMemoryLocale;
  }
}

function subscribeToLanguage(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== LANGUAGE_STORAGE_KEY) return;
    inMemoryLocale = isSiteLocale(event.newValue) ? event.newValue : DEFAULT_LOCALE;
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  };
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useSyncExternalStore(
    subscribeToLanguage,
    readBrowserLocale,
    () => DEFAULT_LOCALE,
  );

  const setLocale = useCallback((nextLocale: SiteLocale) => {
    inMemoryLocale = nextLocale;
    applyDocumentLocale(nextLocale);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLocale);
    } catch {
      // The selected language still applies to the current visit if storage is unavailable.
    }
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }, []);

  useEffect(() => {
    applyDocumentLocale(locale);
    const localizedTitle = getLocalizedDocumentTitle(pathname, locale);
    if (localizedTitle) document.title = localizedTitle;
  }, [locale, pathname]);

  const contextValue = useMemo(() => ({
    language: locale,
    locale,
    setLanguage: setLocale,
    setLocale,
    t: (value: string) => translateContent(value, locale),
  }), [locale, setLocale]);

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
