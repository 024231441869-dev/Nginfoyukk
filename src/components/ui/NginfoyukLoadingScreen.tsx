import React from "react";

interface NginfoyukLoadingScreenProps {
  label?: string;
  fullscreen?: boolean;
}

export function NginfoyukLoadingScreen({
  label = "Memuat halaman Nginfoyuk…",
  fullscreen = true,
}: NginfoyukLoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={
        fullscreen
          ? "fixed inset-0 z-[60] flex flex-col items-center justify-center bg-paper px-6"
          : "flex min-h-[260px] w-full flex-col items-center justify-center border border-rule bg-paper px-6 py-12"
      }
    >
      <div className="flex items-center justify-center rounded-ui border border-rule bg-masthead-ink px-5 py-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nginfoyuk-logo.png"
          alt="Nginfoyuk"
          width={196}
          height={48}
          className="h-10 w-auto object-contain sm:h-12"
        />
      </div>

      <div
        aria-hidden="true"
        className="mt-4 h-[3px] w-44 overflow-hidden bg-paper-3"
      >
        <div className="nginfoyuk-loader-bar h-full w-1/2 bg-accent" />
      </div>

      <p className="mt-2.5 text-xs font-medium text-ink-2">{label}</p>
    </div>
  );
}
