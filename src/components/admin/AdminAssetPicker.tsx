"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Film, FolderOpen, ImagePlus, Loader2, Trash2, Video, X } from "lucide-react";
import { uploadAdminAssetFile } from "@/lib/client-image";
import { BUILTIN_MEDIA_ASSETS } from "@/lib/cms-defaults";
import { AdminMediaAssetMeta } from "@/types/cms";

interface AdminAssetPickerProps {
  label: string;
  value: string;
  onChange: (assetPath: string) => void;
  mediaKind?: "image" | "video";
  allowClear?: boolean;
  compact?: boolean;
  hint?: string;
}

const VIDEO_ACCEPT =
  ".mp4,.mov,video/mp4,video/quicktime,video/*,.m4v,.webm,.mkv,.avi,.ogv,.ogg,.flv,.wmv,.3gp,.mpeg,.mpg,.ts,.mts,.m2ts";
const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

export function AdminAssetPicker({
  label,
  value,
  onChange,
  mediaKind = "image",
  allowClear = false,
  compact = false,
  hint,
}: AdminAssetPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [tab, setTab] = useState<"uploads" | "builtin">("uploads");
  const [uploadedAssets, setUploadedAssets] = useState<AdminMediaAssetMeta[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!libraryOpen) return;
    let active = true;
    fetch("/api/admin/assets", { cache: "no-store" })
      .then(async (res) => {
        if (res.ok) {
          const json = (await res.json()) as { assets: AdminMediaAssetMeta[] };
          if (active) setUploadedAssets(json.assets);
        }
      })
      .catch(() => {
        // ignore
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [libraryOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const uploaded = await uploadAdminAssetFile(file, file.name, mediaKind);
      setUploadedAssets((prev) => [uploaded, ...prev]);
      onChange(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file media.");
    } finally {
      setUploading(false);
    }
  };

  const isVideoMode = mediaKind === "video";
  const selectedBuiltin = !isVideoMode
    ? BUILTIN_MEDIA_ASSETS.find((b) => b.path === value)
    : undefined;
  const selectedUploaded = uploadedAssets.find((u) => u.url === value);
  const displayName =
    selectedUploaded?.name ??
    selectedBuiltin?.label ??
    (value
      ? isVideoMode
        ? "Video Unggahan Admin"
        : value.startsWith("/api/assets/")
          ? "Aset Unggahan Admin"
          : "Aset Media Terpilih"
      : isVideoMode
        ? "Belum ada video terpasang"
        : "Belum ada gambar");

  const q = search.trim().toLowerCase();
  const kindFilteredUploads = uploadedAssets.filter((a) => a.kind === mediaKind);
  const filteredUploads = q
    ? kindFilteredUploads.filter((a) => a.name.toLowerCase().includes(q))
    : kindFilteredUploads;
  const filteredBuiltin = q
    ? BUILTIN_MEDIA_ASSETS.filter(
        (b) =>
          b.label.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
      )
    : BUILTIN_MEDIA_ASSETS;

  return (
    <div className="space-y-1.5 text-xs">
      <span className="block font-bold text-ink">{label}</span>

      <div
        className={`flex flex-wrap items-center gap-3 rounded-ui border border-rule bg-paper-2 ${
          compact ? "p-2.5" : "p-3"
        }`}
      >
        <div
          className={`shrink-0 overflow-hidden rounded-ui border border-rule bg-paper ${
            compact ? "h-12 w-16" : "h-16 w-24"
          }`}
        >
          {value ? (
            isVideoMode ? (
              <video
                src={value}
                poster="/images/editorial/podcast-studio.jpg"
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt={displayName} className="h-full w-full object-cover" />
            )
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted">
              {isVideoMode ? (
                <Film className="h-4 w-4" aria-hidden="true" />
              ) : (
                "Kosong"
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate font-bold text-ink">{displayName}</p>
          <p className="text-xs text-muted">
            {value
              ? value.startsWith("/api/assets/")
                ? "Tersimpan di Pustaka Aset Admin"
                : "Aset Bawaan Redaksi Nginfoyuk"
              : isVideoMode
                ? "Pilih atau unggah file video (.mp4, .mov, .webm, .mkv, .avi, dll)"
                : "Pilih dari komputer atau pustaka aset"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={isVideoMode ? VIDEO_ACCEPT : IMAGE_ACCEPT}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-ui bg-accent px-3 py-1.5 text-xs font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : isVideoMode ? (
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {uploading
                ? "Mengunggah…"
                : isVideoMode
                  ? "Unggah Video"
                  : "Unggah Gambar"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("uploads");
              setLoadingList(true);
              setLibraryOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:border-accent cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{isVideoMode ? "Pilih Video" : "Pilih Aset"}</span>
          </button>

          {allowClear && value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Lepas aset terpasang"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-ui border border-rule bg-paper px-2.5 py-1.5 text-xs font-bold text-mark hover:border-mark cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lepas</span>
            </button>
          ) : null}
        </div>
      </div>

      {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-mark">
          {error}
        </p>
      ) : null}

      {libraryOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pustaka Aset Media Admin"
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4"
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-ui border border-rule bg-paper text-ink">
            <div className="flex items-center justify-between border-b border-rule px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-ink">
                  {isVideoMode ? "Pustaka Video Admin Nginfoyuk" : "Pustaka Aset Media Nginfoyuk"}
                </h3>
                <p className="text-xs text-muted">
                  {isVideoMode
                    ? "Pilih video unggahan admin dalam format apa pun tanpa tautan URL."
                    : "Pilih aset unggahan admin sendiri atau koleksi gambar redaksi tanpa tautan URL."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                aria-label="Tutup pustaka aset"
                className="flex h-9 w-9 items-center justify-center rounded-ui border border-rule text-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-2 px-5 py-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab("uploads")}
                  className={`min-h-[36px] rounded-ui px-3 text-xs font-bold cursor-pointer ${
                    tab === "uploads"
                      ? "bg-field text-field-ink"
                      : "border border-rule bg-paper text-ink"
                  }`}
                >
                  {isVideoMode
                    ? `Video Admin (${kindFilteredUploads.length})`
                    : `Unggahan Admin (${kindFilteredUploads.length})`}
                </button>
                {!isVideoMode ? (
                  <button
                    type="button"
                    onClick={() => setTab("builtin")}
                    className={`min-h-[36px] rounded-ui px-3 text-xs font-bold cursor-pointer ${
                      tab === "builtin"
                        ? "bg-field text-field-ink"
                        : "border border-rule bg-paper text-ink"
                    }`}
                  >
                    Koleksi Redaksi ({BUILTIN_MEDIA_ASSETS.length})
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama aset…"
                  className="min-h-[36px] rounded-ui border border-rule bg-paper px-3 text-xs text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-ui bg-accent px-3 text-xs font-bold text-accent-ink cursor-pointer"
                >
                  {isVideoMode ? (
                    <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isVideoMode ? "Unggah Video" : "Unggah Baru"}</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {tab === "uploads" || isVideoMode ? (
                loadingList ? (
                  <p className="py-8 text-center text-xs text-muted">Memuat unggahan admin…</p>
                ) : filteredUploads.length === 0 ? (
                  <div className="rounded-ui border border-dashed border-rule p-8 text-center space-y-3">
                    <p className="text-xs text-ink-2">
                      {isVideoMode
                        ? "Belum ada file video yang diunggah dari perangkat admin."
                        : "Belum ada aset gambar yang diunggah dari perangkat admin."}
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui bg-accent px-4 text-xs font-bold text-accent-ink cursor-pointer"
                    >
                      {isVideoMode ? (
                        <Video className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{isVideoMode ? "Unggah Video Pertama" : "Unggah Gambar Pertama"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {filteredUploads.map((asset) => {
                      const active = value === asset.url;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => {
                            onChange(asset.url);
                            setLibraryOpen(false);
                          }}
                          className={`group overflow-hidden rounded-ui border text-left transition-colors cursor-pointer ${
                            active
                              ? "border-accent ring-2 ring-accent/30"
                              : "border-rule hover:border-accent"
                          }`}
                        >
                          <div className="relative aspect-[16/10] w-full bg-paper-2">
                            {asset.kind === "video" ? (
                              <video
                                src={asset.url}
                                poster="/images/editorial/podcast-studio.jpg"
                                muted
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
                            {active ? (
                              <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-ink">
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                            ) : null}
                          </div>
                          <div className="p-2">
                            <p className="truncate text-xs font-bold text-ink">{asset.name}</p>
                            <p className="num text-xs text-muted">
                              {asset.mimeType} · {Math.max(1, Math.round(asset.sizeBytes / 1024))} KB
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {filteredBuiltin.map((preset) => {
                    const active = value === preset.path;
                    return (
                      <button
                        key={preset.path}
                        type="button"
                        onClick={() => {
                          onChange(preset.path);
                          setLibraryOpen(false);
                        }}
                        className={`group overflow-hidden rounded-ui border text-left transition-colors cursor-pointer ${
                          active
                            ? "border-accent ring-2 ring-accent/30"
                            : "border-rule hover:border-accent"
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full bg-paper-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={preset.path}
                            alt={preset.label}
                            className="h-full w-full object-cover"
                          />
                          {active ? (
                            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-ink">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                          ) : null}
                        </div>
                        <div className="p-2">
                          <p className="truncate text-xs font-bold text-ink">{preset.label}</p>
                          <p className="text-xs text-muted">{preset.category}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
