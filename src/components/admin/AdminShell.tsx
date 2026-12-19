"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Compass,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Newspaper,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const ADMIN_NAV = [
  { href: "/admin", label: "Dasbor", icon: LayoutDashboard, exact: true },
  { href: "/admin/articles", label: "Berita & Opini", icon: Newspaper },
  { href: "/admin/insights", label: "Insight Berita", icon: BarChart3 },
  { href: "/admin/channels", label: "Kanal, Tag & Topik", icon: Layers },
  { href: "/admin/media", label: "Media, Event & Store", icon: Film },
  { href: "/admin/assets", label: "Pustaka Aset", icon: ImageIcon },
  { href: "/admin/widgets", label: "Widget & Living", icon: Compass },
  { href: "/admin/comments", label: "Moderasi Komentar", icon: MessageSquare },
  { href: "/admin/settings", label: "Pengaturan & Iklan", icon: Settings },
];

export function AdminShell({
  username,
  children,
}: {
  username: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const cycleMode = () => {
    if (mode === "light") setMode("dark");
    else if (mode === "dark") setMode("system");
    else setMode("light");
  };

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav aria-label="Menu Navigasi Admin" className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={`flex min-h-[44px] items-center gap-2.5 rounded-ui px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              active
                ? "bg-field text-field-ink font-bold"
                : "text-masthead-muted hover:bg-masthead-2 hover:text-masthead-ink"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-paper-2 text-ink flex flex-col lg:flex-row">
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-masthead-rule bg-masthead text-masthead-ink p-4">
        <div className="space-y-5">
          <div className="border-b border-masthead-rule pb-4">
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/admin"
                className="flex items-center rounded-ui bg-masthead-ink px-2 py-1 border border-masthead-rule"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/nginfoyuk-logo.png"
                  alt="Nginfoyuk"
                  width={118}
                  height={29}
                  className="h-6 w-auto object-contain"
                />
              </Link>
              <span className="rounded-ui bg-mark px-2 py-0.5 text-xs font-bold text-mark-ink">
                ADMIN
              </span>
            </div>
            <p className="mt-2 text-xs font-bold text-masthead-ink">
              Nginfoyuk Studio Console
            </p>
            <p className="text-xs text-masthead-muted">
              Panel kendali editorial &amp; situs
            </p>
          </div>

          {renderNavLinks()}
        </div>

        <div className="space-y-2 border-t border-masthead-rule pt-4 text-xs">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center justify-between rounded-ui border border-masthead-rule bg-masthead-2 px-3 py-2 font-medium text-masthead-ink hover:border-accent-2"
          >
            <span>Lihat Situs Pengunjung</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex min-h-[44px] w-full items-center justify-between rounded-ui border border-masthead-rule px-3 py-2 font-medium text-masthead-muted hover:border-mark hover:text-masthead-ink cursor-pointer"
          >
            <span>{loggingOut ? "Keluar…" : `Keluar (${username})`}</span>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-[60px] items-center justify-between gap-3 border-b border-rule bg-paper px-4 sm:px-6 py-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu navigasi admin"
              className="flex h-11 w-11 items-center justify-center rounded-ui border border-rule bg-paper text-ink lg:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-accent">
                <span>Mode Administrator</span>
                <span className="border-l border-rule pl-1.5 text-muted font-medium">
                  URL Terpisah (/admin)
                </span>
              </span>
              <p className="truncate text-sm font-bold text-ink">
                Pengelola Konten &amp; Konfigurasi Nginfoyuk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleMode}
              title={`Tema: ${mode}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-medium text-ink hover:border-accent cursor-pointer"
            >
              {mode === "dark" ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : mode === "light" ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {mode === "dark" ? "Gelap" : mode === "light" ? "Terang" : "Sistem"}
              </span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-ui bg-field px-3.5 text-xs font-bold text-field-ink hover:opacity-90 whitespace-nowrap"
            >
              <span>Web Publik</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        {mobileOpen ? (
          <div className="border-b border-masthead-rule bg-masthead p-4 text-masthead-ink lg:hidden space-y-3">
            {renderNavLinks(() => setMobileOpen(false))}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-[44px] w-full items-center justify-between rounded-ui border border-masthead-rule px-3 py-2 text-xs font-medium text-masthead-ink cursor-pointer"
            >
              <span>Keluar ({username})</span>
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
