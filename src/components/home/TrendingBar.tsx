"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronRight, TrendingUp } from "lucide-react";
import { useCms } from "@/components/CmsContext";

export function TrendingBar() {
  const { trendingTags } = useCms();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const handleScrollRight = () => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({ left: 260, behavior: "smooth" });
  };

  return (
    <div className="w-full border-b border-rule bg-paper">
      <div className="warta-container flex h-[36px] items-center gap-2.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-ui bg-mark px-2 py-0.5 text-xs font-bold text-mark-ink whitespace-nowrap">
          <TrendingUp className="h-3 w-3" aria-hidden="true" />
          <span>Trending</span>
        </span>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex flex-1 items-center gap-3 overflow-x-auto whitespace-nowrap text-xs"
        >
          {trendingTags.map((tag, idx) => (
            <Link
              key={tag.slug}
              href={`/tag/${tag.slug}`}
              className={`font-medium text-ink transition-colors hover:text-accent shrink-0 ${
                idx > 0 ? "border-l border-rule pl-3" : ""
              }`}
            >
              {tag.label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={handleScrollRight}
          aria-label="Geser topik trending ke kanan"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-ui border border-rule text-ink-2 transition-colors hover:border-accent hover:text-accent cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
