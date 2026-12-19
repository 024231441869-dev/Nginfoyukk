import { AdAndBannerConfig, SiteIdentityConfig } from "@/types/cms";

export const DEFAULT_SITE_CONFIG: SiteIdentityConfig = {
  siteName: "Nginfoyuk",
  tagline: "Jernih melihat Nusantara",
  siteTitle: "Berita Terkini Hari Ini, Kabar Akurat Terbaru Indonesia - Nginfoyuk",
  siteDescription:
    "Portal berita nasional, ekonomi, tekno, bola, megapolitan, gaya hidup, video, dan galeri foto terkini dari Nusantara.",
  logoUrl: "/images/nginfoyuk-logo.png",
  companyName: "PT Nginfoyuk Digital Nusantara",
  copyrightYear: "2026",
  certificationText: "Terverifikasi Dewan Pers, Sertifikasi Jurnalisme Terpercaya 2026",
  membershipName: "Nginfoyuk+",
  appDownloadTitle: "Unduh Aplikasi Nginfoyuk",
  appDownloadDescription:
    "Tersedia gratis di Google Play dan App Store untuk akses berita kilat.",
  storeTitle: "Katalog Pilihan Pembaca",
};

export const DEFAULT_AD_CONFIG: AdAndBannerConfig = {
  billboardEnabled: true,
  billboardTitle: "Arsip Data Terbuka dan Liputan Khusus Nginfoyuk+ 2026",
  billboardSubtitle:
    "Peta kebijakan fiskal daerah, grafik proyeksi energi, dan laporan lapangan Nusantara bebas iklan.",
  billboardBadge: "Billboard 970x90",
  billboardCtaLabel: "Gabung Nginfoyuk+",
  promoStripEnabled: true,
  promoStripBadge: "Promo 12.12",
  promoStripText:
    "Diskon 38% Keanggotaan Tahunan Nginfoyuk+ dan Festival Literasi Nusantara 2027",
  promoStripHref: "/kanal/event",
  sidebarPrimaryTitle: "Laporan Khusus Ekonomi dan Kebijakan Nginfoyuk+",
  sidebarPrimaryDesc:
    "Edisi khusus tanpa banner iklan serta buletin analis pasar setiap pagi.",
  sidebarPrimaryCta: "Pelajari paket pembaca",
  sidebarArchiveTitle: "Arsip Surat Kabar Digital dan Riset Daerah",
  sidebarArchiveDesc:
    "Telusuri edisi cetak harian, data provinsi, dan dokumen parlemen terkurasi.",
  sidebarArchiveCta: "Pelajari paket pembaca",
  harianPremiumTitle: "Nginfoyuk Harian Premium",
  harianPremiumDesc:
    "Dapatkan akses ke edisi surat kabar digital harian, jurnalisme data, dan ulasan kebijakan mendalam setiap pagi.",
  harianPremiumCta: "Lihat edisi hari ini",
  newsletterLabel: "Nginfoyuk Brief Newsletter",
  newsletterTitle: "Ringkasan Pagi Pukul 06.30 WIB dari Meja Redaksi Nginfoyuk",
  newsletterDesc:
    "Lima topik kebijakan, pasar, dan laporan lapangan pilihan sebelum jam kerja dimulai.",
  newsletterCta: "Daftar newsletter",
  stickyBottomEnabled: true,
  stickyBottomBadge: "Promo",
  stickyBottomText:
    "Baca bebas gangguan iklan dengan Nginfoyuk+: uji coba 30 hari sekarang.",
  stickyBottomBrand: "Nginfoyuk+",
  stickyBottomCta: "Aktifkan",
};

export interface BuiltinAssetPreset {
  label: string;
  category: string;
  path: string;
}

export const BUILTIN_MEDIA_ASSETS: BuiltinAssetPreset[] = [
  { label: "Logo Resmi Nginfoyuk", category: "Branding", path: "/images/nginfoyuk-logo.png" },
  { label: "Nasional — Transit Perkotaan", category: "Berita", path: "/images/editorial/nasional-transit.jpg" },
  { label: "Megapolitan — Gedung Ibu Kota", category: "Berita", path: "/images/editorial/megapolitan-skyline.jpg" },
  { label: "Regional — Pasar Nusantara", category: "Berita", path: "/images/editorial/regional-market.jpg" },
  { label: "Global — Pelabuhan Dunia", category: "Berita", path: "/images/editorial/global-port.jpg" },
  { label: "Tekno — Chip & Komputasi", category: "Tekno", path: "/images/editorial/tekno-chip.jpg" },
  { label: "Tekno — Perangkat Digital", category: "Tekno", path: "/images/editorial/tekno-device.jpg" },
  { label: "Sains — Antariksa & Riset", category: "Tekno", path: "/images/editorial/sains-space.jpg" },
  { label: "Money — Bursa & Keuangan", category: "Ekonomi", path: "/images/editorial/money-finance.jpg" },
  { label: "UMKM — Kerajinan Lokal", category: "Ekonomi", path: "/images/editorial/umkm-craft.jpg" },
  { label: "Properti — Hunian Modern", category: "Ekonomi", path: "/images/editorial/properti-housing.jpg" },
  { label: "Bola — Laga Stadion", category: "Olahraga", path: "/images/editorial/bola-match.jpg" },
  { label: "Bola — Lintasan Atletik", category: "Olahraga", path: "/images/editorial/bola-track.jpg" },
  { label: "Otomotif — Jalan Tol", category: "Gaya Hidup", path: "/images/editorial/otomotif-road.jpg" },
  { label: "Edukasi — Perpustakaan", category: "Gaya Hidup", path: "/images/editorial/edukasi-library.jpg" },
  { label: "Lifestyle — Kesehatan", category: "Gaya Hidup", path: "/images/editorial/lifestyle-health.jpg" },
  { label: "Food — Kopi Nusantara", category: "Gaya Hidup", path: "/images/editorial/food-coffee.jpg" },
  { label: "Travel — Pegunungan", category: "Gaya Hidup", path: "/images/editorial/travel-mountain.jpg" },
  { label: "Homey — Interior Rumah", category: "Gaya Hidup", path: "/images/editorial/homey-interior.jpg" },
  { label: "Lestari — Alam Hijau", category: "Gaya Hidup", path: "/images/editorial/lestari-green.jpg" },
  { label: "Kolom — Meja Redaksi", category: "Opini", path: "/images/editorial/kolom-desk.jpg" },
  { label: "Hype — Panggung Musik", category: "Hiburan", path: "/images/editorial/hype-stage.jpg" },
  { label: "Event — Forum & Seminar", category: "Media", path: "/images/editorial/event-crowd.jpg" },
  { label: "Podcast — Studio Siaran", category: "Media", path: "/images/editorial/podcast-studio.jpg" },
  { label: "Klip Vertikal 1", category: "Klip", path: "/images/editorial/clip-vertical-1.jpg" },
  { label: "Klip Vertikal 2", category: "Klip", path: "/images/editorial/clip-vertical-2.jpg" },
  { label: "Klip Vertikal 3", category: "Klip", path: "/images/editorial/clip-vertical-3.jpg" },
  { label: "Klip Vertikal 4", category: "Klip", path: "/images/editorial/clip-vertical-4.jpg" },
  { label: "Klip Vertikal 5", category: "Klip", path: "/images/editorial/clip-vertical-5.jpg" },
  { label: "Klip Vertikal 6", category: "Klip", path: "/images/editorial/clip-vertical-6.jpg" },
];

