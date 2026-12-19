"use client";

import React, { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ExternalLink,
  Eye,
  Heart,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  AdminInputField,
  AdminNotice,
  AdminTextareaField,
} from "@/components/admin/AdminUiHelpers";
import { AdminAssetPicker } from "@/components/admin/AdminAssetPicker";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { Article, ArticleBlock, ChannelDefinition, TextAlignment } from "@/types/news";

const ALIGN_OPTIONS: Array<{
  value: TextAlignment;
  label: string;
  Icon: typeof AlignLeft;
}> = [
  { value: "left", label: "Rata Kiri", Icon: AlignLeft },
  { value: "center", label: "Rata Tengah", Icon: AlignCenter },
  { value: "right", label: "Rata Kanan", Icon: AlignRight },
  { value: "justify", label: "Rata Kiri-Kanan", Icon: AlignJustify },
];

const ALIGN_CLASS_MAP: Record<TextAlignment, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

function createEmptyDraft(channels: ChannelDefinition[]): Partial<Article> {
  const defaultChannel = channels[0] ?? { slug: "nasional", name: "Nasional" };
  return {
    title: "",
    slug: "",
    excerpt: "",
    channelSlug: defaultChannel.slug,
    channelName: defaultChannel.name,
    coverImage: "/images/editorial/nasional-transit.jpg",
    coverCaption: "Ilustrasi liputan lapangan redaksi Nginfoyuk.",
    coverCredit: "Redaksi Nginfoyuk",
    readMinutes: 4,
    editorName: "Editor Nginfoyuk",
    author: {
      id: "red-01",
      name: "Tim Redaksi Nginfoyuk",
      initials: "RN",
      role: "Jurnalis Nginfoyuk",
      bio: "Reporter liputan utama desk Nusantara.",
      avatarHue: 205,
    },
    tags: [defaultChannel.name, "Nginfoyuk"],
    isHeadline: true,
    isSorotan: false,
    isPremium: false,
    isKilas: false,
    isHoaxCheck: false,
    pages: [
      [
        {
          type: "paragraph",
          text: "",
        },
      ],
    ],
  };
}

