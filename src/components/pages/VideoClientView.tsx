"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Pause, Play, Video as VideoIcon } from "lucide-react";
import { ShortClipItem, VideoItem } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { KlipTrendingSlider } from "@/components/home/HomeSections";

export function VideoClientView({
  videos,
  clips,
}: {
  videos: VideoItem[];
  clips: ShortClipItem[];
}) {
  const sp = useSearchParams();
  const initialId = sp.get("watch");
  const initialIndex = Math.max(
    0,
    videos.findIndex((v) => v.id === initialId)
  );
  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);

  const current = videos[selectedIdx] ?? videos[0];

  return (
    <div>
      <div className="mb-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
          <VideoIcon className="h-6 w-6 text-video" aria-hidden="true" />
          <span>Portal Video &amp; Tayangan Nginfoyuk TV</span>
        </h1>
        <p className="mt-0.5 text-xs text-ink-2">
          Liputan lapangan, bedah taktik olahraga, uji otomotif, dan dokumenter pendek redaksi.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-ui border border-rule bg-masthead text-masthead-ink">
            <div className="hero-scrim-frame relative aspect-video w-full overflow-hidden">
              {current.videoUrl ? (
                <video
                  key={current.id}
                  src={current.videoUrl}
                  poster={current.coverImage}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full bg-masthead object-contain"
                />
              ) : (
                <>
                  <EditorialImage src={current.coverImage} alt={current.title} priority />
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4 text-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? "Jeda tayangan" : "Putar tayangan"}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-video text-video-ink transition-transform motion-reduce:transition-none active:scale-95 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="h-7 w-7" aria-hidden="true" />
                      ) : (
                        <Play className="h-7 w-7 fill-current ml-1" aria-hidden="true" />
                      )}
                    </button>
                    <span className="num mt-3 rounded-ui bg-masthead px-3 py-1 text-xs font-bold text-masthead-ink">
                      {isPlaying
                        ? `Sedang diputar (${current.duration}), simulasi player`
                        : `Putar program: ${current.programName ?? current.category} (${current.duration})`}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="p-4">
              <h2 className="text-lg sm:text-xl font-bold leading-snug text-masthead-ink">
                {current.title}
              </h2>
              <p className="mt-1.5 text-xs text-masthead-muted leading-relaxed">
                {current.summary}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="font-bold text-video">
                  {current.programName ?? current.category}
                </span>
                <span className="border-l border-masthead-rule pl-2.5 text-masthead-muted">
                  {current.publishedLabel}
                </span>
                <span className="border-l border-masthead-rule pl-2.5 text-masthead-muted">
                  {current.viewsLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-ui border border-rule bg-paper p-3.5">
          <h3 className="mb-3 border-b border-rule pb-2 text-sm font-bold text-ink">
            Daftar Putar Berikutnya
          </h3>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {videos.map((vid, idx) => {
              const active = idx === selectedIdx;
              return (
                <div
                  key={vid.id}
                  className={`relative flex w-full gap-2.5 rounded-ui border p-2 text-left transition-colors ${
                    active ? "border-video bg-paper-2" : "border-rule bg-paper hover:border-accent"
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Putar ${vid.title}`}
                    onClick={() => {
                      setSelectedIdx(idx);
                      setIsPlaying(true);
                    }}
                    className="absolute inset-0 z-10 cursor-pointer"
                  />
                  <div className="relative h-16 w-26 shrink-0 overflow-hidden rounded-ui">
                    <EditorialImage src={vid.coverImage} alt={vid.title} />
                    <span className="num absolute right-1 bottom-1 rounded-ui bg-masthead px-1 py-0.5 text-xs font-bold text-masthead-ink">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold leading-snug text-ink">
                      {vid.title}
                    </p>
                    <span className="mt-1 block text-xs font-bold text-video">
                      {vid.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div id="klip">
        <KlipTrendingSlider clips={clips} />
      </div>
    </div>
  );
}
