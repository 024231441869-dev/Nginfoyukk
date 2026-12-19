import { ChannelDefinition, TopicSummary } from "@/types/news";

export const CHANNELS: ChannelDefinition[] = [
  {
    slug: "news",
    name: "News",
    href: "/kanal/news",
    accentColor: "var(--color-accent)",
    inPrimaryNav: true,
    description: "Berita terkini nasional, politik, hukum, dan peristiwa hangat Nusantara.",
    subChannels: [
      { label: "Nasional", slug: "nasional", href: "/kanal/nasional" },
      { label: "Global", slug: "global", href: "/kanal/global" },
      { label: "Megapolitan", slug: "megapolitan", href: "/kanal/megapolitan" },
      { label: "Regional", slug: "regional", href: "/kanal/regional" },
      { label: "Kilas Daerah", slug: "kilas-daerah", href: "/indeks?type=sorotan" },
      { label: "Indeks Berita", slug: "indeks", href: "/indeks" },
    ],
  },
  {
    slug: "nusaraya",
    name: "Nusaraya",
    href: "/kanal/regional",
    accentColor: "var(--color-field)",
    inPrimaryNav: true,
    description: "Laporan mendalam dari seluruh provinsi dan pusat pertumbuhan baru Indonesia.",
    subChannels: [
      { label: "Jawa & Bali", slug: "regional", href: "/kanal/regional" },
      { label: "Sumatera", slug: "regional", href: "/kanal/regional" },
      { label: "Kalimantan & IKN", slug: "nasional", href: "/kanal/nasional" },
      { label: "Sulawesi & Timur", slug: "regional", href: "/kanal/regional" },
    ],
  },
  {
    slug: "money",
    name: "Money",
    href: "/kanal/money",
    accentColor: "var(--color-gold-up)",
    inPrimaryNav: true,
    description: "Kabar ekonomi makro, pasar modal, perbankan, pajak, dan keuangan pribadi.",
    subChannels: [
      { label: "Ekonomi Makro", slug: "money", href: "/kanal/money" },
      { label: "Keuangan Pribadi", slug: "money", href: "/kanal/money" },
      { label: "Bursa & Investasi", slug: "money", href: "/kanal/money" },
      { label: "UMKM", slug: "umkm", href: "/kanal/umkm" },
    ],
  },
  {
    slug: "tekno",
    name: "Tekno",
    href: "/kanal/tekno",
    accentColor: "var(--color-tekno)",
    inPrimaryNav: true,
    description: "Berita teknologi, gawai, kecerdasan buatan, keamanan siber, dan ekonomi digital.",
    subChannels: [
      { label: "Gadget & Apps", slug: "tekno", href: "/kanal/tekno" },
      { label: "AI & Cloud", slug: "tekno", href: "/kanal/tekno" },
      { label: "Keamanan Siber", slug: "tekno", href: "/kanal/tekno" },
      { label: "Galeri Tekno", slug: "galeri", href: "/galeri" },
    ],
  },
  {
    slug: "bola",
    name: "Bola",
    href: "/kanal/bola",
    accentColor: "var(--color-bola)",
    inPrimaryNav: true,
    description: "Hasil pertandingan, klasemen liga Eropa, Liga 1, Timnas, dan kabar olahraga dunia.",
    subChannels: [
      { label: "Timnas Indonesia", slug: "bola", href: "/kanal/bola" },
      { label: "Liga Inggris", slug: "bola", href: "/kanal/bola" },
      { label: "Liga Champions", slug: "bola", href: "/kanal/bola" },
      { label: "Jadwal & Skor", slug: "bola", href: "/kanal/bola" },
    ],
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    href: "/kanal/hype",
    accentColor: "var(--color-event)",
    inPrimaryNav: true,
    description: "Liputan film, musik, festival seni, dan dinamika industri hiburan kreatif.",
    subChannels: [
      { label: "Musik", slug: "hype", href: "/kanal/hype" },
      { label: "Film & Serial", slug: "hype", href: "/kanal/hype" },
      { label: "Selebritas", slug: "hype", href: "/kanal/hype" },
    ],
  },
  {
    slug: "otomotif",
    name: "Otomotif",
    href: "/kanal/otomotif",
    accentColor: "var(--color-mark)",
    inPrimaryNav: true,
    description: "Ulasan mobil listrik, sepeda motor, regulasi lalu lintas, dan industri otomotif.",
    subChannels: [
      { label: "Mobil & EV", slug: "otomotif", href: "/kanal/otomotif" },
      { label: "Motor", slug: "otomotif", href: "/kanal/otomotif" },
      { label: "Modifikasi & Tips", slug: "otomotif", href: "/kanal/otomotif" },
    ],
  },
  {
    slug: "lifestyle",
    name: "Lifestyle",
    href: "/kanal/lifestyle",
    accentColor: "var(--color-video)",
    inPrimaryNav: true,
    description: "Gaya hidup modern, kesehatan, keluarga, mode, dan keseimbangan kerja.",
    subChannels: [
      { label: "Kesehatan", slug: "lifestyle", href: "/kanal/lifestyle" },
      { label: "Parenting", slug: "lifestyle", href: "/kanal/lifestyle" },
      { label: "Fashion & Grooming", slug: "lifestyle", href: "/kanal/lifestyle" },
    ],
  },
  {
    slug: "tren",
    name: "Tren",
    href: "/kanal/tren",
    accentColor: "var(--color-accent)",
    inPrimaryNav: true,
    description: "Penjelasan mendalam isu viral, cek fakta, fenomena sosial, dan panduan publik.",
    subChannels: [
      { label: "Isu Viral", slug: "tren", href: "/kanal/tren" },
      { label: "Cek Fakta", slug: "tren", href: "/kanal/tren" },
      { label: "Panduan Publik", slug: "tren", href: "/kanal/tren" },
    ],
  },
  {
    slug: "lestari",
    name: "Lestari",
    href: "/kanal/lestari",
    accentColor: "var(--color-bola)",
    inPrimaryNav: true,
    description: "Liputan transisi energi bersih, pelestarian lingkungan, ESG, dan ketahanan iklim.",
    subChannels: [
      { label: "Energi Bersih", slug: "lestari", href: "/kanal/lestari" },
      { label: "Konservasi", slug: "lestari", href: "/kanal/lestari" },
      { label: "Kota Hijau", slug: "lestari", href: "/kanal/lestari" },
    ],
  },
  {
    slug: "health",
    name: "Health",
    href: "/kanal/lifestyle",
    accentColor: "var(--color-gold-up)",
    inPrimaryNav: true,
    description: "Panduan medis terpercaya, riset kesehatan publik, nutrisi, dan kebugaran.",
    subChannels: [
      { label: "Nutrisi", slug: "lifestyle", href: "/kanal/lifestyle" },
      { label: "Kebugaran", slug: "lifestyle", href: "/kanal/lifestyle" },
    ],
  },
  {
    slug: "edukasi",
    name: "Edukasi",
    href: "/kanal/edukasi",
    accentColor: "var(--color-mark)",
    inPrimaryNav: true,
    description: "Informasi beasiswa, perguruan tinggi, kurikulum sekolah, dan riset akademik.",
    subChannels: [
      { label: "Kampus & Beasiswa", slug: "edukasi", href: "/kanal/edukasi" },
      { label: "Sekolah", slug: "edukasi", href: "/kanal/edukasi" },
    ],
  },
  {
    slug: "properti",
    name: "Properti",
    href: "/kanal/properti",
    accentColor: "var(--color-warning)",
    inPrimaryNav: true,
    description: "Arsitektur kota, tren hunian berorientasi transit, KPR, dan infrastruktur.",
    subChannels: [
      { label: "Hunian & KPR", slug: "properti", href: "/kanal/properti" },
      { label: "Infrastruktur", slug: "properti", href: "/kanal/properti" },
    ],
  },
  {
    slug: "video",
    name: "Video",
    href: "/video",
    accentColor: "var(--color-video)",
    inPrimaryNav: true,
    description: "Tayangan berita visual, dokumenter pendek, dan program dialog Nginfoyuk TV.",
    subChannels: [
      { label: "Berita Terbaru", slug: "video", href: "/video" },
      { label: "Klip Trending", slug: "video", href: "/video#klip" },
      { label: "Dialog Khusus", slug: "video", href: "/video#program" },
    ],
  },
  {
    slug: "jagat-literasi",
    name: "Jagat Literasi",
    href: "/kanal/jagat-literasi",
    accentColor: "var(--color-event)",
    badgeText: "Baru",
    inPrimaryNav: true,
    description: "Gerakan literasi membaca, ulasan buku pilihan, dan pojok pustaka daerah.",
    subChannels: [
      { label: "Resensi Buku", slug: "jagat-literasi", href: "/kanal/jagat-literasi" },
      { label: "Komunitas Baca", slug: "jagat-literasi", href: "/kanal/jagat-literasi" },
    ],
  },
  {
    slug: "nasional",
    name: "Nasional",
    href: "/kanal/nasional",
    accentColor: "var(--color-accent)",
    inOverflowMenu: true,
    description: "Dinamika kebijakan publik, parlemen, hukum, dan tata kelola pemerintahan nasional.",
    subChannels: [
      { label: "Kebijakan Publik", slug: "nasional", href: "/kanal/nasional" },
      { label: "Hukum & Kriminal", slug: "nasional", href: "/kanal/nasional" },
      { label: "Politik", slug: "nasional", href: "/kanal/nasional" },
    ],
  },
  {
    slug: "global",
    name: "Global",
    href: "/kanal/global",
    accentColor: "var(--color-accent-2)",
    inOverflowMenu: true,
    description: "Laporan geopolitik, diplomasi kawasan, dan perkembangan ekonomi internasional.",
    subChannels: [
      { label: "ASEAN", slug: "global", href: "/kanal/global" },
      { label: "Eropa & Amerika", slug: "global", href: "/kanal/global" },
      { label: "Asia Timur", slug: "global", href: "/kanal/global" },
    ],
  },
  {
    slug: "megapolitan",
    name: "Megapolitan",
    href: "/kanal/megapolitan",
    accentColor: "var(--color-accent)",
    inOverflowMenu: true,
    description: "Berita harian Jabodetabek, transportasi komuter, tata kota, dan layanan warga.",
    subChannels: [
      { label: "Transportasi Publik", slug: "megapolitan", href: "/kanal/megapolitan" },
      { label: "Cuaca & Mitigasi", slug: "megapolitan", href: "/kanal/megapolitan" },
    ],
  },
  {
    slug: "regional",
    name: "Regional",
    href: "/kanal/regional",
    accentColor: "var(--color-accent-2)",
    inOverflowMenu: true,
    description: "Berita teraktual dari Surabaya, Bandung, Medan, Makassar, Semarang, dan daerah.",
    subChannels: [
      { label: "Jawa Barat", slug: "regional", href: "/kanal/regional" },
      { label: "Jawa Timur", slug: "regional", href: "/kanal/regional" },
      { label: "Indonesia Timur", slug: "regional", href: "/kanal/regional" },
    ],
  },
  {
    slug: "travel",
    name: "Travel",
    href: "/kanal/travel",
    accentColor: "var(--color-accent-2)",
    inOverflowMenu: true,
    description: "Rekomendasi destinasi wisata alam, rute kereta panorama, kuliner lokal, dan hotel.",
    subChannels: [
      { label: "Destinasi", slug: "travel", href: "/kanal/travel" },
      { label: "Wisata Kuliner", slug: "food", href: "/kanal/food" },
    ],
  },
  {
    slug: "food",
    name: "Food",
    href: "/kanal/food",
    accentColor: "var(--color-warning)",
    inOverflowMenu: true,
    description: "Eksplorasi resep Nusantara, kedai kopi, UMKM kuliner, dan teknik dapur.",
    subChannels: [
      { label: "Resep Pilihan", slug: "food", href: "/kanal/food" },
      { label: "Rekomendasi Tempat", slug: "food", href: "/kanal/food" },
    ],
  },
  {
    slug: "homey",
    name: "Homey",
    href: "/kanal/homey",
    accentColor: "var(--color-gold-up)",
    inOverflowMenu: true,
    description: "Inspirasi desain interior tropis, tanaman hias, efisiensi listrik rumah, dan tata ruang.",
    subChannels: [
      { label: "Interior", slug: "homey", href: "/kanal/homey" },
      { label: "Perawatan Rumah", slug: "homey", href: "/kanal/homey" },
    ],
  },
  {
    slug: "sains",
    name: "Sains",
    href: "/kanal/sains",
    accentColor: "var(--color-event)",
    inOverflowMenu: true,
    description: "Riset antariksa, biologi tropis, kebumian, dan penemuan ilmiah terbaru.",
    subChannels: [
      { label: "Astronomi", slug: "sains", href: "/kanal/sains" },
      { label: "Riset Nusantara", slug: "sains", href: "/kanal/sains" },
    ],
  },
  {
    slug: "umkm",
    name: "UMKM",
    href: "/kanal/umkm",
    accentColor: "var(--color-gold-up)",
    inOverflowMenu: true,
    description: "Kisah inspiratif pelaku usaha mikro, ekspor kerajinan, dan digitalisasi pasar.",
    subChannels: [
      { label: "Kisah Sukses", slug: "umkm", href: "/kanal/umkm" },
      { label: "Ekspor & Pembiayaan", slug: "umkm", href: "/kanal/umkm" },
    ],
  },
  {
    slug: "kolom",
    name: "Kolom",
    href: "/kanal/kolom",
    accentColor: "var(--color-ink)",
    inOverflowMenu: true,
    description: "Esai dan analisis mendalam dari akademisi, praktisi kebijakan, dan budayawan.",
    subChannels: [
      { label: "Analisis Kebijakan", slug: "kolom", href: "/kanal/kolom" },
      { label: "Esai Ekonomi", slug: "kolom", href: "/kanal/kolom" },
    ],
  },
  {
    slug: "event",
    name: "Event",
    href: "/kanal/event",
    accentColor: "var(--color-event)",
    inOverflowMenu: true,
    description: "Agenda forum publik, lari maraton kota, pameran teknologi, dan festival literasi.",
    subChannels: [
      { label: "Agenda Mendatang", slug: "event", href: "/kanal/event" },
    ],
  },
  {
    slug: "hype",
    name: "Hype",
    href: "/kanal/hype",
    accentColor: "var(--color-event)",
    inOverflowMenu: true,
    description: "Budaya pop, festival musik independen, dan sinema Indonesia.",
    subChannels: [
      { label: "Festival", slug: "hype", href: "/kanal/hype" },
      { label: "Sinema", slug: "hype", href: "/kanal/hype" },
    ],
  },
  {
    slug: "cahaya",
    name: "Cahaya",
    href: "/kanal/cahaya",
    accentColor: "var(--color-gold-up)",
    inOverflowMenu: true,
    description: "Inspirasi spiritualitas, toleransi sosial, jadwal ibadah, dan kisah kemanusiaan.",
    subChannels: [
      { label: "Jadwal Ibadah", slug: "cahaya", href: "/kanal/cahaya" },
      { label: "Kisah Kemanusiaan", slug: "cahaya", href: "/kanal/cahaya" },
    ],
  },
  {
    slug: "galeri",
    name: "Foto",
    href: "/galeri",
    accentColor: "var(--color-accent)",
    inOverflowMenu: true,
    description: "Esai foto jurnalistik dan dokumentasi visual peristiwa terkini.",
    subChannels: [
      { label: "Foto Berita", slug: "galeri", href: "/galeri" },
      { label: "Foto Olahraga", slug: "galeri", href: "/galeri" },
    ],
  },
  {
    slug: "indeks",
    name: "Indeks",
    href: "/indeks",
    accentColor: "var(--color-accent)",
    inOverflowMenu: true,
    description: "Arsip lengkap seluruh berita Nginfoyuk berdasarkan tanggal dan kanal.",
    subChannels: [
      { label: "Semua Berita", slug: "indeks", href: "/indeks" },
    ],
  },
];