export function AdminArticlesClient() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [channels, setChannels] = useState<ChannelDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [draft, setDraft] = useState<Partial<Article> | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadArticles = async () => {
    try {
      const [artRes, chRes] = await Promise.all([
        fetch("/api/admin/articles", { cache: "no-store" }),
        fetch("/api/admin/channels", { cache: "no-store" }),
      ]);
      if (!artRes.ok || !chRes.ok) throw new Error("Gagal memuat katalog berita.");
      const artJson = (await artRes.json()) as { articles: Article[] };
      const chJson = (await chRes.json()) as { channels: ChannelDefinition[] };
      setArticles(artJson.articles);
      setChannels(chJson.channels);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memuat artikel.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/articles", { cache: "no-store" }),
      fetch("/api/admin/channels", { cache: "no-store" }),
    ])
      .then(async ([artRes, chRes]) => {
        if (!artRes.ok || !chRes.ok) throw new Error("Gagal memuat katalog berita.");
        const artJson = (await artRes.json()) as { articles: Article[] };
        const chJson = (await chRes.json()) as { channels: ChannelDefinition[] };
        if (active) {
          setArticles(artJson.articles);
          setChannels(chJson.channels);
        }
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat artikel.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openEditor = (art?: Article) => {
    if (art) {
      setDraft(structuredClone(art));
      setTagsInput(art.tags.join(", "));
    } else {
      const empty = createEmptyDraft(channels);
      setDraft(empty);
      setTagsInput((empty.tags ?? []).join(", "));
    }
    setNotice(null);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !draft.title || draft.title.trim().length < 3) {
      setNotice({ type: "error", text: "Judul berita minimal 3 karakter." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const selectedChannel = channels.find((c) => c.slug === draft.channelSlug);
      const payload: Partial<Article> = {
        ...draft,
        channelName: selectedChannel?.name ?? draft.channelName ?? "Nasional",
        tags: tags.length > 0 ? tags : ["Nginfoyuk"],
      };

      const res = await fetch("/api/admin/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { article?: Article; error?: string };
      if (!res.ok || !json.article) throw new Error(json.error ?? "Gagal menyimpan artikel.");
      await loadArticles();
      setDraft(null);
      setNotice({
        type: "success",
        text: `Artikel "${json.article.title}" berhasil diterbitkan & diperbarui di portal publik.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus artikel.");
      setArticles((prev) => prev.filter((a) => a.id !== id));
      setNotice({ type: "success", text: `Artikel "${title}" berhasil dihapus.` });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus artikel.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat editor berita & opini…" />;
  }

  const q = search.trim().toLowerCase();
  const visible = articles.filter((a) => {
    const matchChan = channelFilter === "all" || a.channelSlug === channelFilter;
    const matchQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.channelName.toLowerCase().includes(q) ||
      a.author.name.toLowerCase().includes(q);
    return matchChan && matchQuery;
  });

  const blocks = draft?.pages?.[0] ?? [];

  const updateBlock = (idx: number, nextBlock: ArticleBlock) => {
    if (!draft) return;
    const nextPages = structuredClone(draft.pages ?? [[]]);
    nextPages[0][idx] = nextBlock;
    setDraft({ ...draft, pages: nextPages });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink">Kelola Berita, Opini &amp; Cek Fakta</h1>
          <p className="mt-1 text-xs text-ink-2">
            Total {articles.length} naskah aktif. Tambah berita baru, sunting isi penuh, atau atur penempatan beranda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Berita Baru</span>
        </button>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      {draft ? (
        <form
          onSubmit={handleSaveArticle}
          className="rounded-ui border border-accent bg-paper p-5 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="text-base font-bold text-ink">
              {draft.id ? `Sunting Artikel #${draft.id}` : "Terbitkan Artikel Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              aria-label="Tutup editor artikel"
              className="flex h-9 w-9 items-center justify-center rounded-ui border border-rule text-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminInputField
              label="Judul Berita *"
              value={draft.title ?? ""}
              onChange={(v) => setDraft({ ...draft, title: v })}
              placeholder="Contoh: Koridor Transportasi Hijau Nusantara Resmi Beroperasi"
            />
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-ink">Kanal Utama</span>
              <select
                value={draft.channelSlug ?? "nasional"}
                onChange={(e) => {
                  const slug = e.target.value;
                  const ch = channels.find((c) => c.slug === slug);
                  setDraft({
                    ...draft,
                    channelSlug: slug,
                    channelName: ch?.name ?? slug,
                  });
                }}
                className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink"
              >
                {channels.map((ch) => (
                  <option key={ch.slug} value={ch.slug}>
                    {ch.name} ({ch.slug})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <AdminTextareaField
            label="Ringkasan / Teras Berita (Excerpt)"
            value={draft.excerpt ?? ""}
            onChange={(v) => setDraft({ ...draft, excerpt: v })}
            rows={2}
            placeholder="Ringkasan dua kalimat utama untuk kartu artikel di beranda…"
          />

          <AdminAssetPicker
            label="Gambar Sampul Berita (Unggah dari Perangkat atau Pilih Aset)"
            value={draft.coverImage ?? "/images/editorial/nasional-transit.jpg"}
            onChange={(v) => setDraft({ ...draft, coverImage: v })}
          />

          <AdminAssetPicker
            mediaKind="video"
            allowClear
            compact
            label="Video Pendukung Berita (Opsional — MP4, MOV, WebM, MKV, dll)"
            value={draft.videoUrl ?? ""}
            onChange={(v) => setDraft({ ...draft, videoUrl: v })}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminInputField
              label="Nama Penulis"
              value={draft.author?.name ?? ""}
              onChange={(v) =>
                setDraft({
                  ...draft,
                  author: {
                    ...(draft.author ?? createEmptyDraft(channels).author!),
                    name: v,
                  },
                })
              }
            />
            <AdminInputField
              label="Nama Editor"
              value={draft.editorName ?? ""}
              onChange={(v) => setDraft({ ...draft, editorName: v })}
            />
            <AdminInputField
              label="Keterangan Foto (Caption)"
              value={draft.coverCaption ?? ""}
              onChange={(v) => setDraft({ ...draft, coverCaption: v })}
            />
            <AdminInputField
              label="Tag Topik (pisahkan koma)"
              value={tagsInput}
              onChange={setTagsInput}
              placeholder="Nasional, Transportasi, Nusantara"
            />
          </div>

          <div className="rounded-ui border border-rule bg-paper-2 p-4 space-y-3">
            <p className="text-xs font-bold text-ink">Penempatan &amp; Label Khusus</p>
            <div className="flex flex-wrap gap-5 text-xs">
              {(
                [
                  { key: "isHeadline", label: "Headline Slider Beranda" },
                  { key: "isSorotan", label: "Blok Sorotan" },
                  { key: "isPremium", label: "Nginfoyuk+ Premium" },
                  { key: "isKilas", label: "Kilas / Advertorial" },
                  { key: "isHoaxCheck", label: "Cek Fakta" },
                ] as const
              ).map((flag) => (
                <label
                  key={flag.key}
                  className="inline-flex items-center gap-2 font-medium text-ink cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(draft[flag.key])}
                    onChange={(e) => setDraft({ ...draft, [flag.key]: e.target.checked })}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>

            {draft.isHoaxCheck ? (
              <label className="block max-w-xs space-y-1 text-xs pt-1">
                <span className="font-bold text-ink">Status Cek Fakta</span>
                <select
                  value={draft.hoaxVerdict ?? "FAKTA"}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      hoaxVerdict: e.target.value as Article["hoaxVerdict"],
                    })
                  }
                  className="min-h-[38px] w-full rounded-ui border border-rule bg-paper px-3 text-xs text-ink"
                >
                  <option value="FAKTA">FAKTA</option>
                  <option value="KLARIFIKASI">KLARIFIKASI</option>
                  <option value="DISINFORMASI">DISINFORMASI</option>
                </select>
              </label>
            ) : null}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-ink">Isi Naskah Berita (Blok Paragraf)</p>
              <button
                type="button"
                onClick={() => {
                  const nextPages = structuredClone(draft.pages ?? [[]]);
                  nextPages[0].push({ type: "paragraph", text: "" });
                  setDraft({ ...draft, pages: nextPages });
                }}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-accent cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Paragraf</span>
              </button>
            </div>

            {blocks.map((block, bIdx) => (
              <div
                key={bIdx}
                className="rounded-ui border border-rule bg-paper-2 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={block.type}
                      onChange={(e) =>
                        updateBlock(bIdx, {
                          ...block,
                          type: e.target.value as ArticleBlock["type"],
                        })
                      }
                      className="rounded-ui border border-rule bg-paper px-2.5 py-1 text-xs font-bold text-ink"
                    >
                      <option value="paragraph">Paragraf</option>
                      <option value="heading">Subjudul</option>
                      <option value="quote">Kutipan</option>
                    </select>
                    <div
                      className="inline-flex items-center rounded-ui border border-rule bg-paper p-0.5"
                      role="group"
                      aria-label="Perataan teks"
                    >
                      {ALIGN_OPTIONS.map(({ value, label, Icon }) => {
                        const active = (block.align ?? "left") === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            title={label}
                            aria-label={label}
                            aria-pressed={active}
                            onClick={() => updateBlock(bIdx, { ...block, align: value })}
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-ui transition-colors cursor-pointer ${
                              active
                                ? "bg-accent text-accent-ink"
                                : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {blocks.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const nextPages = structuredClone(draft.pages ?? [[]]);
                        nextPages[0] = nextPages[0].filter((_, i) => i !== bIdx);
                        setDraft({ ...draft, pages: nextPages });
                      }}
                      className="text-xs font-bold text-mark hover:underline cursor-pointer"
                    >
                      Hapus Blok
                    </button>
                  ) : null}
                </div>
                <textarea
                  rows={3}
                  value={block.text}
                  onChange={(e) => updateBlock(bIdx, { ...block, text: e.target.value })}
                  placeholder="Tulis isi paragraf, subjudul, atau kutipan narasumber…"
                  className={`w-full rounded-ui border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none ${
                    ALIGN_CLASS_MAP[block.align ?? "left"]
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-rule pt-4">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="min-h-[44px] rounded-ui border border-rule px-4 text-xs font-medium text-ink cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-ui bg-accent px-5 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Menyimpan…" : "Terbitkan & Simpan"}</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="flex flex-col gap-3 rounded-ui border border-rule bg-paper p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul artikel, penulis, atau kanal…"
            className="min-h-[42px] w-full rounded-ui border border-rule bg-paper-2 pl-9 pr-3 text-xs text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="min-h-[42px] rounded-ui border border-rule bg-paper-2 px-3 text-xs font-medium text-ink"
        >
          <option value="all">Semua Kanal ({articles.length})</option>
          {channels.map((ch) => (
            <option key={ch.slug} value={ch.slug}>
              {ch.name}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-ui border border-rule bg-paper overflow-hidden">
        <div className="divide-y divide-rule">
          {visible.map((art) => (
            <div
              key={art.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-ui bg-paper-2 border border-rule px-2 py-0.5 font-bold text-accent">
                    {art.channelName}
                  </span>
                  {art.isHeadline ? (
                    <span className="rounded-ui bg-field px-2 py-0.5 font-bold text-field-ink">
                      Headline
                    </span>
                  ) : null}
                  {art.isSorotan ? (
                    <span className="rounded-ui bg-paper-2 border border-rule px-2 py-0.5 font-medium text-ink">
                      Sorotan
                    </span>
                  ) : null}
                  {art.isHoaxCheck ? (
                    <span className="rounded-ui bg-mark px-2 py-0.5 font-bold text-mark-ink">
                      {art.hoaxVerdict ?? "CEK FAKTA"}
                    </span>
                  ) : null}
                  <span className="text-muted">#{art.id}</span>
                </div>
                <p className="text-sm font-bold leading-snug text-ink">{art.title}</p>
                <p className="text-xs text-muted">
                  {art.author.name} · {art.publishedLabel}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-ui border border-rule bg-paper-2 px-2 py-0.5 text-ink-2">
                    <Eye className="h-3 w-3 text-accent" aria-hidden="true" />
                    <span className="num font-bold text-ink">
                      {art.views.toLocaleString("id-ID")}
                    </span>
                    <span>views</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-ui border border-rule bg-paper-2 px-2 py-0.5 text-ink-2">
                    <Heart className="h-3 w-3 text-mark" aria-hidden="true" />
                    <span className="num font-bold text-ink">
                      {(art.likes ?? 0).toLocaleString("id-ID")}
                    </span>
                    <span>suka</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-ui border border-rule bg-paper-2 px-2 py-0.5 text-ink-2">
                    <MessageSquare className="h-3 w-3 text-accent" aria-hidden="true" />
                    <span className="num font-bold text-ink">
                      {(art.commentCount ?? 0).toLocaleString("id-ID")}
                    </span>
                    <span>komentar</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={art.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-medium text-ink hover:border-accent"
                >
                  <span>Lihat</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => openEditor(art)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-ink hover:border-accent cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Sunting</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDelete(art.id, art.title)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}

          {visible.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted">
              Tidak ada artikel yang sesuai dengan kata kunci atau filter kanal.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
