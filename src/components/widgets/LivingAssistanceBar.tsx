"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudRain,
  CloudSun,
  Coins,
  Compass,
  MapPin,
  Sun,
  Trophy,
  Wind,
} from "lucide-react";
import {
  CityLivingData,
  GoldTickerData,
  LiveMatchData,
  TrafficIncident,
} from "@/types/news";
import { truncateText } from "@/lib/format";

interface LivingAssistanceBarProps {
  initialCity: CityLivingData;
  cities: CityLivingData[];
  gold: GoldTickerData;
  matches: LiveMatchData[];
  incidents: TrafficIncident[];
}

const AQI_BG: Record<number, string> = {
  0: "var(--color-aqi-0)",
  1: "var(--color-aqi-1)",
  2: "var(--color-aqi-2)",
  3: "var(--color-aqi-3)",
  4: "var(--color-aqi-4)",
  5: "var(--color-aqi-5)",
};

function renderWeatherIcon(icon: CityLivingData["weatherIcon"]) {
  switch (icon) {
    case "sun":
      return <Sun className="h-5 w-5 text-warning" aria-hidden="true" />;
    case "rain":
      return <CloudRain className="h-5 w-5 text-accent-2" aria-hidden="true" />;
    case "cloud":
      return <Cloud className="h-5 w-5 text-muted" aria-hidden="true" />;
    default:
      return <CloudSun className="h-5 w-5 text-warning" aria-hidden="true" />;
  }
}

