"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";

export function RouteTransitionLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastRouteRef = useRef(routeKey);

  useEffect(() => {
    function clearTimers() {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
    }

    if (routeKey !== lastRouteRef.current) {
      lastRouteRef.current = routeKey;
      clearTimers();
      hideTimerRef.current = setTimeout(() => {
        setVisible(false);
      }, 280);
    }

    return clearTimers;
  }, [routeKey]);

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const current = new URL(window.location.href);
        if (dest.pathname === current.pathname && dest.search === current.search) {
          return;
        }
      } catch {
        return;
      }

      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

      setVisible(true);
      safetyTimerRef.current = setTimeout(() => {
        setVisible(false);
      }, 4000);
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, []);

  if (!visible) return null;

  return <NginfoyukLoadingScreen label="Memuat halaman Nginfoyuk…" />;
}
