import { Article, ArticleComment } from "@/types/news";

const READER_NAMES = [
  "Raka Pratama",
  "Dina Kartika",
  "Bagus Santoso",
  "Sari Wulandari",
  "Fajar Nugroho",
  "Nadia Putri",
  "Hendra Wijaya",
  "Aulia Rahman",
  "Bima Putra",
  "Intan Permata",
  "Dimas Saputra",
  "Putri Maharani",
];

const STICKERS = ["Tepat Sasaran", "Mendalam", "Inspiratif"];
const TIME_LABELS = ["1 jam lalu", "2 jam lalu", "3 jam lalu", "5 jam lalu"];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateOrganicMetrics(seedKey: string): {
  views: number;
  likes: number;
  commentCount: number;
} {
  const h = hashString(seedKey);
  const views = 11 + (h % 9); // 11 - 19
  const rawLikes = 9 + ((h >>> 4) % 6); // 9 - 14
  const likes = Math.min(views - 1, rawLikes);
  const commentCount = 1 + ((h >>> 9) % 3); // 1 - 3
  return { views, likes, commentCount };
}

function summarizeTopic(title: string): string {
  const cleaned = title.replace(/[“”"']/g, "").trim();
  if (cleaned.length <= 58) return cleaned;
  const cut = cleaned.slice(0, 58);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 24 ? cut.slice(0, lastSpace) : cut}…`;
}

function makeAuthorMeta(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  const hue = hashString(name) % 360;
  return { initials, hue };
}

export function buildOrganicCommentsForArticle(
  article: Pick<Article, "id" | "title" | "channelName">,
  desiredCount?: number
): ArticleComment[] {
  const h = hashString(`${article.id}:${article.title}`);
  const count = Math.max(1, Math.min(3, desiredCount ?? 1 + ((h >>> 9) % 3)));
  const topic = summarizeTopic(article.title);
  const lower = article.title.toLowerCase();

  let templates: string[];
  if (
    lower.includes("wisuda") ||
    lower.includes("lulusan") ||
    lower.includes("edukasi") ||
    lower.includes("medsos") ||
    lower.includes("bermediasosial")
  ) {
    templates = [
      `Pembahasan soal "${topic}" ini sangat positif dan mengedukasi. Semoga makin banyak pembaca yang terinspirasi.`,
      `Setuju sekali dengan pesan di berita "${topic}". Penting untuk terus dibagikan agar memberi dampak baik bagi generasi muda.`,
      `Liputan yang bagus dari kanal ${article.channelName}. Penyampaiannya jelas dan mendukung semangat literasi.`,
    ];
  } else if (
    lower.includes("acara") ||
    lower.includes("axpo") ||
    lower.includes("malam puncak") ||
    lower.includes("seni") ||
    lower.includes("pelukis") ||
    lower.includes("kreativitas")
  ) {
    templates = [
      `Keren sekali liputan mengenai "${topic}". Kegiatan kreatif seperti ini patut terus didukung dan diapresiasi.`,
      `Senang membaca ulasan "${topic}" di Nginfoyuk. Semangat kolaborasi dan kreativitasnya terasa sekali.`,
      `Sangat mendukung adanya ruang positif seperti pada "${topic}". Ditunggu liputan lanjutan di kanal ${article.channelName}.`,
    ];
  } else if (
    lower.includes("krl") ||
    lower.includes("stasiun") ||
    lower.includes("kereta") ||
    lower.includes("ditabrak")
  ) {
    templates = [
      `Terima kasih atas laporan cepat mengenai "${topic}". Informasi seperti ini sangat membantu pengguna transportasi umum.`,
      `Semoga penanganan di lapangan untuk kejadian "${topic}" berjalan lancar dan keselamatan penumpang tetap menjadi prioritas.`,
      `Liputan yang informatif dan jelas dari kanal ${article.channelName}. Sangat membantu untuk memantau perkembangan terbaru.`,
    ];
  } else {
    templates = [
      `Informasi yang sangat bermanfaat mengenai "${topic}". Penjelasannya ringkas dan mudah dipahami pembaca.`,
      `Setuju dengan poin pembahasan pada "${topic}". Semoga liputan seperti ini terus konsisten dihadirkan Nginfoyuk.`,
      `Terima kasih sudah mengulas "${topic}" di kanal ${article.channelName}, pembahasannya relevan dan mendukung diskusi sehat.`,
    ];
  }

  const results: ArticleComment[] = [];
  for (let i = 0; i < count; i += 1) {
    const name = READER_NAMES[(h + i * 5) % READER_NAMES.length];
    const { initials, hue } = makeAuthorMeta(name);
    results.push({
      id: `cmt-org-${article.id}-${i + 1}`,
      articleId: article.id,
      authorName: name,
      authorInitials: initials,
      avatarHue: hue,
      createdAtLabel: TIME_LABELS[(h + i) % TIME_LABELS.length],
      body: templates[i % templates.length],
      sticker: i === 0 ? STICKERS[h % STICKERS.length] : undefined,
      likes: 1 + ((h + i * 3) % 4),
      dislikes: 0,
      replies: [],
    });
  }
  return results;
}
