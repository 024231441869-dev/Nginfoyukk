"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { useCms } from "@/components/CmsContext";
import { Header } from "@/components/layout/Header";

export function HeaderAndNav() {
  const pathname = usePathname();
  const { channels } = useCms();
  const primaryChannels = channels.filter((c) => c.inPrimaryNav);
  const overflowChannels = channels.filter((c) => !c.inPrimaryNav);
  const [lainnyaOpen, setLainnyaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lainnyaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (lainnyaRef.current && !lainnyaRef.current.contains(e.target as Node)) {
        setLainnyaOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  let activeChannelSlug: string | null = null;
  if (pathname.startsWith("/kanal/")) {
    activeChannelSlug = pathname.split("/")[2] ?? null;
  } else if (pathname.startsWith("/video")) {
    activeChannelSlug = "video";
  } else if (pathname.startsWith("/galeri")) {
    activeChannelSlug = "galeri";
  }
  const activeChannel = activeChannelSlug
    ? channels.find((c) => c.slug === activeChannelSlug) ?? null
    : null;

  return (
    <div className="sticky top-0 z-40 w-full">
      <Header
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <nav
        aria-label="Navigasi Kanal Utama"
        className="w-full bg-masthead text-masthead-ink border-b border-masthead-rule"
      >
        <div className="warta-container relative flex h-[40px] items-center justify-between">
          <ul className="no-scrollbar flex flex-1 items-center gap-0.5 overflow-x-auto pr-2 text-xs font-bold">
            {primaryChannels.map((ch) => {
              const isCurrent =
                pathname === ch.href ||
                (ch.slug !== "video" && pathname.startsWith(`/kanal/${ch.slug}`));

              return (
                <li key={ch.slug} className="group relative shrink-0">
                  <Link
                    href={ch.href}
                    className={`inline-flex h-[40px] items-center gap-1.5 px-2.5 whitespace-nowrap transition-colors hover:text-accent-2 ${
                      isCurrent ? "text-accent-2" : "text-masthead-ink"
                    }`}
                  >
                    <span>{ch.name}</span>
                    {ch.badgeText ? (
                      <span className="rounded-ui bg-video px-1.5 py-0.5 text-xs font-bold leading-none text-video-ink">
                        {ch.badgeText}
                      </span>
                    ) : null}
                  </Link>

                  {ch.subChannels.length > 0 ? (
                    <div className="invisible absolute left-0 top-[40px] z-50 min-w-[180px] rounded-b-card border border-t-0 border-masthead-rule bg-masthead-2 py-1.5 opacity-0 transition-opacity motion-reduce:transition-none group-hover:visible group-hover:opacity-100 hidden lg:block">
                      {ch.subChannels.map((sub) => (
                        <Link
                          key={`${ch.slug}-${sub.label}`}
                          href={sub.href}
                          className="block px-3.5 py-1.5 text-xs font-medium text-masthead-ink hover:bg-masthead hover:text-accent-2"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div ref={lainnyaRef} className="relative shrink-0 pl-1">
            <button
              type="button"
              id="nav-lainnya-btn"
              onClick={() => setLainnyaOpen((v) => !v)}
              aria-expanded={lainnyaOpen}
              className="nav__link--lainnya inline-flex h-[30px] items-center gap-1 rounded-ui bg-masthead-2 px-2.5 text-xs font-bold text-masthead-ink border border-masthead-rule hover:border-accent-2 hover:text-accent-2 whitespace-nowrap cursor-pointer"
            >
              <Menu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lainnya</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3 w-3 transition-transform motion-reduce:transition-none ${lainnyaOpen ? "rotate-180" : ""}`}
              />
            </button>

            {lainnyaOpen ? (
              <div className="absolute right-0 top-[38px] z-50 w-[300px] rounded-ui border border-masthead-rule bg-masthead-2 p-3">
                <p className="mb-2 border-b border-masthead-rule pb-1.5 text-xs font-bold text-masthead-muted">
                  Semua kanal dan direktori
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {overflowChannels.map((ch) => (
                    <Link
                      key={ch.slug}
                      href={ch.href}
                      onClick={() => setLainnyaOpen(false)}
                      className="rounded-ui px-2.5 py-1.5 text-xs font-medium text-masthead-ink hover:bg-masthead hover:text-accent-2"
                    >
                      {ch.name}
                    </Link>
                  ))}
                  <Link
                    href="/indeks?type=terpopuler"
                    onClick={() => setLainnyaOpen(false)}
                    className="rounded-ui px-2.5 py-1.5 text-xs font-medium text-accent-2 hover:bg-masthead"
                  >
                    Terpopuler
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </nav>

      {activeChannel ? (
        <div
          className="w-full bg-masthead-2 text-masthead-ink"
          style={{ borderBottom: `3px solid ${activeChannel.accentColor}` }}
        >
          <div className="warta-container flex h-[38px] items-center gap-4 overflow-x-auto no-scrollbar text-xs">
            <Link
              href={activeChannel.href}
              className="shrink-0 font-bold text-masthead-ink whitespace-nowrap hover:text-accent-2"
            >
              {activeChannel.name}
            </Link>
            <span className="h-3.5 w-px bg-masthead-rule shrink-0" aria-hidden="true" />
            <div className="flex items-center gap-3 shrink-0">
              {activeChannel.subChannels.map((sub) => (
                <Link
                  key={sub.label}
                  href={sub.href}
                  className="text-masthead-ink hover:text-accent-2 whitespace-nowrap"
                >
                  {sub.label}
                </Link>
              ))}
              <Link
                href={`/indeks?site=${activeChannel.slug}`}
                className="text-masthead-muted hover:text-masthead-ink whitespace-nowrap"
              >
                Indeks {activeChannel.name}
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {mobileMenuOpen ? (
        <div className="border-b border-masthead-rule bg-masthead-2 p-4 text-masthead-ink lg:hidden">
          <div className="warta-container grid grid-cols-2 gap-2 text-xs font-bold">
            {[...primaryChannels, ...overflowChannels].map((ch) => (
              <Link
                key={`mob-${ch.slug}-${ch.name}`}
                href={ch.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-ui border border-masthead-rule bg-masthead px-3 py-2 text-masthead-ink hover:border-accent-2"
              >
                {ch.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