export const PRIMARY_NAV_CHANNELS = CHANNELS.filter((c) => c.inPrimaryNav);
export const OVERFLOW_NAV_CHANNELS = CHANNELS.filter((c) => c.inOverflowMenu);

export const CHANNEL_MAP: Record<string, ChannelDefinition> = Object.fromEntries(
  CHANNELS.map((c) => [c.slug, c])
);

export function getChannelBySlug(slug: string): ChannelDefinition {
  return (
    CHANNEL_MAP[slug.toLowerCase()] ?? {
      slug,
      name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " "),
      href: `/kanal/${slug}`,
      accentColor: "var(--color-accent)",
      description: `Liputan khusus kanal ${slug} di Nginfoyuk.`,
      subChannels: [{ label: "Semua Berita", slug, href: `/kanal/${slug}` }],
    }
  );
}

export const TOPICS: TopicSummary[] = [
  {
    slug: "transisi-transportasi-listrik",
    title: "Ekspansi Transportasi Listrik Kota",
    subtitle: "Integrasi bus listrik antarkoridor dan jaringan stasiun pengisian cepat di kota besar.",
    articleCount: 6,
  },
  {
    slug: "ekonomi-digital-nusantara",
    title: "Peta Ekonomi Digital & AI 2027",
    subtitle: "Adopsi kecerdasan buatan pada UMKM, layanan perbankan daerah, dan regulasi data.",
    articleCount: 5,
  },
  {
    slug: "persiapan-garuda-asia",
    title: "Langkah Timnas Menuju Putaran Final",
    subtitle: "Persiapan taktik, pemusatan latihan, dan regenerasi skuad Garuda di level Asia.",
    articleCount: 4,
  },
  {
    slug: "ketahanan-cuaca-ekstrem",
    title: "Mitigasi Cuaca Ekstrem & Hidrometeorologi",
    subtitle: "Strategi tata air perkotaan, peringatan dini BMKG, dan kesiapsiagaan daerah.",
    articleCount: 5,
  },
];

export const TRENDING_TAGS = [
  { label: "Bus Listrik Jabodetabek", slug: "bus-listrik-jabodetabek" },
  { label: "Timnas U-23", slug: "timnas-u-23" },
  { label: "AI Generatif Lokal", slug: "ai-generatif-lokal" },
  { label: "Harga Emas Batangan", slug: "harga-emas-batangan" },
  { label: "Beasiswa Riset 2027", slug: "beasiswa-riset-2027" },
  { label: "Kualitas Udara Pagi", slug: "kualitas-udara-pagi" },
  { label: "Liga Inggris Pekan 16", slug: "liga-inggris-pekan-16" },
  { label: "Tarif KRL Terintegrasi", slug: "tarif-krl-terintegrasi" },
  { label: "Bursa Karbon Nusantara", slug: "bursa-karbon-nusantara" },
];
