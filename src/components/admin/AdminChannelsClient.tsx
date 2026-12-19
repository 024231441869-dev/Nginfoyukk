"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminInputField, AdminNotice } from "@/components/admin/AdminUiHelpers";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { TrendingTagItem } from "@/types/cms";
import { ChannelDefinition, TopicSummary } from "@/types/news";

export function AdminChannelsClient() {
  const [tab, setTab] = useState<"channels" | "tags" | "topics">("channels");
  const [channels, setChannels] = useState<ChannelDefinition[]>([]);
  const [trendingTags, setTrendingTags] = useState<TrendingTagItem[]>([]);
  const [topics, setTopics] = useState<TopicSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingChannel, setEditingChannel] = useState<ChannelDefinition | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadData = async () => {
    try {
      const res = await fetch("/api/admin/channels", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat kanal dan tag.");
      const json = (await res.json()) as {
        channels: ChannelDefinition[];
        trendingTags: TrendingTagItem[];
        topics: TopicSummary[];
      };
      setChannels(json.channels);
      setTrendingTags(json.trendingTags);
      setTopics(json.topics);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memuat data.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/channels", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat kanal dan tag.");
        return (await res.json()) as {
          channels: ChannelDefinition[];
          trendingTags: TrendingTagItem[];
          topics: TopicSummary[];
        };
      })
      .then((json) => {
        if (active) {
          setChannels(json.channels);
          setTrendingTags(json.trendingTags);
          setTopics(json.topics);
        }
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat data.",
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

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: editingChannel }),
      });
      const json = (await res.json()) as { channel?: ChannelDefinition; error?: string };
      if (!res.ok || !json.channel) throw new Error(json.error ?? "Gagal menyimpan kanal.");
      await loadData();
      setEditingChannel(null);
      setNotice({
        type: "success",
        text: `Kanal "${json.channel.name}" berhasil disimpan dan diperbarui di navigasi.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan kanal.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteChannel = async (slug: string) => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/channels?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus kanal.");
      setChannels((prev) => prev.filter((c) => c.slug !== slug));
      setNotice({ type: "success", text: `Kanal "${slug}" dihapus dari navigasi.` });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus kanal.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTagsAndTopics = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trendingTags, topics }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan tag & topik.");
      setNotice({
        type: "success",
        text: "Daftar tag trending dan dossier topik pilihan berhasil diperbarui.",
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

  if (loading) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat kanal & topik…" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink">Kanal Navigasi, Tag Trending &amp; Topik</h1>
          <p className="mt-1 text-xs text-ink-2">
            Atur kanal utama masthead, dropdown Lainnya, baris tag Trending, dan dossier Topik Pilihan.
          </p>
        </div>

        {tab === "channels" ? (
          <button
            type="button"
            onClick={() =>
              setEditingChannel({
                slug: "",
                name: "",
                href: "/kanal/",
                accentColor: "var(--color-accent)",
                inPrimaryNav: true,
                description: "",
                subChannels: [],
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Kanal</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveTagsAndTopics}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? "Menyimpan…" : "Simpan Tag & Topik"}</span>
          </button>
        )}
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {(
          [
            { id: "channels", label: `Kanal Navigasi (${channels.length})` },
            { id: "tags", label: `Trending Tags (${trendingTags.length})` },
            { id: "topics", label: `Topik Pilihan (${topics.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-ui px-4 text-xs font-bold cursor-pointer ${
              tab === item.id
                ? "bg-field text-field-ink"
                : "border border-rule bg-paper text-ink hover:border-accent"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "channels" ? (
        <div className="space-y-4">
          {editingChannel ? (
            <form
              onSubmit={handleSaveChannel}
              className="rounded-ui border border-accent bg-paper p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-rule pb-2">
                <h2 className="text-sm font-bold text-ink">Editor Kanal Navigasi</h2>
                <button
                  type="button"
                  onClick={() => setEditingChannel(null)}
                  className="text-xs font-bold text-muted hover:text-ink cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminInputField
                  label="Nama Kanal"
                  value={editingChannel.name}
                  onChange={(v) => {
                    const autoSlug =
                      editingChannel.slug ||
                      v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    setEditingChannel({
                      ...editingChannel,
                      name: v,
                      slug: autoSlug,
                      href: editingChannel.href === "/kanal/" ? `/kanal/${autoSlug}` : editingChannel.href,
                    });
                  }}
                />
                <AdminInputField
                  label="Slug Kanal"
                  value={editingChannel.slug}
                  onChange={(v) => setEditingChannel({ ...editingChannel, slug: v })}
                  placeholder="misal: sains"
                />
                <AdminInputField
                  label="Tautan URL Kanal"
                  value={editingChannel.href}
                  onChange={(v) => setEditingChannel({ ...editingChannel, href: v })}
                  placeholder="/kanal/sains"
                />
                <AdminInputField
                  label="Warna Aksen CSS / Hex"
                  value={editingChannel.accentColor}
                  onChange={(v) => setEditingChannel({ ...editingChannel, accentColor: v })}
                />
                <AdminInputField
                  label="Badge Opsional (Misal: NEW)"
                  value={editingChannel.badgeText ?? ""}
                  onChange={(v) => setEditingChannel({ ...editingChannel, badgeText: v })}
                />
                <AdminInputField
                  label="Deskripsi Singkat Kanal"
                  value={editingChannel.description}
                  onChange={(v) => setEditingChannel({ ...editingChannel, description: v })}
                />
              </div>

              <div className="flex flex-wrap gap-6 text-xs">
                <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingChannel.inPrimaryNav)}
                    onChange={(e) =>
                      setEditingChannel({ ...editingChannel, inPrimaryNav: e.target.checked })
                    }
                    className="h-4 w-4 accent-accent"
                  />
                  <span>Tampilkan di Menu Navigasi Utama</span>
                </label>
                <label className="inline-flex items-center gap-2 font-bold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingChannel.inOverflowMenu)}
                    onChange={(e) =>
                      setEditingChannel({ ...editingChannel, inOverflowMenu: e.target.checked })
                    }
                    className="h-4 w-4 accent-accent"
                  />
                  <span>Masukkan ke Menu Lainnya</span>
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingChannel(null)}
                  className="min-h-[40px] rounded-ui border border-rule px-4 text-xs font-medium text-ink cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] rounded-ui bg-accent px-5 text-xs font-bold text-accent-ink cursor-pointer"
                >
                  {saving ? "Menyimpan…" : "Simpan Kanal"}
                </button>
              </div>
            </form>
          ) : null}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {channels.map((ch) => (
              <div
                key={ch.slug}
                className="flex flex-col justify-between rounded-ui border border-rule bg-paper p-4 gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: ch.accentColor }}
                      />
                      <h3 className="text-sm font-bold text-ink">{ch.name}</h3>
                      {ch.badgeText ? (
                        <span className="rounded-ui bg-video px-1.5 py-0.5 text-xs font-bold text-video-ink">
                          {ch.badgeText}
                        </span>
                      ) : null}
                    </div>
                    <span className="rounded-ui border border-rule bg-paper-2 px-2 py-0.5 text-xs text-muted">
                      {ch.inPrimaryNav ? "Menu Utama" : "Dropdown Lainnya"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{ch.href}</p>
                  <p className="mt-1.5 text-xs text-ink-2">{ch.description}</p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-rule pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingChannel(ch)}
                    className="min-h-[38px] rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-ink hover:border-accent cursor-pointer"
                  >
                    Sunting
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteChannel(ch.slug)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "tags" ? (
        <div className="rounded-ui border border-rule bg-paper p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Daftar Tag Trending Bar</h2>
            <button
              type="button"
              onClick={() =>
                setTrendingTags([...trendingTags, { label: "Topik Baru", slug: "topik-baru" }])
              }
              className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-accent cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Tag</span>
            </button>
          </div>
          {trendingTags.map((tag, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={tag.label}
                  onChange={(e) => {
                    const next = [...trendingTags];
                    next[idx] = { ...tag, label: e.target.value };
                    setTrendingTags(next);
                  }}
                  placeholder="Label tag"
                  className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink"
                />
              </div>
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={tag.slug}
                  onChange={(e) => {
                    const next = [...trendingTags];
                    next[idx] = { ...tag, slug: e.target.value };
                    setTrendingTags(next);
                  }}
                  placeholder="slug-url"
                  className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setTrendingTags(trendingTags.filter((_, i) => i !== idx))}
                  className="min-h-[40px] rounded-ui border border-rule px-3 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "topics" ? (
        <div className="rounded-ui border border-rule bg-paper p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Daftar Dossier Topik Pilihan</h2>
            <button
              type="button"
              onClick={() =>
                setTopics([
                  ...topics,
                  {
                    slug: `topik-${Date.now().toString().slice(-4)}`,
                    title: "Liputan Khusus Baru",
                    subtitle: "Ringkasan investigasi dan berita mendalam redaksi.",
                    articleCount: 4,
                  },
                ])
              }
              className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-accent cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Dossier</span>
            </button>
          </div>
          {topics.map((topic, idx) => (
            <div
              key={topic.slug + idx}
              className="rounded-ui border border-rule bg-paper-2 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <AdminInputField
                  label="Judul Topik"
                  value={topic.title}
                  onChange={(v) => {
                    const next = [...topics];
                    next[idx] = { ...topic, title: v };
                    setTopics(next);
                  }}
                />
                <AdminInputField
                  label="Slug"
                  value={topic.slug}
                  onChange={(v) => {
                    const next = [...topics];
                    next[idx] = { ...topic, slug: v };
                    setTopics(next);
                  }}
                />
                <AdminInputField
                  label="Jumlah Artikel"
                  type="number"
                  value={String(topic.articleCount)}
                  onChange={(v) => {
                    const next = [...topics];
                    next[idx] = { ...topic, articleCount: Number(v) || 1 };
                    setTopics(next);
                  }}
                />
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <AdminInputField
                    label="Subjudul Ringkasan"
                    value={topic.subtitle}
                    onChange={(v) => {
                      const next = [...topics];
                      next[idx] = { ...topic, subtitle: v };
                      setTopics(next);
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setTopics(topics.filter((_, i) => i !== idx))}
                  className="min-h-[40px] rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
