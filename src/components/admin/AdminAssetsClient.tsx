"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { AdminNotice } from "@/components/admin/AdminUiHelpers";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { uploadAdminAssetFile } from "@/lib/client-image";
import { BUILTIN_MEDIA_ASSETS } from "@/lib/cms-defaults";
import { AdminMediaAssetMeta } from "@/types/cms";

export function AdminAssetsClient() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<AdminMediaAssetMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [assetName, setAssetName] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/assets", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat pustaka aset media.");
        return (await res.json()) as { assets: AdminMediaAssetMeta[] };
      })
      .then((json) => {
        if (active) setAssets(json.assets);
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat aset.",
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

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await uploadAdminAssetFile(
        file,
        assetName.trim() || file.name,
        "any"
      );

      setAssets((prev) => [uploaded, ...prev]);
      setAssetName("");
      setNotice({
        type: "success",
        text: `Aset "${uploaded.name}" berhasil diunggah ke Pustaka Aset dan siap dipakai di berita, media, atau logo.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengunggah file.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/assets?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus aset.");
      setAssets((prev) => prev.filter((a) => a.id !== id));
      setNotice({ type: "success", text: `Aset "${name}" dihapus dari Pustaka Aset.` });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus aset.",
      });
    }
  };

  if (loading) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat pustaka aset media…" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-ui border border-rule bg-paper p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">Pustaka Aset Media Admin</h1>
          <p className="mt-1 text-xs text-ink-2">
            Unggah foto (maks. 2 MB) atau video dalam format apa pun (MP4, WebM, MOV, MKV, AVI, OGV, FLV, WMV, 3GP, dll) langsung dari perangkat Anda tanpa tautan URL.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
            placeholder="Label aset (opsional)…"
            className="min-h-[44px] rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink focus:border-accent focus:outline-none"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,video/*,.mp4,.m4v,.mov,.webm,.mkv,.avi,.ogv,.flv,.wmv,.3gp,.mpeg,.mpg,.ts,.mts,.m2ts"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{uploading ? "Mengunggah…" : "Unggah Aset dari Perangkat"}</span>
          </button>
        </div>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-ink">
          Aset Unggahan Admin ({assets.length})
        </h2>
        {assets.length === 0 ? (
          <div className="rounded-ui border border-dashed border-rule bg-paper p-8 text-center text-xs text-muted">
            Belum ada aset yang diunggah. Klik tombol &ldquo;Unggah Aset dari Perangkat&rdquo; di atas untuk menambahkan file gambar Anda sendiri.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="overflow-hidden rounded-ui border border-rule bg-paper flex flex-col justify-between"
              >
                <div className="relative aspect-[16/10] w-full bg-paper-2 overflow-hidden">
                  {asset.kind === "video" ? (
                    <video
                      src={asset.url}
                      poster="/images/editorial/podcast-studio.jpg"
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded-ui bg-masthead px-2 py-0.5 text-xs font-bold text-masthead-ink">
                    {asset.kind === "video" ? "VIDEO" : "GAMBAR"}
                  </span>
                </div>
                <div className="p-3 space-y-2">
                  <div>
                    <p className="truncate text-xs font-bold text-ink">{asset.name}</p>
                    <p className="num text-xs text-muted">
                      {asset.mimeType.replace("image/", "").toUpperCase()} ·{" "}
                      {Math.max(1, Math.round(asset.sizeBytes / 1024))} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id, asset.name)}
                    className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus Aset</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-ink">
          Koleksi Aset Bawaan Redaksi ({BUILTIN_MEDIA_ASSETS.length})
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {BUILTIN_MEDIA_ASSETS.map((item) => (
            <div
              key={item.path}
              className="overflow-hidden rounded-ui border border-rule bg-paper"
            >
              <div className="aspect-[16/10] w-full bg-paper-2 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.path}
                  alt={item.label}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-2">
                <p className="truncate text-xs font-bold text-ink">{item.label}</p>
                <p className="text-xs text-muted">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
