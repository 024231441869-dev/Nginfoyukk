"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCms } from "@/components/CmsContext";
import { useTheme } from "@/components/ThemeProvider";

export function BillboardAd({ showPromoStrip = false }: { showPromoStrip?: boolean }) {
  const { setPlusModalOpen } = useTheme();
  const { adConfig } = useCms();

  if (!adConfig.billboardEnabled && !(showPromoStrip && adConfig.promoStripEnabled)) {
    return null;
  }

  return (
    <div className="w-full py-2 bg-paper">
      <div className="warta-container flex flex-col items-center gap-2">
        {adConfig.billboardEnabled ? (
          <div className="field-banner-bg relative flex w-full max-w-[970px] flex-col items-start justify-between gap-2.5 overflow-hidden rounded-ui border border-rule px-4 py-3 sm:min-h-[76px] sm:flex-row sm:items-center sm:px-5 sm:py-2.5">
            <div className="max-w-2xl text-field-ink">
              <h2 className="text-base font-bold leading-snug sm:text-lg text-field-ink">
                {adConfig.billboardTitle}
              </h2>
              <p className="mt-0.5 text-xs text-masthead-ink/90">
                {adConfig.billboardSubtitle}
              </p>
            </div>
            <div className="flex w-full sm:w-auto shrink-0 items-center justify-between sm:justify-end gap-3">
              <span className="rounded-ui border border-masthead-rule bg-masthead px-2 py-0.5 text-xs text-masthead-ink whitespace-nowrap">
                {adConfig.billboardBadge}
              </span>
              <button
                type="button"
                onClick={() => setPlusModalOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-ui bg-masthead-ink px-4 py-2 text-xs font-bold text-masthead whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer sm:text-sm"
              >
                <span>{adConfig.billboardCtaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {showPromoStrip && adConfig.promoStripEnabled ? (
          <Link
            href={adConfig.promoStripHref || "/kanal/event"}
            className="flex w-full max-w-[970px] items-center justify-between gap-2 rounded-ui border border-rule bg-paper-2 px-3.5 py-1.5 text-xs text-ink transition-colors hover:border-accent"
          >
            <span className="flex items-center gap-2 font-medium min-w-0">
              <span className="shrink-0 rounded-ui bg-mark px-2 py-0.5 text-xs font-bold text-mark-ink whitespace-nowrap">
                {adConfig.promoStripBadge}
              </span>
              <span className="truncate">{adConfig.promoStripText}</span>
            </span>
            <span className="hidden font-bold text-accent sm:inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
              <span>Lihat detail</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
