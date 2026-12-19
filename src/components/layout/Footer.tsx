"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Mail, QrCode, Smartphone, X } from "lucide-react";
import { useCms } from "@/components/CmsContext";
import { useTheme } from "@/components/ThemeProvider";
import photoCredits from "@/data/photo-credits.json";

export function Footer() {
  const { setNewsletterModalOpen, setPlusModalOpen } = useTheme();
  const { siteConfig } = useCms();

  return (
    <footer className="mt-10 w-full bg-masthead text-masthead-ink border-t border-masthead-rule">
      <div className="warta-container py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4 space-y-5">
            <div>
              <Link href="/" className="inline-block">
                <span className="flex items-center rounded-ui bg-masthead-ink px-2.5 py-1.5 border border-masthead-rule w-fit">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={siteConfig.logoUrl || "/images/nginfoyuk-logo.png"}
                    alt={siteConfig.siteName}
                    width={154}
                    height={38}
                    className="h-8 w-auto object-contain"
                  />
                </span>
              </Link>
              <p className="mt-1.5 text-xs text-masthead-muted">
                {siteConfig.tagline}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-masthead-muted">
                Portal berita independen yang menyajikan liputan cepat, terverifikasi, dan mendalam dari berbagai penjuru Nusantara dan dunia.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/nginfoyukk_/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Nginfoyuk"
                className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-ui border border-masthead-rule hover:border-accent-2 transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#feda75" />
                      <stop offset="25%" stopColor="#fa7e1e" />
                      <stop offset="55%" stopColor="#d62976" />
                      <stop offset="80%" stopColor="#962fbf" />
                      <stop offset="100%" stopColor="#4f5bd5" />
                    </linearGradient>
                  </defs>
                  <rect width="24" height="24" rx="5" fill="url(#ig-grad)" />
                  <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                    rx="4"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="3.2"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <circle cx="16.3" cy="7.7" r="1.1" fill="#ffffff" />
                </svg>
              </a>
              <a
                href="https://x.com/Nginfoyuk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter) Nginfoyuk"
                className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-ui border border-masthead-rule bg-black hover:border-accent-2 transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="#ffffff"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>

            <div className="flex items-center gap-3 rounded-ui border border-masthead-rule bg-masthead-2 p-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-ui bg-accent-ink text-masthead">
                <QrCode className="h-10 w-10" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="font-bold text-masthead-ink flex items-center gap-1">
                  <Smartphone className="h-3.5 w-3.5 text-accent-2" aria-hidden="true" />
                  <span>{siteConfig.appDownloadTitle}</span>
                </p>
                <p className="text-xs text-masthead-muted">
                  {siteConfig.appDownloadDescription}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-ui border border-masthead-rule bg-masthead-2 px-3 py-2 text-xs text-masthead-muted">
              <Award className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
              <span>{siteConfig.certificationText}</span>
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <h4 className="mb-3 font-bold text-masthead-ink">Kanal utama</h4>
              <ul className="space-y-2 text-masthead-muted">
                <li><Link href="/kanal/nasional" className="hover:text-masthead-ink">Nasional</Link></li>
                <li><Link href="/kanal/global" className="hover:text-masthead-ink">Global</Link></li>
                <li><Link href="/kanal/megapolitan" className="hover:text-masthead-ink">Megapolitan</Link></li>
                <li><Link href="/kanal/regional" className="hover:text-masthead-ink">Regional</Link></li>
                <li><Link href="/kanal/tekno" className="hover:text-masthead-ink">Tekno</Link></li>
                <li><Link href="/kanal/money" className="hover:text-masthead-ink">Money</Link></li>
                <li><Link href="/kanal/bola" className="hover:text-masthead-ink">Bola</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 font-bold text-masthead-ink">Gaya hidup</h4>
              <ul className="space-y-2 text-masthead-muted">
                <li><Link href="/kanal/otomotif" className="hover:text-masthead-ink whitespace-nowrap">Otomotif</Link></li>
                <li><Link href="/kanal/lifestyle" className="hover:text-masthead-ink whitespace-nowrap">Lifestyle</Link></li>
                <li><Link href="/kanal/tren" className="hover:text-masthead-ink whitespace-nowrap">Tren &amp; Cek Fakta</Link></li>
                <li><Link href="/kanal/travel" className="hover:text-masthead-ink whitespace-nowrap">Travel</Link></li>
                <li><Link href="/kanal/food" className="hover:text-masthead-ink whitespace-nowrap">Food</Link></li>
                <li><Link href="/kanal/properti" className="hover:text-masthead-ink whitespace-nowrap">Properti</Link></li>
                <li><Link href="/kanal/edukasi" className="hover:text-masthead-ink whitespace-nowrap">Edukasi</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 font-bold text-masthead-ink">Fitur &amp; arsip</h4>
              <ul className="space-y-2 text-masthead-muted">
                <li><Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Indeks Berita</Link></li>
                <li><Link href="/galeri" className="hover:text-masthead-ink whitespace-nowrap">Galeri Foto</Link></li>
                <li><Link href="/video" className="hover:text-masthead-ink whitespace-nowrap">Video &amp; Klip</Link></li>
                <li><Link href="/kanal/kolom" className="hover:text-masthead-ink whitespace-nowrap">Opini &amp; Kolom</Link></li>
                <li><Link href="/search" className="hover:text-masthead-ink whitespace-nowrap">Pencarian</Link></li>
                <li><Link href="/activity" className="hover:text-masthead-ink whitespace-nowrap">Simpanan Saya</Link></li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4 text-xs">
            <div className="rounded-ui border border-masthead-rule bg-masthead-2 p-4 space-y-2.5">
              <p className="font-bold text-masthead-ink flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-accent-2" aria-hidden="true" />
                <span>Ringkasan Pagi Nginfoyuk</span>
              </p>
              <p className="text-masthead-muted leading-relaxed">
                Dapatkan intisari 5 berita terpenting setiap pukul 06.30 WIB langsung di kotak masuk Anda.
              </p>
              <button
                type="button"
                onClick={() => setNewsletterModalOpen(true)}
                className="min-h-[44px] w-full rounded-ui bg-accent py-2.5 font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                Berlangganan gratis
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPlusModalOpen(true)}
              className="min-h-[44px] w-full rounded-ui border border-masthead-rule bg-transparent py-2.5 font-medium text-masthead-ink hover:border-accent-2 whitespace-nowrap cursor-pointer"
            >
              Keanggotaan {siteConfig.membershipName}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-masthead-rule pt-5 flex flex-col gap-3 text-xs text-masthead-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Tentang Redaksi</Link>
            <Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Pedoman Media Siber</Link>
            <Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Kebijakan Privasi</Link>
            <Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Hubungi Kami</Link>
            <Link href="/indeks" className="hover:text-masthead-ink whitespace-nowrap">Pasang Iklan</Link>
          </div>
          <p>
            &copy; {siteConfig.copyrightYear} {siteConfig.companyName}. Seluruh hak cipta dilindungi.
          </p>
        </div>

        <div data-credits className="mt-4 border-t border-masthead-rule/60 pt-3 text-xs text-masthead-muted">
          <span className="font-medium text-masthead-ink">Kredit Foto Editorial (Wikimedia Commons): </span>
          {Array.from(new Set(photoCredits.map((c) => `${c.author} (${c.license})`))).slice(0, 8).join("; ")}
        </div>
      </div>
    </footer>
  );
}