export function LivingAssistanceBar({
  initialCity,
  cities: initialCities,
  gold: initialGold,
  matches: initialMatches,
  incidents: initialIncidents,
}: LivingAssistanceBarProps) {
  const [city, setCity] = useState<CityLivingData>(initialCity);
  const [cities, setCities] = useState<CityLivingData[]>(initialCities);
  const [gold, setGold] = useState<GoldTickerData>(initialGold);
  const [matches, setMatches] = useState<LiveMatchData[]>(initialMatches);
  const [incidents, setIncidents] = useState<TrafficIncident[]>(initialIncidents);
  const [liveTimeLabel, setLiveTimeLabel] = useState<string | null>(null);
  const [matchIdx, setMatchIdx] = useState(0);
  const [incidentIdx, setIncidentIdx] = useState(0);
  const [page, setPage] = useState(0);
  const [loadingCity, setLoadingCity] = useState(false);

  const fetchRealtimeCity = useCallback(async (slug: string, showSpinner = false) => {
    if (showSpinner) setLoadingCity(true);
    try {
      const res = await fetch(`/api/living-assistance?city=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          city: CityLivingData;
          cities?: CityLivingData[];
          gold?: GoldTickerData;
          matches?: LiveMatchData[];
          incidents?: TrafficIncident[];
          realtimeUpdatedAt?: string;
        };
        setCity(data.city);
        if (Array.isArray(data.cities) && data.cities.length > 0) setCities(data.cities);
        if (data.gold) setGold(data.gold);
        if (Array.isArray(data.matches) && data.matches.length > 0) setMatches(data.matches);
        if (Array.isArray(data.incidents) && data.incidents.length > 0) {
          setIncidents(data.incidents);
        }
        if (data.realtimeUpdatedAt) setLiveTimeLabel(data.realtimeUpdatedAt);
      }
    } catch {
      // keep existing values
    } finally {
      if (showSpinner) setLoadingCity(false);
    }
  }, []);

  useEffect(() => {
    fetchRealtimeCity(city.slug, false);
    const interval = setInterval(() => {
      fetchRealtimeCity(city.slug, false);
    }, 60_000);
    return () => clearInterval(interval);
  }, [city.slug, fetchRealtimeCity]);

  const handleSelectCity = async (slug: string) => {
    const localMatch = cities.find((c) => c.slug === slug);
    if (localMatch) setCity(localMatch);
    setIncidentIdx(0);
    await fetchRealtimeCity(slug, true);
  };

  const activeMatch = matches[matchIdx % matches.length];
  const activeIncident = incidents[incidentIdx % incidents.length];

  const scrollRail = (delta: number) => {
    setPage((p) => (delta < 0 ? (p === 0 ? 1 : 0) : (p === 0 ? 1 : 0)));
  };

  return (
    <section
      aria-label="Living Assistance Informasi Harian"
      className="mb-4 overflow-hidden border-y border-rule bg-paper"
    >
      <div className="field-banner-bg flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-field-ink">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-field-ink" aria-hidden="true" />
          <span className="text-xs font-bold">Living Assistance</span>
          <span className="inline-flex items-center gap-1 rounded-ui bg-video px-1.5 py-0.5 text-[10px] font-bold text-video-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" aria-hidden="true" />
            <span>LIVE</span>
          </span>
          <span className="hidden text-xs text-masthead-ink/90 sm:inline">
            {liveTimeLabel
              ? `Real-time • ${liveTimeLabel} WIB`
              : "Panduan harian kota Anda"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="living-city-select" className="sr-only">
            Pilih Kota
          </label>
          <div className="inline-flex items-center gap-1.5 text-xs">
            <MapPin className="h-3.5 w-3.5 text-field-ink" aria-hidden="true" />
            <select
              id="living-city-select"
              value={city.slug}
              onChange={(e) => handleSelectCity(e.target.value)}
              disabled={loadingCity}
              className="rounded-ui border border-masthead-ink bg-paper px-2.5 py-1 text-xs font-medium text-ink focus:outline-none cursor-pointer [&>option]:text-ink [&>option]:bg-paper"
            >
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollRail(-220)}
              aria-label="Halaman info sebelumnya"
              className="flex h-6 w-6 items-center justify-center rounded-ui border border-masthead-rule bg-masthead-2 text-field-ink hover:opacity-80 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(220)}
              aria-label="Halaman info berikutnya"
              className="flex h-6 w-6 items-center justify-center rounded-ui border border-masthead-rule bg-masthead-2 text-field-ink hover:opacity-80 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-rule bg-paper lg:grid-cols-4 lg:divide-y-0">
        {page === 0 ? (
          <>
            {/* 1. Harga Emas */}
            <Link
              href="/kanal/money"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between gap-1 text-xs text-ink-2">
                <span className="font-medium whitespace-nowrap">Harga Emas</span>
                <Coins className="h-3.5 w-3.5 text-warning shrink-0" aria-hidden="true" />
              </div>
              <div className="my-1">
                <span className="block num text-sm font-bold text-ink">{gold.pricePerGramLabel}</span>
                <span
                  className={`block num text-xs font-medium ${
                    gold.direction === "down"
                      ? "text-mark"
                      : gold.direction === "flat"
                        ? "text-muted"
                        : "text-gold-up"
                  }`}
                >
                  {gold.direction === "down"
                    ? `Turun ${gold.changeLabel}`
                    : gold.direction === "flat"
                      ? "Stabil"
                      : `Naik ${gold.changeLabel}`}
                </span>
              </div>
              <span className="text-xs text-muted">{gold.brand}</span>
            </Link>

            {/* 2. Cuaca Kota */}
            <Link
              href="/kanal/megapolitan"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between gap-1 text-xs text-ink-2">
                <span className="font-medium truncate">Cuaca {city.name}</span>
                {renderWeatherIcon(city.weatherIcon)}
              </div>
              <div className="my-1">
                <span className="block num text-base font-bold text-ink">{city.weatherTempC}&deg;C</span>
                <span className="block text-xs truncate text-ink-2">{city.weatherCondition}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent whitespace-nowrap">
                <span>Prakiraan hari ini</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>

            {/* 3. Live Score Bola */}
            <div className="flex flex-col justify-between bg-paper p-2.5">
              <div className="flex items-center justify-between gap-1.5 text-xs">
                <span className="font-medium flex items-center gap-1 text-ink-2 min-w-0 truncate">
                  <Trophy className="h-3 w-3 text-bola shrink-0" aria-hidden="true" />
                  <span className="truncate">{activeMatch.league}</span>
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-ui px-1.5 py-0.5 text-xs font-bold ${
                    activeMatch.state === "Ongoing"
                      ? "bg-video text-video-ink"
                      : activeMatch.state === "Completed"
                      ? "bg-muted text-paper"
                      : "bg-accent text-accent-ink"
                  }`}
                >
                  {activeMatch.statusLabel}
                </span>
              </div>
              <Link
                href="/kanal/bola"
                className="my-1 flex items-center justify-between gap-1 text-xs font-bold text-ink hover:text-bola"
              >
                <span className="truncate">{activeMatch.homeTeam}</span>
                <span className="num shrink-0 whitespace-nowrap rounded-ui bg-paper-2 px-1.5 py-0.5 text-xs">
                  {activeMatch.state === "Upcoming"
                    ? "vs"
                    : `${activeMatch.homeScore} - ${activeMatch.awayScore}`}
                </span>
                <span className="truncate text-right">{activeMatch.awayTeam}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMatchIdx((i) => i + 1)}
                className="flex min-h-[44px] w-full items-center justify-between border-t border-rule pt-1 text-left text-xs font-medium text-accent hover:underline whitespace-nowrap cursor-pointer"
              >
                <span className="num">
                  Laga ({(matchIdx % matches.length) + 1}/{matches.length})
                </span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            {/* 4. Kualitas Udara AQI */}
            <Link
              href="/kanal/megapolitan"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between gap-1.5 text-xs text-ink-2">
                <span className="font-medium flex items-center gap-1 whitespace-nowrap">
                  <Wind className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Udara</span>
                </span>
                <span
                  className="num shrink-0 whitespace-nowrap rounded-ui px-1.5 py-0.5 text-xs font-bold text-masthead-ink"
                  style={{ backgroundColor: AQI_BG[city.aqiLevel] }}
                >
                  AQI {city.aqiScore}
                </span>
              </div>
              <div className="my-1">
                <span className="block text-xs font-bold leading-snug text-ink">{city.aqiCategory}</span>
                <span className="block num text-xs text-ink-2">PM2.5: {city.pm25} &micro;g/m&sup3;</span>
              </div>
              <span className="text-xs text-muted">Stasiun {city.name}</span>
            </Link>
          </>
        ) : (
          <>
            {/* 5. Peristiwa / Traffic Incidents */}
            <div className="flex flex-col justify-between bg-paper p-2.5">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-mark whitespace-nowrap">
                  <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{activeIncident.label}</span>
                </span>
                <span className="text-xs text-muted whitespace-nowrap">{activeIncident.timeLabel}</span>
              </div>
              {activeIncident.url ? (
                <a
                  href={activeIncident.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="my-1 block text-xs font-medium leading-snug text-ink hover:text-accent hover:underline"
                >
                  {truncateText(activeIncident.title, 76)}
                </a>
              ) : (
                <span className="my-1 block text-xs font-medium leading-snug text-ink">
                  {truncateText(activeIncident.title, 76)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setIncidentIdx((i) => i + 1)}
                className="flex min-h-[44px] w-full items-center justify-between border-t border-rule pt-1 text-left text-xs font-medium text-accent hover:underline whitespace-nowrap cursor-pointer"
              >
                <span className="num">
                  Info jalan ({(incidentIdx % incidents.length) + 1}/{incidents.length})
                </span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            {/* 6. Jadwal Sholat */}
            <Link
              href="/kanal/cahaya"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span className="font-medium">Jadwal sholat</span>
                <span className="text-xs font-medium text-gold-up">{city.name}</span>
              </div>
              <div className="num my-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-xs">
                <span className="text-ink-2">Subuh</span>
                <span className="text-right font-bold text-ink">{city.prayerTimes.subuh}</span>
                <span className="text-ink-2">Maghrib</span>
                <span className="text-right font-bold text-accent">{city.prayerTimes.maghrib}</span>
              </div>
              <span className="num text-xs text-muted">Isya {city.prayerTimes.isya} WIB</span>
            </Link>

            {/* 7. Baca Cepat Anchor */}
            <a
              href="#news-update-section"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span className="font-medium">Baca cepat</span>
                <BookOpenCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              </div>
              <span className="my-1 block text-xs font-bold leading-snug text-ink">
                Intisari 4 berita utama dalam 1 menit
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent whitespace-nowrap">
                <span>Buka ringkasan</span>
                <ArrowDown className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>

            {/* 8. Harga Emas ringkas di halaman 2 */}
            <Link
              href="/kanal/money"
              className="flex flex-col justify-between bg-paper p-2.5 transition-colors hover:bg-paper-2"
            >
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span className="font-medium">Harga Emas</span>
                <Coins className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              </div>
              <div className="my-1">
                <span className="block num text-sm font-bold text-ink">{gold.pricePerGramLabel}</span>
                <span
                  className={`block num text-xs font-medium ${
                    gold.direction === "down"
                      ? "text-mark"
                      : gold.direction === "flat"
                        ? "text-muted"
                        : "text-gold-up"
                  }`}
                >
                  {gold.direction === "down"
                    ? `Turun ${gold.changeLabel}`
                    : gold.direction === "flat"
                      ? "Stabil"
                      : `Naik ${gold.changeLabel}`}
                </span>
              </div>
              <span className="text-xs text-muted">{gold.brand}</span>
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
