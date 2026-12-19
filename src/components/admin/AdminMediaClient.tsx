"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Save, Trash2, Video } from "lucide-react";
import { AdminInputField, AdminNotice } from "@/components/admin/AdminUiHelpers";
import { AdminAssetPicker } from "@/components/admin/AdminAssetPicker";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { readVideoDurationLabel, uploadAdminAssetFile } from "@/lib/client-image";
import {
  EventItem,
  GalleryAlbum,
  KomikItem,
  PodcastEpisode,
  ShortClipItem,
  StoreProduct,
  VideoItem,
} from "@/types/news";

interface MediaPayload {
  shortClips: ShortClipItem[];
  videos: VideoItem[];
  podcasts: PodcastEpisode[];
  komik: KomikItem[];
  galleries: GalleryAlbum[];
  events: EventItem[];
  products: StoreProduct[];
}

type MediaTab = "videos" | "shortClips" | "podcasts" | "komik" | "galleries" | "events" | "products";

export function AdminMediaClient() {
  const quickVideoInputRef = useRef<HTMLInputElement>(null);
  const quickClipInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<MediaTab>("videos");
  const [data, setData] = useState<MediaPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [pendingVideoCover, setPendingVideoCover] = useState("");
  const [pendingClipCover, setPendingClipCover] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const handleQuickVideoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "videos" | "shortClips"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !data) return;

    setUploadingVideo(true);
    setNotice(null);
    try {
      const [detectedDuration, uploadedAsset] = await Promise.all([
        readVideoDurationLabel(file),
        uploadAdminAssetFile(file, file.name, "video"),
      ]);
      const cleanTitle = uploadedAsset.name || "Video Baru Nginfoyuk";
      const durationLabel =
        detectedDuration ?? (target === "videos" ? "02:30" : "00:45");
      const chosenCover =
        target === "videos"
          ? pendingVideoCover.trim() || "/images/editorial/nasional-transit.jpg"
          : pendingClipCover.trim() || "/images/editorial/clip-vertical-1.jpg";
      const nextPayload: MediaPayload =
        target === "videos"
          ? {
              ...data,
              videos: [
                {
                  id: `vid-${Date.now()}`,
                  title: cleanTitle,
                  category: "Nasional",
                  duration: durationLabel,
                  publishedLabel: "Baru saja",
                  viewsLabel: "Baru tayang",
                  coverImage: chosenCover,
                  videoUrl: uploadedAsset.url,
                  summary: `Tayangan video ${cleanTitle} yang diunggah dari konsol admin.`,
                  programName: "Nginfoyuk TV",
                },
                ...data.videos,
              ],
            }
          : {
              ...data,
              shortClips: [
                {
                  id: `clip-${Date.now()}`,
                  title: cleanTitle,
                  channelName: "Nginfoyuk",
                  duration: durationLabel,
                  viewsLabel: "Baru tayang",
                  coverImage: chosenCover,
                  videoUrl: uploadedAsset.url,
                  description: `Klip video ${cleanTitle} unggahan admin Nginfoyuk.`,
                  relatedArticleUrl: "/video",
                },
                ...data.shortClips,
              ],
            };

      const saveRes = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextPayload),
      });
      if (!saveRes.ok) {
        throw new Error("Video terunggah, tetapi gagal menyimpan ke daftar tayang.");
      }
      const saved = (await saveRes.json()) as MediaPayload;
      setData(saved);
      setNotice({
        type: "success",
        text: `Video "${cleanTitle}" berhasil diunggah dan langsung ditambahkan ke ${
          target === "videos" ? "Video TV" : "Klip Pendek"
        }.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengunggah video.",
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/media", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat katalog media, event, dan store.");
        return (await res.json()) as MediaPayload;
      })
      .then((json) => setData(json))
      .catch((err: Error) => setNotice({ type: "error", text: err.message }));
  }, []);

  const handleSaveAll = async () => {
    if (!data) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal menyimpan perubahan media dan store.");
      const updated = (await res.json()) as MediaPayload;
      setData(updated);
      setNotice({
        type: "success",
        text: "Seluruh katalog video, klip, podcast, komik, galeri, event, dan produk Store berhasil disimpan.",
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

  if (!data) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat media, event & store…" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink">Media, Komunitas, Event &amp; Store</h1>
          <p className="mt-1 text-xs text-ink-2">
            Kelola Video TV, Klip pendek, Podcast, Komik strip, Galeri Foto, Event, dan Katalog Store Nginfoyuk.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAll}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Menyimpan…" : "Simpan Semua Perubahan"}</span>
        </button>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {(
          [
            { id: "videos", label: `Video TV (${data.videos.length})` },
            { id: "shortClips", label: `Klip Pendek (${data.shortClips.length})` },
            { id: "podcasts", label: `Podcast (${data.podcasts.length})` },
            { id: "komik", label: `Komik (${data.komik.length})` },
            { id: "galleries", label: `Galeri Foto (${data.galleries.length})` },
            { id: "events", label: `Event (${data.events.length})` },
            { id: "products", label: `Store (${data.products.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] rounded-ui px-3.5 text-xs font-bold cursor-pointer ${
              tab === t.id
                ? "bg-field text-field-ink"
                : "border border-rule bg-paper text-ink hover:border-accent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "videos" ? (
        <div className="space-y-4">
          <div className="space-y-3 rounded-ui border border-dashed border-accent bg-paper p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-bold text-ink">
                  Unggah Video Baru (Format MP4, MOV, WebM, MKV, dll)
                </p>
                <p className="text-xs text-ink-2">
                  Durasi diisi otomatis sesuai video. Pilih sampul di bawah sebelum mengunggah (opsional).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={quickVideoInputRef}
                  type="file"
                  accept=".mp4,.mov,video/mp4,video/quicktime,video/*,.m4v,.webm,.mkv,.avi,.ogv,.flv,.wmv,.3gp"
                  onChange={(e) => handleQuickVideoUpload(e, "videos")}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingVideo}
                  onClick={() => quickVideoInputRef.current?.click()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {uploadingVideo ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Video className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{uploadingVideo ? "Mengunggah Video…" : "Unggah Video MP4 / MOV"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      videos: [
                        {
                          id: `vid-${Date.now()}`,
                          title: "Liputan Video Baru Nginfoyuk TV",
                          category: "Nasional",
                          duration: "04:15",
                          publishedLabel: "Baru saja",
                          viewsLabel: "1,2 rb ditonton",
                          coverImage: "/images/editorial/nasional-transit.jpg",
                          summary: "Laporan lapangan eksklusif tim Nginfoyuk TV.",
                          programName: "Nginfoyuk Malam",
                        },
                        ...data.videos,
                      ],
                    })
                  }
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-ink hover:border-accent cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Item Manual</span>
                </button>
              </div>
            </div>
            <AdminAssetPicker
              compact
              allowClear
              label="Sampul Video (Opsional)"
              value={pendingVideoCover}
              onChange={setPendingVideoCover}
            />
          </div>
          {data.videos.map((v, idx) => (
            <div key={v.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <AdminInputField
                  label="Judul Video"
                  value={v.title}
                  onChange={(val) => {
                    const next = [...data.videos];
                    next[idx] = { ...v, title: val };
                    setData({ ...data, videos: next });
                  }}
                />
                <AdminInputField
                  label="Kategori / Program"
                  value={v.category}
                  onChange={(val) => {
                    const next = [...data.videos];
                    next[idx] = { ...v, category: val };
                    setData({ ...data, videos: next });
                  }}
                />
                <AdminInputField
                  label="Durasi"
                  value={v.duration}
                  onChange={(val) => {
                    const next = [...data.videos];
                    next[idx] = { ...v, duration: val };
                    setData({ ...data, videos: next });
                  }}
                />
                <AdminInputField
                  label="Ringkasan"
                  value={v.summary}
                  onChange={(val) => {
                    const next = [...data.videos];
                    next[idx] = { ...v, summary: val };
                    setData({ ...data, videos: next });
                  }}
                />
                <div className="md:col-span-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <AdminAssetPicker
                    compact
                    label="Sampul Video"
                    value={v.coverImage}
                    onChange={(val) => {
                      const next = [...data.videos];
                      next[idx] = { ...v, coverImage: val };
                      setData({ ...data, videos: next });
                    }}
                  />
                  <AdminAssetPicker
                    compact
                    mediaKind="video"
                    allowClear
                    label="File Video (Semua Format)"
                    value={v.videoUrl ?? ""}
                    onChange={(val) => {
                      const next = [...data.videos];
                      next[idx] = { ...v, videoUrl: val || undefined };
                      setData({ ...data, videos: next });
                    }}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() =>
                      setData({ ...data, videos: data.videos.filter((_, i) => i !== idx) })
                    }
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1 rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus Video</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "shortClips" ? (
        <div className="space-y-4">
          <div className="space-y-3 rounded-ui border border-dashed border-accent bg-paper p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-bold text-ink">
                  Unggah Klip Video Baru (MP4, MOV, WebM, dll)
                </p>
                <p className="text-xs text-ink-2">
                  Durasi diisi otomatis sesuai video. Pilih sampul klip di bawah sebelum mengunggah (opsional).
                </p>
              </div>
              <div className="shrink-0">
                <input
                  ref={quickClipInputRef}
                  type="file"
                  accept=".mp4,.mov,video/mp4,video/quicktime,video/*,.m4v,.webm,.mkv,.avi,.ogv,.flv,.wmv,.3gp"
                  onChange={(e) => handleQuickVideoUpload(e, "shortClips")}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingVideo}
                  onClick={() => quickClipInputRef.current?.click()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {uploadingVideo ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Video className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{uploadingVideo ? "Mengunggah Klip…" : "Unggah Klip MP4 / MOV"}</span>
                </button>
              </div>
            </div>
            <AdminAssetPicker
              compact
              allowClear
              label="Sampul Klip (Opsional)"
              value={pendingClipCover}
              onChange={setPendingClipCover}
            />
          </div>
          {data.shortClips.map((clip, idx) => (
            <div key={clip.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
                <AdminInputField
                  label="Judul Klip"
                  value={clip.title}
                  onChange={(val) => {
                    const next = [...data.shortClips];
                    next[idx] = { ...clip, title: val };
                    setData({ ...data, shortClips: next });
                  }}
                />
                <AdminInputField
                  label="Kanal"
                  value={clip.channelName}
                  onChange={(val) => {
                    const next = [...data.shortClips];
                    next[idx] = { ...clip, channelName: val };
                    setData({ ...data, shortClips: next });
                  }}
                />
                <AdminInputField
                  label="Durasi & Penayangan"
                  value={`${clip.duration}`}
                  onChange={(val) => {
                    const next = [...data.shortClips];
                    next[idx] = { ...clip, duration: val };
                    setData({ ...data, shortClips: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, shortClips: data.shortClips.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus Klip
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <AdminAssetPicker
                  compact
                  label="Sampul Klip"
                  value={clip.coverImage}
                  onChange={(val) => {
                    const next = [...data.shortClips];
                    next[idx] = { ...clip, coverImage: val };
                    setData({ ...data, shortClips: next });
                  }}
                />
                <AdminAssetPicker
                  compact
                  mediaKind="video"
                  allowClear
                  label="File Video Klip (Semua Format)"
                  value={clip.videoUrl ?? ""}
                  onChange={(val) => {
                    const next = [...data.shortClips];
                    next[idx] = { ...clip, videoUrl: val || undefined };
                    setData({ ...data, shortClips: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "podcasts" ? (
        <div className="space-y-4">
          {data.podcasts.map((pod, idx) => (
            <div key={pod.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
                <AdminInputField
                  label="Judul Episode"
                  value={pod.title}
                  onChange={(val) => {
                    const next = [...data.podcasts];
                    next[idx] = { ...pod, title: val };
                    setData({ ...data, podcasts: next });
                  }}
                />
                <AdminInputField
                  label="Nama Program"
                  value={pod.showName}
                  onChange={(val) => {
                    const next = [...data.podcasts];
                    next[idx] = { ...pod, showName: val };
                    setData({ ...data, podcasts: next });
                  }}
                />
                <AdminInputField
                  label="Durasi"
                  value={pod.duration}
                  onChange={(val) => {
                    const next = [...data.podcasts];
                    next[idx] = { ...pod, duration: val };
                    setData({ ...data, podcasts: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, podcasts: data.podcasts.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus Episode
                </button>
              </div>
              <AdminAssetPicker
                compact
                label="Sampul Podcast"
                value={pod.coverImage}
                onChange={(val) => {
                  const next = [...data.podcasts];
                  next[idx] = { ...pod, coverImage: val };
                  setData({ ...data, podcasts: next });
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {tab === "komik" ? (
        <div className="space-y-4">
          {data.komik.map((km, idx) => (
            <div key={km.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
                <AdminInputField
                  label="Judul Komik"
                  value={km.title}
                  onChange={(val) => {
                    const next = [...data.komik];
                    next[idx] = { ...km, title: val };
                    setData({ ...data, komik: next });
                  }}
                />
                <AdminInputField
                  label="Genre"
                  value={km.genre}
                  onChange={(val) => {
                    const next = [...data.komik];
                    next[idx] = { ...km, genre: val };
                    setData({ ...data, komik: next });
                  }}
                />
                <AdminInputField
                  label="Episode"
                  value={km.episodeLabel}
                  onChange={(val) => {
                    const next = [...data.komik];
                    next[idx] = { ...km, episodeLabel: val };
                    setData({ ...data, komik: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, komik: data.komik.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus
                </button>
              </div>
              <AdminAssetPicker
                compact
                label="Gambar Komik"
                value={km.coverImage}
                onChange={(val) => {
                  const next = [...data.komik];
                  next[idx] = { ...km, coverImage: val };
                  setData({ ...data, komik: next });
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {tab === "galleries" ? (
        <div className="space-y-4">
          {data.galleries.map((gal, idx) => (
            <div key={gal.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
                <AdminInputField
                  label="Judul Album Foto"
                  value={gal.title}
                  onChange={(val) => {
                    const next = [...data.galleries];
                    next[idx] = { ...gal, title: val };
                    setData({ ...data, galleries: next });
                  }}
                />
                <AdminInputField
                  label="Kanal"
                  value={gal.channelName}
                  onChange={(val) => {
                    const next = [...data.galleries];
                    next[idx] = { ...gal, channelName: val };
                    setData({ ...data, galleries: next });
                  }}
                />
                <AdminInputField
                  label="Fotografer"
                  value={gal.photographer}
                  onChange={(val) => {
                    const next = [...data.galleries];
                    next[idx] = { ...gal, photographer: val };
                    setData({ ...data, galleries: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, galleries: data.galleries.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus Album
                </button>
              </div>
              <AdminAssetPicker
                compact
                label="Sampul Album Foto"
                value={gal.coverImage}
                onChange={(val) => {
                  const next = [...data.galleries];
                  next[idx] = { ...gal, coverImage: val };
                  setData({ ...data, galleries: next });
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {tab === "events" ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                events: [
                  {
                    id: `ev-${Date.now()}`,
                    title: "Forum Pembaca Nginfoyuk 2027",
                    dateLabel: "18 Januari 2027",
                    location: "Jakarta Pusat",
                    category: "Seminar",
                    coverImage: "/images/editorial/event-crowd.jpg",
                    ctaLabel: "Daftar sekarang",
                    description: "Diskusi publik bersama redaksi dan narasumber kebijakan.",
                  },
                  ...data.events,
                ],
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Event</span>
          </button>

          {data.events.map((ev, idx) => (
            <div key={ev.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
                <AdminInputField
                  label="Nama Event"
                  value={ev.title}
                  onChange={(val) => {
                    const next = [...data.events];
                    next[idx] = { ...ev, title: val };
                    setData({ ...data, events: next });
                  }}
                />
                <AdminInputField
                  label="Tanggal"
                  value={ev.dateLabel}
                  onChange={(val) => {
                    const next = [...data.events];
                    next[idx] = { ...ev, dateLabel: val };
                    setData({ ...data, events: next });
                  }}
                />
                <AdminInputField
                  label="Lokasi"
                  value={ev.location}
                  onChange={(val) => {
                    const next = [...data.events];
                    next[idx] = { ...ev, location: val };
                    setData({ ...data, events: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, events: data.events.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus Event
                </button>
              </div>
              <AdminAssetPicker
                compact
                label="Poster Event"
                value={ev.coverImage}
                onChange={(val) => {
                  const next = [...data.events];
                  next[idx] = { ...ev, coverImage: val };
                  setData({ ...data, events: next });
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {tab === "products" ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                products: [
                  {
                    id: `prd-${Date.now()}`,
                    name: "Buku Edisi Khusus Nginfoyuk 2026",
                    merchant: "Nginfoyuk Store",
                    priceLabel: "Rp 149.000",
                    originalPriceLabel: "Rp 199.000",
                    discountBadge: "25%",
                    coverImage: "/images/editorial/edukasi-library.jpg",
                    category: "Buku & Arsip",
                    rating: "4.9",
                  },
                  ...data.products,
                ],
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Produk Store</span>
          </button>

          {data.products.map((prd, idx) => (
            <div key={prd.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-5 items-end">
                <AdminInputField
                  label="Nama Produk"
                  value={prd.name}
                  onChange={(val) => {
                    const next = [...data.products];
                    next[idx] = { ...prd, name: val };
                    setData({ ...data, products: next });
                  }}
                />
                <AdminInputField
                  label="Merchant"
                  value={prd.merchant}
                  onChange={(val) => {
                    const next = [...data.products];
                    next[idx] = { ...prd, merchant: val };
                    setData({ ...data, products: next });
                  }}
                />
                <AdminInputField
                  label="Harga Jual"
                  value={prd.priceLabel}
                  onChange={(val) => {
                    const next = [...data.products];
                    next[idx] = { ...prd, priceLabel: val };
                    setData({ ...data, products: next });
                  }}
                />
                <AdminInputField
                  label="Badge Diskon"
                  value={prd.discountBadge ?? ""}
                  onChange={(val) => {
                    const next = [...data.products];
                    next[idx] = { ...prd, discountBadge: val || undefined };
                    setData({ ...data, products: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({ ...data, products: data.products.filter((_, i) => i !== idx) })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus Produk
                </button>
              </div>
              <AdminAssetPicker
                compact
                label="Foto Produk Store"
                value={prd.coverImage}
                onChange={(val) => {
                  const next = [...data.products];
                  next[idx] = { ...prd, coverImage: val };
                  setData({ ...data, products: next });
                }}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