export function StickyBottomAd() {
  const [closed, setClosed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const { setPlusModalOpen } = useTheme();
  const { adConfig } = useCms();

  useEffect(() => {
    const onScroll = () => setRevealed(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!adConfig.stickyBottomEnabled || closed || !revealed) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none px-2 pb-1">
      <div className="pointer-events-auto relative flex w-full max-w-[970px] items-center justify-between gap-3 rounded-t-card border border-b-0 border-masthead-rule bg-masthead-2 px-4 py-2 text-xs text-masthead-ink">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="shrink-0 rounded-ui bg-warning px-2 py-0.5 text-xs font-bold text-masthead">
            {adConfig.stickyBottomBadge}
          </span>
          <p className="truncate font-medium">
            {adConfig.stickyBottomText}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPlusModalOpen(true)}
            className="min-h-[44px] rounded-ui bg-mark px-3.5 py-2 text-xs font-bold text-mark-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            {adConfig.stickyBottomCta}
          </button>
          <button
            type="button"
            onClick={() => setClosed(true)}
            aria-label="Close Ads"
            title="Tutup iklan"
            className="flex h-11 w-11 items-center justify-center rounded-ui border border-masthead-rule text-masthead-ink hover:bg-masthead cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function GlobalModals() {
  const {
    plusModalOpen,
    setPlusModalOpen,
    newsletterModalOpen,
    setNewsletterModalOpen,
  } = useTheme();

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (!plusModalOpen && !newsletterModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={plusModalOpen ? "Keanggotaan Nginfoyuk+" : "Newsletter Nginfoyuk"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4"
    >
      {plusModalOpen ? (
        <div className="relative w-full max-w-md rounded-ui border border-rule bg-paper-2 p-6 text-ink">
          <button
            type="button"
            onClick={() => setPlusModalOpen(false)}
            aria-label="Tutup modal keanggotaan"
            className="absolute right-4 top-4 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <h3 className="text-xl font-bold text-ink">
            Nikmati Jurnalisme Berkualitas Tanpa Iklan
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
            Keanggotaan Nginfoyuk+: dukung liputan mendalam redaksi serta dapatkan akses ke seluruh laporan khusus, data interaktif, dan pengarsipan bacaan pribadi.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-ink">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
              <span>Bebas spanduk iklan dan jeda video di seluruh kanal</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
              <span>Edisi Ringkasan Ekonomi dan Kebijakan Publik setiap pekan</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
              <span>Diskon eksklusif acara Nginfoyuk Run dan Forum Literasi</span>
            </li>
          </ul>
          <div className="mt-5 flex items-center justify-between rounded-ui border border-rule bg-paper p-3">
            <div>
              <p className="text-xs font-bold text-ink">Paket Tahunan 12.12</p>
              <p className="num text-xs line-through text-muted">Rp 480.000/tahun</p>
            </div>
            <div className="text-right">
              <p className="num text-lg font-bold text-accent">Rp 299.000</p>
              <p className="text-xs text-success font-medium">Hemat 38%</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => setPlusModalOpen(false)}
              className="flex-1 rounded-ui bg-accent py-2.5 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              Mulai uji coba gratis
            </button>
            <button
              type="button"
              onClick={() => setPlusModalOpen(false)}
              className="rounded-ui border border-rule px-4 py-2.5 text-xs font-medium text-ink hover:bg-paper-3 whitespace-nowrap cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      ) : null}

      {newsletterModalOpen ? (
        <div className="relative w-full max-w-md rounded-ui border border-rule bg-paper-2 p-6 text-ink">
          <button
            type="button"
            onClick={() => {
              setNewsletterModalOpen(false);
              setSubscribed(false);
            }}
            aria-label="Tutup modal newsletter"
            className="absolute right-4 top-4 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <h3 className="text-lg font-bold text-ink">Langganan Newsletter Pagi</h3>
          <p className="mt-1 text-xs text-ink-2">
            Terima intisari berita pilihan setiap pagi pukul 06.30 WIB.
          </p>
          {subscribed ? (
            <div className="mt-4 rounded-ui border border-success bg-paper p-3 text-xs font-medium text-success">
              Terima kasih, alamat <strong>{email}</strong> telah tercatat untuk menerima buletin pagi Nginfoyuk.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-ui border border-rule bg-paper px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-focus"
              />
              <button
                type="submit"
                className="w-full rounded-ui bg-accent py-2.5 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                Daftar buletin harian
              </button>
            </form>
          )}
        </div>
      ) : null}
    </div>
  );
}
