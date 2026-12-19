import {
  CityLivingData,
  GoldTickerData,
  LiveMatchData,
  TrafficIncident,
} from "@/types/news";

interface CityCoord {
  lat: number;
  lon: number;
  aladhanCity: string;
}

const CITY_COORDS: Record<string, CityCoord> = {
  jakarta: { lat: -6.2088, lon: 106.8456, aladhanCity: "Jakarta" },
  bandung: { lat: -6.9175, lon: 107.6191, aladhanCity: "Bandung" },
  surabaya: { lat: -7.2575, lon: 112.7521, aladhanCity: "Surabaya" },
  medan: { lat: 3.5952, lon: 98.6722, aladhanCity: "Medan" },
  makassar: { lat: -5.1477, lon: 119.4327, aladhanCity: "Makassar" },
  yogyakarta: { lat: -7.7956, lon: 110.3695, aladhanCity: "Yogyakarta" },
};

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

declare global {
  var __nginfoyukRealtimeCache: Map<string, CacheEntry<unknown>> | undefined;
}

function getCacheMap(): Map<string, CacheEntry<unknown>> {
  if (!globalThis.__nginfoyukRealtimeCache) {
    globalThis.__nginfoyukRealtimeCache = new Map();
  }
  return globalThis.__nginfoyukRealtimeCache;
}

async function withTtlCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T | null>
): Promise<T | null> {
  const cache = getCacheMap();
  const now = Date.now();
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }
  const value = await loader();
  if (value !== null) {
    cache.set(key, { value, expiresAt: now + ttlMs });
  }
  return value;
}

