"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { type CustomPage, parseCustomPagesPayload } from "../custom-pages";

const PAGES_CHANGED_EVENT = "novex:published-pages-changed";
const PAGES_STORAGE_KEY = "novex-terminal-pages-version-v1";

type PublishedPagesContextValue = {
  publishedPages: CustomPage[];
  refreshPublishedPages: () => Promise<void>;
};

const PublishedPagesContext = createContext<PublishedPagesContextValue>({
  publishedPages: [],
  refreshPublishedPages: async () => {},
});

export function announcePublishedPagesChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PAGES_CHANGED_EVENT));
  try {
    window.localStorage.setItem(PAGES_STORAGE_KEY, Date.now().toString());
  } catch {
    // The current tab still refreshes through the custom event when storage is unavailable.
  }
}

export default function PublishedPagesProvider({ children }: { children: ReactNode }) {
  const [publishedPages, setPublishedPages] = useState<CustomPage[]>([]);

  const refreshPublishedPages = useCallback(async () => {
    try {
      const response = await fetch("/api/pages", { cache: "no-store" });
      if (!response.ok) return;
      const pages = parseCustomPagesPayload(await response.json())
        .filter((page) => page.published && page.slug.trim() && page.title.trim())
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
      setPublishedPages(pages);
    } catch {
      // Keep the last successfully loaded navigation when the network is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    const refresh = () => { void refreshPublishedPages(); };
    const initialFrame = window.requestAnimationFrame(refresh);
    const refreshOnStorage = (event: StorageEvent) => {
      if (event.key === PAGES_STORAGE_KEY) refresh();
    };
    const refreshOnVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    window.addEventListener(PAGES_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refreshOnStorage);
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refreshOnVisibility);
    const refreshInterval = window.setInterval(refresh, 60_000);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.clearInterval(refreshInterval);
      window.removeEventListener(PAGES_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refreshOnStorage);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refreshOnVisibility);
    };
  }, [refreshPublishedPages]);

  const value = useMemo(
    () => ({ publishedPages, refreshPublishedPages }),
    [publishedPages, refreshPublishedPages],
  );

  return <PublishedPagesContext.Provider value={value}>{children}</PublishedPagesContext.Provider>;
}

export function usePublishedPages() {
  return useContext(PublishedPagesContext);
}
