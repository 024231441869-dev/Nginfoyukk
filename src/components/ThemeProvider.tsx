"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { ThemeMode } from "@/types/news";

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: "dark" | "light";
  setMode: (mode: ThemeMode) => void;
  bookmarks: string[];
  likes: string[];
  toggleBookmark: (articleId: string) => void;
  toggleLike: (articleId: string) => void;
  isBookmarked: (articleId: string) => boolean;
  isLiked: (articleId: string) => boolean;
  plusModalOpen: boolean;
  setPlusModalOpen: (open: boolean) => void;
  newsletterModalOpen: boolean;
  setNewsletterModalOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_STORAGE_KEY = "nginfoyuk_theme_mode";
const BOOKMARK_STORAGE_KEY = "nginfoyuk_bookmarks";
const LIKES_STORAGE_KEY = "nginfoyuk_likes";
const STORE_EVENT = "nginfoyuk-local-store-change";

function subscribeStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function readLocalString(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function subscribeSystemDark(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSystemDarkSnapshot(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function emitStoreChange() {
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);

  const rawMode = useSyncExternalStore(
    subscribeStore,
    () => readLocalString(THEME_STORAGE_KEY, "light"),
    () => "light"
  );
  const systemPrefersDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    () => false
  );
  const rawBookmarks = useSyncExternalStore(
    subscribeStore,
    () => readLocalString(BOOKMARK_STORAGE_KEY, "[]"),
    () => "[]"
  );
  const rawLikes = useSyncExternalStore(
    subscribeStore,
    () => readLocalString(LIKES_STORAGE_KEY, "[]"),
    () => "[]"
  );

  const mode: ThemeMode =
    rawMode === "dark" || rawMode === "light" || rawMode === "system"
      ? rawMode
      : "light";

  const resolvedTheme: "dark" | "light" =
    mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode;

  const bookmarks = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawBookmarks);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  }, [rawBookmarks]);

  const likes = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawLikes);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  }, [rawLikes]);

  useEffect(() => {
    document.body.classList.remove("theme-dark", "theme-light");
    document.body.classList.add(resolvedTheme === "dark" ? "theme-dark" : "theme-light");
  }, [resolvedTheme]);

  const setMode = useCallback((nextMode: ThemeMode) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextMode);
      document.cookie = `_mode=${nextMode}; path=/; max-age=31536000; SameSite=Lax`;
      emitStoreChange();
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleBookmark = useCallback(
    (articleId: string) => {
      const exists = bookmarks.includes(articleId);
      const next = exists
        ? bookmarks.filter((id) => id !== articleId)
        : [articleId, ...bookmarks];
      try {
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
        emitStoreChange();
      } catch {
        // ignore
      }
    },
    [bookmarks]
  );

  const toggleLike = useCallback(
    (articleId: string) => {
      const exists = likes.includes(articleId);
      const next = exists
        ? likes.filter((id) => id !== articleId)
        : [articleId, ...likes];
      try {
        localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
        emitStoreChange();
      } catch {
        // ignore
      }
    },
    [likes]
  );

  const isBookmarked = useCallback(
    (articleId: string) => bookmarks.includes(articleId),
    [bookmarks]
  );

  const isLiked = useCallback(
    (articleId: string) => likes.includes(articleId),
    [likes]
  );

  return (
    <ThemeContext.Provider
      value={{
        mode,
        resolvedTheme,
        setMode,
        bookmarks,
        likes,
        toggleBookmark,
        toggleLike,
        isBookmarked,
        isLiked,
        plusModalOpen,
        setPlusModalOpen,
        newsletterModalOpen,
        setNewsletterModalOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

const emptySubscribe = () => () => {};

export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