const DEFAULT_BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "User-Agent": DEFAULT_BROWSER_UA,
        ...(init?.headers ?? {}),
      },
    });
    return res;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetchWithTimeout(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
    if (!res || !res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchTextWithTimeout(url: string): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(url, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    if (!res || !res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function mapWmoWeather(code: number): {
  condition: string;
  icon: CityLivingData["weatherIcon"];
} {
  if (code === 0) return { condition: "Cerah", icon: "sun" };
  if (code === 1 || code === 2) return { condition: "Cerah Berawan", icon: "cloud-sun" };
  if (code === 3) return { condition: "Berawan", icon: "cloud" };
  if (code === 45 || code === 48) return { condition: "Berkabut", icon: "cloud" };
  if (code >= 51 && code <= 57) return { condition: "Gerimis", icon: "rain" };
  if (code === 61 || code === 80) return { condition: "Hujan Ringan", icon: "rain" };
  if ((code >= 63 && code <= 67) || (code >= 81 && code <= 82)) {
    return { condition: "Hujan", icon: "rain" };
  }
  if (code >= 95) return { condition: "Hujan Petir", icon: "rain" };
  return { condition: "Cerah Berawan", icon: "cloud-sun" };
}

function mapUsAqi(score: number): {
  category: string;
  level: CityLivingData["aqiLevel"];
} {
  if (score <= 50) return { category: "Baik", level: 0 };
  if (score <= 100) return { category: "Sedang", level: 1 };
  if (score <= 150) return { category: "Tidak Sehat Kelompok Sensitif", level: 2 };
  if (score <= 200) return { category: "Tidak Sehat", level: 3 };
  if (score <= 300) return { category: "Sangat Tidak Sehat", level: 4 };
  return { category: "Berbahaya", level: 5 };
}

function formatWibClock(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

async function fetchGoogleWeather(
  coord: CityCoord,
  apiKey: string
): Promise<Pick<CityLivingData, "weatherTempC" | "weatherCondition" | "weatherIcon"> | null> {
  const url = `https://weather.googleapis.com/v1/currentConditions:lookup?key=${encodeURIComponent(apiKey)}&location.latitude=${coord.lat}&location.longitude=${coord.lon}&languageCode=id`;
  const data = await fetchJsonWithTimeout<{
    temperature?: { degrees?: number };
    weatherCondition?: { type?: string; description?: { text?: string } };
  }>(url);
  const degrees = data?.temperature?.degrees;
  if (typeof degrees !== "number" || !Number.isFinite(degrees)) return null;
  const type = (data?.weatherCondition?.type ?? "").toUpperCase();
  const icon: CityLivingData["weatherIcon"] =
    type.includes("RAIN") || type.includes("STORM") || type.includes("SHOWER")
      ? "rain"
      : type.includes("CLEAR") || type.includes("SUNNY")
        ? "sun"
        : type.includes("OVERCAST") || type.includes("CLOUDY")
          ? "cloud"
          : "cloud-sun";
  return {
    weatherTempC: Math.round(degrees),
    weatherCondition: data?.weatherCondition?.description?.text?.trim() || "Cerah Berawan",
    weatherIcon: icon,
  };
}

async function fetchGoogleAirQuality(
  coord: CityCoord,
  apiKey: string
): Promise<Pick<CityLivingData, "aqiScore" | "aqiCategory" | "aqiLevel" | "pm25"> | null> {
  const url = `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${encodeURIComponent(apiKey)}`;
  const data = await fetchJsonWithTimeout<{
    indexes?: Array<{ code?: string; aqi?: number; category?: string }>;
    pollutants?: Array<{ code?: string; concentration?: { value?: number } }>;
  }>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      location: { latitude: coord.lat, longitude: coord.lon },
      extraComputations: ["POLLUTANT_CONCENTRATION"],
      languageCode: "id",
    }),
  });
  const idx = data?.indexes?.find((i) => typeof i.aqi === "number");
  if (!idx || typeof idx.aqi !== "number") return null;
  const score = Math.round(idx.aqi);
  const mapped = mapUsAqi(score);
  const pm25Val = data?.pollutants?.find((p) => p.code === "pm25")?.concentration?.value;
  return {
    aqiScore: score,
    aqiCategory: idx.category?.trim() || mapped.category,
    aqiLevel: mapped.level,
    pm25: typeof pm25Val === "number" ? Math.round(pm25Val * 10) / 10 : 0,
  };
}

async function fetchCityWeatherAndAqi(
  city: CityLivingData
): Promise<Partial<CityLivingData> | null> {
  const coord = CITY_COORDS[city.slug] ?? CITY_COORDS.jakarta;
  const googleKey = process.env.GOOGLE_MAPS_API_KEY?.trim();

  return withTtlCache(`weather-aqi:${city.slug}`, 120_000, async () => {
    const [googleWeather, googleAqi] = googleKey
      ? await Promise.all([
          fetchGoogleWeather(coord, googleKey),
          fetchGoogleAirQuality(coord, googleKey),
        ])
      : [null, null];

    const [omWeather, omAqi] = await Promise.all([
      googleWeather
        ? Promise.resolve(null)
        : fetchJsonWithTimeout<{
            current?: { temperature_2m?: number; weather_code?: number };
          }>(
            `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}&current=temperature_2m,weather_code&timezone=Asia%2FJakarta`
          ),
      googleAqi
        ? Promise.resolve(null)
        : fetchJsonWithTimeout<{
            current?: { us_aqi?: number; pm2_5?: number };
          }>(
            `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coord.lat}&longitude=${coord.lon}&current=us_aqi,pm2_5&timezone=Asia%2FJakarta`
          ),
    ]);

    const patch: Partial<CityLivingData> = {};

    if (googleWeather) {
      patch.weatherTempC = googleWeather.weatherTempC;
      patch.weatherCondition = googleWeather.weatherCondition;
      patch.weatherIcon = googleWeather.weatherIcon;
    } else if (typeof omWeather?.current?.temperature_2m === "number") {
      patch.weatherTempC = Math.round(omWeather.current.temperature_2m);
      const wmo = mapWmoWeather(omWeather.current.weather_code ?? 2);
      patch.weatherCondition = wmo.condition;
      patch.weatherIcon = wmo.icon;
    }

    if (googleAqi) {
      patch.aqiScore = googleAqi.aqiScore;
      patch.aqiCategory = googleAqi.aqiCategory;
      patch.aqiLevel = googleAqi.aqiLevel;
      if (googleAqi.pm25 > 0) patch.pm25 = googleAqi.pm25;
    } else if (typeof omAqi?.current?.us_aqi === "number") {
      const score = Math.round(omAqi.current.us_aqi);
      const mapped = mapUsAqi(score);
      patch.aqiScore = score;
      patch.aqiCategory = mapped.category;
      patch.aqiLevel = mapped.level;
      if (typeof omAqi.current.pm2_5 === "number") {
        patch.pm25 = Math.round(omAqi.current.pm2_5 * 10) / 10;
      }
    }

    return Object.keys(patch).length > 0 ? patch : null;
  });
}

function cleanTimeStr(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const match = raw.match(/\d{2}:\d{2}/);
  return match ? match[0] : fallback;
}

async function fetchCityPrayerTimes(
  city: CityLivingData
): Promise<CityLivingData["prayerTimes"] | null> {
  const coord = CITY_COORDS[city.slug] ?? CITY_COORDS.jakarta;
  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return withTtlCache(`prayer:${city.slug}:${todayKey}`, 6 * 60 * 60 * 1000, async () => {
    const res = await fetchJsonWithTimeout<{
      data?: {
        timings?: {
          Fajr?: string;
          Dhuhr?: string;
          Asr?: string;
          Maghrib?: string;
          Isha?: string;
        };
      };
    }>(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(coord.aladhanCity)}&country=Indonesia&method=20`
    );
    const t = res?.data?.timings;
    if (!t) return null;
    return {
      subuh: cleanTimeStr(t.Fajr, city.prayerTimes.subuh),
      dzuhur: cleanTimeStr(t.Dhuhr, city.prayerTimes.dzuhur),
      ashar: cleanTimeStr(t.Asr, city.prayerTimes.ashar),
      maghrib: cleanTimeStr(t.Maghrib, city.prayerTimes.maghrib),
      isya: cleanTimeStr(t.Isha, city.prayerTimes.isya),
    };
  });
}

function formatGoldPricePerGram(idrPerGram: number): string {
  const millions = idrPerGram / 1_000_000;
  return `Rp ${millions.toFixed(2).replace(".", ",")} jt/gr`;
}

function formatGoldDelta(diffPerGram: number): {
  changeLabel: string;
  direction: GoldTickerData["direction"];
} {
  const rounded = Math.round(diffPerGram);
  if (Math.abs(rounded) < 500) {
    return { changeLabel: "Rp 0", direction: "flat" };
  }
  const absFormatted = new Intl.NumberFormat("id-ID").format(Math.abs(rounded));
  return rounded > 0
    ? { changeLabel: `+Rp ${absFormatted}`, direction: "up" }
    : { changeLabel: `-Rp ${absFormatted}`, direction: "down" };
}

async function fetchRealtimeGold(): Promise<GoldTickerData | null> {
  const GRAMS_PER_TROY_OZ = 31.1034768;

  return withTtlCache("gold:idr", 120_000, async () => {
    const [yfGold, yfFx] = await Promise.all([
      fetchJsonWithTimeout<{
        chart?: {
          result?: Array<{
            meta?: { regularMarketPrice?: number; chartPreviousClose?: number };
          }>;
        };
      }>("https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1d&range=2d"),
      fetchJsonWithTimeout<{
        chart?: {
          result?: Array<{
            meta?: { regularMarketPrice?: number; chartPreviousClose?: number };
          }>;
        };
      }>("https://query1.finance.yahoo.com/v8/finance/chart/IDR=X?interval=1d&range=2d"),
    ]);

    const goldMeta = yfGold?.chart?.result?.[0]?.meta;
    const fxMeta = yfFx?.chart?.result?.[0]?.meta;
    if (
      typeof goldMeta?.regularMarketPrice === "number" &&
      typeof fxMeta?.regularMarketPrice === "number"
    ) {
      const currentPerGram =
        (goldMeta.regularMarketPrice * fxMeta.regularMarketPrice) / GRAMS_PER_TROY_OZ;
      const prevGold = goldMeta.chartPreviousClose ?? goldMeta.regularMarketPrice;
      const prevFx = fxMeta.chartPreviousClose ?? fxMeta.regularMarketPrice;
      const prevPerGram = (prevGold * prevFx) / GRAMS_PER_TROY_OZ;
      const delta = formatGoldDelta(currentPerGram - prevPerGram);
      return {
        brand: "Emas Spot 24K (XAU/IDR)",
        pricePerGramLabel: formatGoldPricePerGram(currentPerGram),
        priceNumeric: Math.round(currentPerGram),
        changeLabel: delta.changeLabel,
        direction: delta.direction,
        updatedAt: `Update ${formatWibClock(new Date())} WIB`,
      };
    }

    const cg = await fetchJsonWithTimeout<{
      "pax-gold"?: { idr?: number; idr_24h_change?: number };
    }>(
      "https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=idr&include_24hr_change=true"
    );
    const pax = cg?.["pax-gold"];
    if (typeof pax?.idr === "number" && pax.idr > 0) {
      const currentPerGram = pax.idr / GRAMS_PER_TROY_OZ;
      const pct = typeof pax.idr_24h_change === "number" ? pax.idr_24h_change / 100 : 0;
      const prevPerGram = currentPerGram / (1 + pct);
      const delta = formatGoldDelta(currentPerGram - prevPerGram);
      return {
        brand: "Emas Spot 24K (PAXG/IDR)",
        pricePerGramLabel: formatGoldPricePerGram(currentPerGram),
        priceNumeric: Math.round(currentPerGram),
        changeLabel: delta.changeLabel,
        direction: delta.direction,
        updatedAt: `Update ${formatWibClock(new Date())} WIB`,
      };
    }

    return null;
  });
}

function formatLeagueName(slug: string | undefined): string {
  if (!slug) return "Sepak Bola";
  const lower = slug.toLowerCase();
  if (lower.includes("english-premier-league")) return "Premier League";
  if (lower.includes("laliga")) return "La Liga";
  if (lower.includes("champions")) return "Liga Champions";
  if (lower.includes("serie-a")) return "Serie A";
  if (lower.includes("bundesliga")) return "Bundesliga";
  if (lower.includes("ligue-1")) return "Ligue 1";
  if (lower.includes("indonesia")) return "Liga Indonesia";
  const cleaned = slug.replace(/^\d{4}(-\d{2,4})?-/, "").replace(/-/g, " ");
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 24) || "Sepak Bola";
}

interface EspnScoreboardResponse {
  events?: Array<{
    id?: string;
    date?: string;
    season?: { slug?: string };
    status?: {
      type?: {
        state?: "pre" | "in" | "post";
        shortDetail?: string;
      };
    };
    competitions?: Array<{
      competitors?: Array<{
        homeAway?: "home" | "away";
        score?: string;
        team?: {
          shortDisplayName?: string;
          displayName?: string;
          abbreviation?: string;
        };
      }>;
    }>;
  }>;
}

async function fetchRealtimeMatches(): Promise<{
  matches: LiveMatchData[];
  source: string;
} | null> {
  return withTtlCache("soccer:espn-or-tsdb", 60_000, async () => {
    const data = await fetchJsonWithTimeout<EspnScoreboardResponse>(
      "https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard"
    );
    const events = data?.events ?? [];
    if (events.length > 0) {
      const mapped: LiveMatchData[] = [];
      for (const ev of events) {
        const comp = ev.competitions?.[0];
        const home = comp?.competitors?.find((c) => c.homeAway === "home");
        const away = comp?.competitors?.find((c) => c.homeAway === "away");
        if (!home || !away) continue;

        const rawState = ev.status?.type?.state ?? "pre";
        const state: LiveMatchData["state"] =
          rawState === "in" ? "Ongoing" : rawState === "post" ? "Completed" : "Upcoming";

        const kickoffDate = ev.date ? new Date(ev.date) : null;
        const kickoffWib =
          kickoffDate && !Number.isNaN(kickoffDate.getTime())
            ? formatWibClock(kickoffDate)
            : "00:00";

        const detail = ev.status?.type?.shortDetail?.trim() ?? "";
        const statusLabel =
          state === "Ongoing"
            ? detail.toUpperCase().includes("LIVE")
              ? detail
              : `${detail || "LIVE"} LIVE`.trim()
            : state === "Completed"
              ? detail || "FT"
              : `${kickoffWib} WIB`;

        mapped.push({
          id: ev.id ?? `espn-${mapped.length}`,
          league: formatLeagueName(ev.season?.slug),
          homeTeam: home.team?.shortDisplayName || home.team?.displayName || "Home",
          homeShort: home.team?.abbreviation || "HOM",
          homeScore: Number.parseInt(home.score ?? "0", 10) || 0,
          awayTeam: away.team?.shortDisplayName || away.team?.displayName || "Away",
          awayShort: away.team?.abbreviation || "AWY",
          awayScore: Number.parseInt(away.score ?? "0", 10) || 0,
          statusLabel,
          state,
          kickoffWib,
        });
      }

      if (mapped.length > 0) {
        const priority: Record<LiveMatchData["state"], number> = {
          Ongoing: 0,
          Upcoming: 1,
          Completed: 2,
        };
        mapped.sort((a, b) => priority[a.state] - priority[b.state]);
        return { matches: mapped.slice(0, 6), source: "espn" };
      }
    }

    // Fallback: TheSportsDB free live/day feed
    const todayStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
    }).format(new Date());
    const tsdb = await fetchJsonWithTimeout<{
      events?: Array<{
        idEvent?: string;
        strLeague?: string;
        strHomeTeam?: string;
        strAwayTeam?: string;
        intHomeScore?: string | null;
        intAwayScore?: string | null;
        strStatus?: string | null;
        strTimestamp?: string | null;
        strTime?: string | null;
      }>;
    }>(`https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=${todayStr}&s=Soccer`);

    const tsEvents = tsdb?.events ?? [];
    if (tsEvents.length === 0) return null;

    const mappedTs: LiveMatchData[] = tsEvents.slice(0, 6).map((ev, idx) => {
      const rawStatus = (ev.strStatus ?? "NS").toUpperCase();
      const isFinished = rawStatus === "FT" || rawStatus === "AET" || rawStatus === "PEN";
      const isUpcoming = rawStatus === "NS" || rawStatus === "TBD" || rawStatus === "";
      const state: LiveMatchData["state"] = isFinished
        ? "Completed"
        : isUpcoming
          ? "Upcoming"
          : "Ongoing";

      let kickoffWib = "00:00";
      if (ev.strTimestamp) {
        const d = new Date(ev.strTimestamp);
        if (!Number.isNaN(d.getTime())) kickoffWib = formatWibClock(d);
      } else if (ev.strTime) {
        kickoffWib = ev.strTime.slice(0, 5);
      }

      const statusLabel =
        state === "Ongoing"
          ? `${ev.strStatus || "LIVE"} LIVE`
          : state === "Completed"
            ? ev.strStatus || "FT"
            : `${kickoffWib} WIB`;

      return {
        id: ev.idEvent ?? `tsdb-${idx}`,
        league: (ev.strLeague ?? "Sepak Bola").slice(0, 24),
        homeTeam: ev.strHomeTeam ?? "Home",
        homeShort: (ev.strHomeTeam ?? "HOM").slice(0, 3).toUpperCase(),
        homeScore: Number.parseInt(ev.intHomeScore ?? "0", 10) || 0,
        awayTeam: ev.strAwayTeam ?? "Away",
        awayShort: (ev.strAwayTeam ?? "AWY").slice(0, 3).toUpperCase(),
        awayScore: Number.parseInt(ev.intAwayScore ?? "0", 10) || 0,
        statusLabel,
        state,
        kickoffWib,
      };
    });

    return mappedTs.length > 0 ? { matches: mappedTs, source: "thesportsdb" } : null;
  });
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function formatRelativeIdTime(pubDateStr: string): string {
  const ts = Date.parse(pubDateStr);
  if (Number.isNaN(ts)) return "Terkini";
  const diffMin = Math.max(1, Math.round((Date.now() - ts) / 60_000));
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} hari lalu`;
}

function parseRssTrafficItems(
  xml: string,
  cityName: string,
  prefix: string
): TrafficIncident[] {
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  const items: TrafficIncident[] = [];
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null && items.length < 5) {
    const block = match[1];
    const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const rawLink = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
    const rawPubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";

    const fullTitle = decodeXmlEntities(rawTitle).trim();
    if (!fullTitle) continue;
    const cleanTitle = fullTitle.replace(/\s+-\s+[^-]+$/, "").trim() || fullTitle;
    const lower = cleanTitle.toLowerCase();

    const category: TrafficIncident["category"] =
      lower.includes("banjir") || lower.includes("genangan") || lower.includes("hujan")
        ? "banjir"
        : lower.includes("demo") || lower.includes("aksi") || lower.includes("massa")
          ? "aksi_massa"
          : "lalu_lintas";

    const label =
      category === "banjir"
        ? "Cuaca & Genangan"
        : category === "aksi_massa"
          ? "Aksi massa"
          : "Lalu lintas";

    items.push({
      id: `${prefix}-${items.length + 1}`,
      category,
      label,
      title: cleanTitle,
      location: cityName,
      timeLabel: formatRelativeIdTime(rawPubDate.trim()),
      url: decodeXmlEntities(rawLink).trim() || undefined,
    });
  }
  return items;
}

async function fetchGoogleTrafficIncidents(
  cityName: string
): Promise<{ incidents: TrafficIncident[]; source: string } | null> {
  return withTtlCache(`traffic-rss:${cityName.toLowerCase()}`, 180_000, async () => {
    const googleQuery = encodeURIComponent(
      `(lalu lintas OR macet OR banjir OR rekayasa jalan) ${cityName} when:3d`
    );
    const googleXml = await fetchTextWithTimeout(
      `https://news.google.com/rss/search?q=${googleQuery}&hl=id&gl=ID&ceid=ID:id`
    );
    if (googleXml && googleXml.includes("<item>")) {
      const parsed = parseRssTrafficItems(googleXml, cityName, "gn");
      if (parsed.length > 0) {
        return { incidents: parsed, source: "google-news-rss" };
      }
    }

    const bingQuery = encodeURIComponent(`lalu lintas ${cityName}`);
    const bingXml = await fetchTextWithTimeout(
      `https://www.bing.com/news/search?q=${bingQuery}&format=rss&mkt=id-ID`
    );
    if (bingXml && bingXml.includes("<item>")) {
      const parsed = parseRssTrafficItems(bingXml, cityName, "bn");
      if (parsed.length > 0) {
        return { incidents: parsed, source: "bing-news-rss" };
      }
    }

    return null;
  });
}

export async function getRealtimeLivingAssistancePayload(
  basePayload: {
    city: CityLivingData;
    cities: CityLivingData[];
    gold: GoldTickerData;
    matches: LiveMatchData[];
    incidents: TrafficIncident[];
  }
) {
  const [weatherPatch, prayerTimes, gold, matchesRes, trafficRes] = await Promise.all([
    fetchCityWeatherAndAqi(basePayload.city),
    fetchCityPrayerTimes(basePayload.city),
    fetchRealtimeGold(),
    fetchRealtimeMatches(),
    fetchGoogleTrafficIncidents(basePayload.city.name),
  ]);

  const liveCity: CityLivingData = {
    ...basePayload.city,
    ...(weatherPatch ?? {}),
    ...(prayerTimes ? { prayerTimes } : {}),
  };

  return {
    city: liveCity,
    cities: basePayload.cities.map((c) => (c.slug === liveCity.slug ? liveCity : c)),
    gold: gold ?? basePayload.gold,
    matches: matchesRes?.matches ?? basePayload.matches,
    incidents: trafficRes?.incidents ?? basePayload.incidents,
    realtimeUpdatedAt: formatWibClock(new Date()),
    sources: {
      weather: weatherPatch?.weatherTempC !== undefined ? "live" : "fallback",
      prayer: prayerTimes ? "aladhan-kemenag" : "fallback",
      gold: gold ? "live" : "fallback",
      matches: matchesRes?.source ?? "fallback",
      traffic: trafficRes?.source ?? "fallback",
    },
  };
}
