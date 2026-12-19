"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import {
  AdminInputField,
  AdminNotice,
  AdminTextareaField,
} from "@/components/admin/AdminUiHelpers";
import { AdminAssetPicker } from "@/components/admin/AdminAssetPicker";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { DEFAULT_AD_CONFIG, DEFAULT_SITE_CONFIG } from "@/lib/cms-defaults";
import { AdAndBannerConfig, SiteIdentityConfig } from "@/types/cms";

export function AdminSettingsClient() {
  const [siteConfig, setSiteConfig] = useState<SiteIdentityConfig>(DEFAULT_SITE_CONFIG);
  const [adConfig, setAdConfig] = useState<AdAndBannerConfig>(DEFAULT_AD_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat pengaturan.");
        return (await res.json()) as {
          siteConfig: SiteIdentityConfig;
          adConfig: AdAndBannerConfig;
        };
      })
      .then((json) => {
        setSiteConfig(json.siteConfig);
        setAdConfig(json.adConfig);
      })
      .catch((err: Error) => setNotice({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteConfig, adConfig }),
      });
      const json = (await res.json()) as {
        siteConfig?: SiteIdentityConfig;
        adConfig?: AdAndBannerConfig;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan pengaturan.");
      if (json.siteConfig) setSiteConfig(json.siteConfig);
      if (json.adConfig) setAdConfig(json.adConfig);
      setNotice({
        type: "success",
        text: "Identitas situs dan konfigurasi slot iklan berhasil disimpan dan diterapkan.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const json = (await res.json()) as {
        siteConfig?: SiteIdentityConfig;
        adConfig?: AdAndBannerConfig;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Gagal mereset data.");
      if (json.siteConfig) setSiteConfig(json.siteConfig);
      if (json.adConfig) setAdConfig(json.adConfig);
      setConfirmReset(false);
      setNotice({
        type: "success",
        text: "Seluruh konten berita, kanal, media, widget, dan pengaturan dikembalikan ke data bawaan.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal reset.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat pengaturan situs & iklan…" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink">Pengaturan Situs, Branding &amp; Slot Iklan</h1>
          <p className="mt-1 text-xs text-ink-2">
            Ubah identitas {siteConfig.siteName}, logo, hak cipta, dan seluruh banner promosi di portal publik.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Menyimpan…" : "Simpan Pengaturan"}</span>
        </button>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <section className="rounded-ui border border-rule bg-paper p-5 space-y-4">
        <h2 className="border-b border-rule pb-2 text-sm font-bold text-ink">
          1. Identitas Situs &amp; Branding Utama
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminInputField
            label="Nama Portal"
            value={siteConfig.siteName}
            onChange={(v) => setSiteConfig({ ...siteConfig, siteName: v })}
          />
          <AdminInputField
            label="Tagline Masthead"
            value={siteConfig.tagline}
            onChange={(v) => setSiteConfig({ ...siteConfig, tagline: v })}
          />
          <AdminInputField
            label="Judul SEO Tab Browser"
            value={siteConfig.siteTitle}
            onChange={(v) => setSiteConfig({ ...siteConfig, siteTitle: v })}
          />
          <AdminAssetPicker
            compact
            label="Logo Portal (Unggah dari Perangkat atau Pilih Aset)"
            value={siteConfig.logoUrl}
            onChange={(v) => setSiteConfig({ ...siteConfig, logoUrl: v })}
          />
          <AdminInputField
            label="Nama Keanggotaan Premium"
            value={siteConfig.membershipName}
            onChange={(v) => setSiteConfig({ ...siteConfig, membershipName: v })}
          />
          <AdminInputField
            label="Judul Katalog Store"
            value={siteConfig.storeTitle}
            onChange={(v) => setSiteConfig({ ...siteConfig, storeTitle: v })}
          />
          <AdminInputField
            label="Nama Perusahaan / Penerbit"
            value={siteConfig.companyName}
            onChange={(v) => setSiteConfig({ ...siteConfig, companyName: v })}
          />
          <AdminInputField
            label="Tahun Hak Cipta"
            value={siteConfig.copyrightYear}
            onChange={(v) => setSiteConfig({ ...siteConfig, copyrightYear: v })}
          />
        </div>
        <AdminTextareaField
          label="Deskripsi Meta Situs"
          value={siteConfig.siteDescription}
          onChange={(v) => setSiteConfig({ ...siteConfig, siteDescription: v })}
          rows={2}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminInputField
            label="Teks Sertifikasi Redaksi"
            value={siteConfig.certificationText}
            onChange={(v) => setSiteConfig({ ...siteConfig, certificationText: v })}
          />
          <AdminInputField
            label="Judul Kotak Aplikasi Mobile"
            value={siteConfig.appDownloadTitle}
            onChange={(v) => setSiteConfig({ ...siteConfig, appDownloadTitle: v })}
          />
        </div>
        <AdminInputField
          label="Deskripsi Unduh Aplikasi"
          value={siteConfig.appDownloadDescription}
          onChange={(v) => setSiteConfig({ ...siteConfig, appDownloadDescription: v })}
        />
      </section>

      <section className="rounded-ui border border-rule bg-paper p-5 space-y-4">
        <h2 className="border-b border-rule pb-2 text-sm font-bold text-ink">
          2. Slot Billboard Atas &amp; Strip Promo
        </h2>

        <div className="flex flex-wrap gap-6 text-xs">
          <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={adConfig.billboardEnabled}
              onChange={(e) => setAdConfig({ ...adConfig, billboardEnabled: e.target.checked })}
              className="h-4 w-4 accent-accent"
            />
            <span>Tampilkan Billboard Atas</span>
          </label>
          <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={adConfig.promoStripEnabled}
              onChange={(e) => setAdConfig({ ...adConfig, promoStripEnabled: e.target.checked })}
              className="h-4 w-4 accent-accent"
            />
            <span>Tampilkan Strip Promo Beranda</span>
          </label>
          <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={adConfig.stickyBottomEnabled}
              onChange={(e) => setAdConfig({ ...adConfig, stickyBottomEnabled: e.target.checked })}
              className="h-4 w-4 accent-accent"
            />
            <span>Tampilkan Banner Melayang Bawah</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminInputField
            label="Judul Billboard"
            value={adConfig.billboardTitle}
            onChange={(v) => setAdConfig({ ...adConfig, billboardTitle: v })}
          />
          <AdminInputField
            label="Label Badge Billboard"
            value={adConfig.billboardBadge}
            onChange={(v) => setAdConfig({ ...adConfig, billboardBadge: v })}
          />
          <AdminInputField
            label="Subjudul Billboard"
            value={adConfig.billboardSubtitle}
            onChange={(v) => setAdConfig({ ...adConfig, billboardSubtitle: v })}
          />
          <AdminInputField
            label="Teks Tombol Billboard"
            value={adConfig.billboardCtaLabel}
            onChange={(v) => setAdConfig({ ...adConfig, billboardCtaLabel: v })}
          />
          <AdminInputField
            label="Badge Strip Promo"
            value={adConfig.promoStripBadge}
            onChange={(v) => setAdConfig({ ...adConfig, promoStripBadge: v })}
          />
          <AdminInputField
            label="Teks Strip Promo"
            value={adConfig.promoStripText}
            onChange={(v) => setAdConfig({ ...adConfig, promoStripText: v })}
          />
          <AdminInputField
            label="Tautan Strip Promo"
            value={adConfig.promoStripHref}
            onChange={(v) => setAdConfig({ ...adConfig, promoStripHref: v })}
          />
        </div>
      </section>

      <section className="rounded-ui border border-rule bg-paper p-5 space-y-4">
        <h2 className="border-b border-rule pb-2 text-sm font-bold text-ink">
          3. Banner Sidebar, Newsletter &amp; Sticky Bawah
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <AdminInputField
            label="Judul Iklan Sidebar 300x250"
            value={adConfig.sidebarPrimaryTitle}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarPrimaryTitle: v })}
          />
          <AdminInputField
            label="Deskripsi Sidebar 300x250"
            value={adConfig.sidebarPrimaryDesc}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarPrimaryDesc: v })}
          />
          <AdminInputField
            label="Tombol Sidebar 300x250"
            value={adConfig.sidebarPrimaryCta}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarPrimaryCta: v })}
          />
          <AdminInputField
            label="Judul Iklan Sidebar 300x600"
            value={adConfig.sidebarArchiveTitle}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarArchiveTitle: v })}
          />
          <AdminInputField
            label="Deskripsi Sidebar 300x600"
            value={adConfig.sidebarArchiveDesc}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarArchiveDesc: v })}
          />
          <AdminInputField
            label="Tombol Sidebar 300x600"
            value={adConfig.sidebarArchiveCta}
            onChange={(v) => setAdConfig({ ...adConfig, sidebarArchiveCta: v })}
          />
          <AdminInputField
            label="Judul Kartu Harian Premium"
            value={adConfig.harianPremiumTitle}
            onChange={(v) => setAdConfig({ ...adConfig, harianPremiumTitle: v })}
          />
          <AdminInputField
            label="Deskripsi Harian Premium"
            value={adConfig.harianPremiumDesc}
            onChange={(v) => setAdConfig({ ...adConfig, harianPremiumDesc: v })}
          />
          <AdminInputField
            label="Tombol Harian Premium"
            value={adConfig.harianPremiumCta}
            onChange={(v) => setAdConfig({ ...adConfig, harianPremiumCta: v })}
          />
          <AdminInputField
            label="Label Newsletter"
            value={adConfig.newsletterLabel}
            onChange={(v) => setAdConfig({ ...adConfig, newsletterLabel: v })}
          />
          <AdminInputField
            label="Judul Banner Newsletter"
            value={adConfig.newsletterTitle}
            onChange={(v) => setAdConfig({ ...adConfig, newsletterTitle: v })}
          />
          <AdminInputField
            label="Tombol Banner Newsletter"
            value={adConfig.newsletterCta}
            onChange={(v) => setAdConfig({ ...adConfig, newsletterCta: v })}
          />
          <AdminInputField
            label="Badge Banner Bawah Sticky"
            value={adConfig.stickyBottomBadge}
            onChange={(v) => setAdConfig({ ...adConfig, stickyBottomBadge: v })}
          />
          <AdminInputField
            label="Teks Banner Bawah Sticky"
            value={adConfig.stickyBottomText}
            onChange={(v) => setAdConfig({ ...adConfig, stickyBottomText: v })}
          />
          <AdminInputField
            label="Tombol Banner Bawah Sticky"
            value={adConfig.stickyBottomCta}
            onChange={(v) => setAdConfig({ ...adConfig, stickyBottomCta: v })}
          />
        </div>
      </section>

      <section className="rounded-ui border border-warning/60 bg-paper p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-mark">Reset Seluruh CMS ke Data Awal</h2>
          <p className="mt-0.5 text-xs text-ink-2">
            Mengembalikan berita, kanal, media, widget, dan pengaturan ke konfigurasi standar {siteConfig.siteName}.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              disabled={saving}
              className="min-h-[44px] rounded-ui bg-mark px-4 py-2 text-xs font-bold text-mark-ink hover:opacity-90 cursor-pointer"
            >
              Ya, Reset Semua Data
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] rounded-ui border border-rule bg-paper-2 px-4 py-2 text-xs font-medium text-ink cursor-pointer"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-ui border border-warning bg-paper-2 px-4 py-2 text-xs font-bold text-mark hover:bg-paper-3 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset ke Data Bawaan</span>
          </button>
        )}
      </section>
    </form>
  );
}
