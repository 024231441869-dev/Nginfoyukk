"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Check,
  Clock,
  Heart,
  Menu,
  Monitor,
  Moon,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useIsHydrated, useTheme } from "@/components/ThemeProvider";
import { useCms } from "@/components/CmsContext";
import { ThemeMode } from "@/types/news";

interface SuggestPayload {
  tags: Array<{ label: string; slug: string }>;
  channels: Array<{ name: string; slug: string; href: string }>;
  articles: Array<{
    id: string;
    title: string;
    channelName: string;
    url: string;
    relativeTime: string;
  }>;
}

const RECENT_KEY = "nginfoyuk_recent_searches";
const RECENT_EVENT = "nginfoyuk-recent-change";

function subscribeRecent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(RECENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(RECENT_EVENT, callback);
  };
}

function readRecentRaw(): string {
  try {
    return localStorage.getItem(RECENT_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function Header({
  mobileMenuOpen,
  onToggleMobileMenu,
}: {
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}) {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const { mode, setMode, bookmarks, likes, setPlusModalOpen } = useTheme();
  const { siteConfig } = useCms();
  const bookmarkCount = hydrated ? bookmarks.length : 0;
  const likeCount = hydrated ? likes.length : 0;

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const rawRecent = useSyncExternalStore(subscribeRecent, readRecentRaw, () => "[]");
  const recentSearches = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawRecent);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  }, [rawRecent]);
  const [suggest, setSuggest] = useState<SuggestPayload | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!searchFocused) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search/suggest?q=${encodeURIComponent(query.trim())}`,
          { signal: ctrl.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as SuggestPayload;
          setSuggest(data);
        }
      } catch {
        // ignore abort
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, searchFocused]);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(RECENT_EVENT));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      router.push("/search");
      setSearchFocused(false);
      return;
    }
    saveRecentSearch(q);
    setSearchFocused(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const modeOptions: Array<{ value: ThemeMode; label: string; icon: React.ReactNode }> = [
    { value: "system", label: "Setelan perangkat", icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> },
    { value: "dark", label: "Mode gelap", icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" /> },
    { value: "light", label: "Mode terang", icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" /> },
  ];

  return (
    <header className="w-full bg-masthead text-masthead-ink border-b border-masthead-rule">
      <div className="warta-container flex h-[64px] md:h-[72px] items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleMobileMenu ? (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="flex h-9 w-9 items-center justify-center rounded-ui text-masthead-ink hover:bg-masthead-2 lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          ) : null}

          <Link href="/" className="group flex flex-col gap-0.5 leading-none">
            <span className="flex items-center rounded-ui bg-masthead-ink px-2 py-1 border border-masthead-rule">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.logoUrl || "/images/nginfoyuk-logo.png"}
                alt={siteConfig.siteName}
                width={130}
                height={32}
                className="h-6 md:h-7 w-auto object-contain"
              />
            </span>
            <span className="text-xs text-masthead-muted">
              {siteConfig.tagline}
            </span>
          </Link>
        </div>

        <div ref={searchWrapRef} className="relative hidden md:block flex-1 max-w-[440px]">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              id="cSearch"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              placeholder="Cari tokoh, topik atau peristiwa"
              aria-label="Cari berita di Nginfoyuk"
              className="h-[40px] w-full rounded-ui bg-masthead-input pl-4 pr-16 text-sm text-masthead-ink placeholder:text-masthead-muted border border-masthead-rule focus:border-accent-2 focus:outline-none"
            />
            {query.length > 0 ? (
              <button
                type="button"
                aria-label="Hapus kata pencarian"
                onClick={() => setQuery("")}
                className="absolute right-9 flex h-7 w-7 items-center justify-center rounded-ui text-masthead-muted hover:text-masthead-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="submit"
              aria-label="Cari berita"
              className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-ui text-masthead-muted hover:text-masthead-ink cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {searchFocused ? (
            <div className="absolute left-0 right-0 top-[46px] z-50 rounded-ui border border-masthead-rule bg-masthead-2 p-3.5">
              {recentSearches.length > 0 && !query.trim() ? (
                <div className="mb-3 border-b border-masthead-rule pb-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-masthead-muted">
                    <span>Pencarian terkini</span>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          localStorage.removeItem(RECENT_KEY);
                          window.dispatchEvent(new Event(RECENT_EVENT));
                        } catch {
                          // ignore
                        }
                      }}
                      className="text-xs font-medium text-accent-2 hover:underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          setSearchFocused(false);
                          router.push(`/search?q=${encodeURIComponent(term)}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-ui bg-masthead-input px-2.5 py-1 text-xs text-masthead-ink hover:bg-masthead cursor-pointer"
                      >
                        <Clock className="h-3 w-3 text-masthead-muted" aria-hidden="true" />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {suggest ? (
                <div className="space-y-3">
                  {suggest.tags.length > 0 ? (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-masthead-muted">
                        Topik populer
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {suggest.tags.map((t) => (
                          <Link
                            key={t.slug}
                            href={`/tag/${t.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="rounded-ui border border-masthead-rule bg-masthead px-2 py-0.5 text-xs text-accent-2 hover:border-accent-2"
                          >
                            #{t.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {suggest.articles.length > 0 ? (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-masthead-muted">
                        {query.trim() ? "Hasil langsung" : "Berita pilihan"}
                      </p>
                      <ul className="divide-y divide-masthead-rule">
                        {suggest.articles.map((art) => (
                          <li key={art.id}>
                            <Link
                              href={art.url}
                              onClick={() => {
                                if (query.trim()) saveRecentSearch(query);
                                setSearchFocused(false);
                              }}
                              className="flex flex-col py-1.5 text-xs hover:text-accent-2"
                            >
                              <span className="font-medium leading-snug text-masthead-ink">
                                {art.title}
                              </span>
                              <span className="mt-0.5 text-xs text-masthead-muted">
                                {art.channelName}, {art.relativeTime}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-masthead-muted">
                      Tekan Enter untuk mencari &ldquo;{query}&rdquo; di seluruh arsip berita.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            href="/search"
            aria-label="Halaman pencarian"
            className="flex h-8 w-8 items-center justify-center rounded-ui text-masthead-ink hover:bg-masthead-2 md:hidden"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setPlusModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1 rounded-ui bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-ink whitespace-nowrap hover:opacity-90 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Gabung {siteConfig.membershipName}</span>
          </button>

          <Link
            href="/#store-section"
            aria-label="Kunjungi Katalog Store"
            title="Nginfoyuk Store"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-ui text-masthead-muted hover:bg-masthead-2 hover:text-masthead-ink"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Ringkasan Berita Terbaru"
              className="relative flex h-8 w-8 items-center justify-center rounded-ui text-masthead-muted hover:bg-masthead-2 hover:text-masthead-ink cursor-pointer"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-video" />
            </button>

            {notifOpen ? (
              <div className="absolute right-0 top-[42px] z-50 w-72 rounded-ui border border-masthead-rule bg-masthead-2 p-3 text-xs">
                <p className="mb-2 font-bold text-masthead-ink">Kabar cepat hari ini</p>
                <div className="space-y-2 border-t border-masthead-rule pt-2">
                  <Link
                    href="/read/2026/12/11/101/koridor-bus-listrik-terintegrasi-tarif-satu-tiket-jabodetabek"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-ui p-1.5 hover:bg-masthead"
                  >
                    <p className="font-medium text-masthead-ink">
                      Tarif Satu Tiket Bus Listrik Rp 10.000 Siap Diterapkan
                    </p>
                    <span className="text-xs text-accent-2">Nasional, 35 menit lalu</span>
                  </Link>
                  <Link
                    href="/read/2026/12/11/108/timnas-u23-matangkan-taktik-transisi-cepat-di-surabaya"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-ui p-1.5 hover:bg-masthead"
                  >
                    <p className="font-medium text-masthead-ink">
                      Timnas U-23 Matangkan Transisi Cepat Jelang Laga Surabaya
                    </p>
                    <span className="text-xs text-bola">Bola, 7 jam lalu</span>
                  </Link>
                  <Link
                    href="/indeks"
                    onClick={() => setNotifOpen(false)}
                    className="block pt-1 text-center font-bold text-accent-2 hover:underline"
                  >
                    Buka indeks berita
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              id="profileMenuBtn"
              onClick={() => setProfileOpen((v) => !v)}
              aria-label="Menu Akun dan Pengaturan Tampilan"
              className="flex h-8 items-center gap-1.5 rounded-ui border border-masthead-rule bg-masthead-2 px-2.5 text-xs font-medium text-masthead-ink hover:border-accent-2 whitespace-nowrap cursor-pointer"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Akun &amp; Mode</span>
            </button>

            {profileOpen ? (
              <div className="absolute right-0 top-[42px] z-50 w-60 rounded-ui border border-masthead-rule bg-masthead-2 p-2.5 text-xs">
                <div className="mb-2 border-b border-masthead-rule pb-2">
                  <p className="font-bold text-masthead-ink">Pembaca Nginfoyuk ID</p>
                  <p className="text-xs text-masthead-muted">Preferensi baca dan arsip pribadi</p>
                </div>

                <div className="space-y-1 border-b border-masthead-rule pb-2">
                  <Link
                    href="/activity?tab=saved"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between rounded-ui px-2 py-1.5 text-masthead-ink hover:bg-masthead"
                  >
                    <span className="flex items-center gap-2">
                      <Bookmark className="h-3.5 w-3.5 text-accent-2" aria-hidden="true" />
                      <span>Artikel Disimpan</span>
                    </span>
                    <span className="num rounded-ui bg-masthead-input px-1.5 py-0.5 text-xs">
                      {bookmarkCount}
                    </span>
                  </Link>
                  <Link
                    href="/activity?tab=liked"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between rounded-ui px-2 py-1.5 text-masthead-ink hover:bg-masthead"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-mark" aria-hidden="true" />
                      <span>Artikel Disukai</span>
                    </span>
                    <span className="num rounded-ui bg-masthead-input px-1.5 py-0.5 text-xs">
                      {likeCount}
                    </span>
                  </Link>
                </div>

                <div id="menu-darkmode" className="pt-2">
                  <p className="mb-1 px-2 text-xs font-bold text-masthead-muted">
                    Atur mode
                  </p>
                  <div className="space-y-0.5">
                    {modeOptions.map((opt) => {
                      const active = mode === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setMode(opt.value)}
                          className={`flex w-full items-center justify-between rounded-ui px-2 py-1.5 text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-accent font-bold text-accent-ink"
                              : "text-masthead-ink hover:bg-masthead"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {opt.icon}
                            <span>{opt.label}</span>
                          </span>
                          {active ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
