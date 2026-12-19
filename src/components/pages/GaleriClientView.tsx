"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { GalleryAlbum } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { truncateText } from "@/lib/format";

export function GaleriGridClient({ albums }: { albums: GalleryAlbum[] }) {
  const [channelFilter, setChannelFilter] = useState("Semua");
  const channels = ["Semua", ...Array.from(new Set(albums.map((a) => a.channelName)))];

  const visible =
    channelFilter === "Semua"
      ? albums
      : albums.filter((a) => a.channelName === channelFilter);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
            <Camera className="h-6 w-6 text-accent" aria-hidden="true" />
            <span>Galeri Foto Jurnalistik</span>
          </h1>
          <p className="mt-0.5 text-xs text-ink-2">
            Esai visual dan dokumentasi peristiwa terkini dari fotografer redaksi Nginfoyuk.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {channels.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannelFilter(ch)}
              className={`min-h-[44px] rounded-ui border px-3.5 py-2 font-bold whitespace-nowrap cursor-pointer ${
                channelFilter === ch
                  ? "bg-accent text-accent-ink border-accent"
                  : "bg-paper border-rule text-ink hover:border-accent"
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((album) => (
          <Link
            key={album.id}
            href={`/galeri/${album.id}`}
            className="group overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-accent"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <EditorialImage
                src={album.coverImage}
                alt={album.title}
                className="h-full w-full object-cover"
              />
              <span className="num absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-ui bg-masthead px-2 py-0.5 text-xs font-bold text-masthead-ink">
                <Camera className="h-3 w-3" aria-hidden="true" />
                <span>{album.photos.length} Foto</span>
              </span>
            </div>
            <div className="p-3.5">
              <h2 className="block text-sm font-bold leading-snug text-ink group-hover:text-accent">
                {truncateText(album.title, 68)}
              </h2>
              <p className="mt-1.5 text-xs text-ink-2">
                <span className="font-bold text-accent">{album.channelName}</span>, Foto: {album.photographer}, {album.publishedLabel}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function GaleriAlbumLightboxClient({ album }: { album: GalleryAlbum }) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % album.photos.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + album.photos.length) % album.photos.length
        );
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, album.photos.length]);

  return (
    <div>
      <nav className="mb-3 flex items-center gap-1.5 text-xs text-ink-2">
        <Link href="/" className="hover:text-accent">Beranda</Link>
        <span>/</span>
        <Link href="/galeri" className="hover:text-accent">Galeri Foto</Link>
        <span>/</span>
        <span className="font-bold text-accent">{album.channelName}</span>
      </nav>

      <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-ink">{album.title}</h1>
      <p className="mt-2 text-xs text-ink-2">
        Fotografer: <strong>{album.photographer}</strong>, {album.publishedLabel}
      </p>
      <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-ink">
        {album.description}
      </p>

      <div className="mt-6 space-y-6">
        {album.photos.map((photo, idx) => (
          <figure
            key={photo.id}
            className="overflow-hidden rounded-ui border border-rule bg-paper-2"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-masthead">
              <EditorialImage src={photo.src} alt={photo.caption} />
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="num absolute right-3 bottom-3 inline-flex min-h-[44px] items-center gap-1 rounded-ui bg-masthead px-3 py-2 text-xs font-bold text-masthead-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Perbesar Foto {idx + 1}/{album.photos.length}</span>
              </button>
            </div>
            <figcaption className="px-4 py-3 text-xs text-ink-2">
              <strong>Foto {idx + 1}:</strong> {photo.caption} ({photo.credit})
            </figcaption>
          </figure>
        ))}
      </div>

      {lightboxIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox ${album.title}`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-scrim-strong p-4 text-masthead-ink"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup lightbox galeri"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex w-full max-w-4xl items-center">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + album.photos.length) % album.photos.length)
              }
              aria-label="Foto sebelumnya"
              className="mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <div className="aspect-[16/9] w-full overflow-hidden rounded-ui bg-masthead">
              <EditorialImage
                src={album.photos[lightboxIdx].src}
                alt={album.photos[lightboxIdx].caption}
              />
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % album.photos.length)}
              aria-label="Foto berikutnya"
              className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <p className="num mt-4 max-w-2xl text-center text-xs text-masthead-ink">
            ({lightboxIdx + 1}/{album.photos.length}) {album.photos[lightboxIdx].caption}, {album.photos[lightboxIdx].credit}
          </p>
        </div>
      ) : null}
    </div>
  );
}
