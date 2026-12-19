"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save } from "lucide-react";
import { AdminInputField, AdminNotice } from "@/components/admin/AdminUiHelpers";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  CityLivingData,
  GoldTickerData,
  LiveMatchData,
  NewsBriefIssue,
  TrafficIncident,
} from "@/types/news";

interface WidgetsState {
  goldTicker: GoldTickerData;
  livingCities: CityLivingData[];
  liveMatches: LiveMatchData[];
  trafficIncidents: TrafficIncident[];
  newsUpdateIssues: NewsBriefIssue[];
}

export function AdminWidgetsClient() {
  const [tab, setTab] = useState<"gold" | "cities" | "matches" | "traffic" | "briefs">(
    "gold"
  );
  const [data, setData] = useState<WidgetsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/admin/widgets", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat konfigurasi widget.");
        return (await res.json()) as WidgetsState;
      })
      .then((json) => setData(json))
      .catch((err: Error) => setNotice({ type: "error", text: err.message }));
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/widgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal memperbarui widget & Living Assistance.");
      setNotice({
        type: "success",
        text: "Seluruh data Living Assistance, skor bola, info jalan, & brief berhasil diperbarui.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!data) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat data widget & living…" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink">Widget Living Assistance &amp; Briefs</h1>
          <p className="mt-1 text-xs text-ink-2">
            Sunting ticker harga emas, cuaca &amp; jadwal sholat kota, skor pertandingan, info lalu lintas, dan kartu Baca Cepat.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Menyimpan…" : "Simpan Semua Widget"}</span>
        </button>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {(
          [
            { id: "gold", label: "Harga Emas" },
            { id: "cities", label: `Kota Cuaca & Sholat (${data.livingCities.length})` },
            { id: "matches", label: `Skor Bola (${data.liveMatches.length})` },
            { id: "traffic", label: `Info Jalan (${data.trafficIncidents.length})` },
            { id: "briefs", label: `Baca Cepat (${data.newsUpdateIssues.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-ui px-4 text-xs font-bold cursor-pointer ${
              tab === item.id
                ? "bg-field text-field-ink"
                : "border border-rule bg-paper text-ink hover:border-accent"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "gold" ? (
        <div className="rounded-ui border border-rule bg-paper p-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminInputField
            label="Nama Produk Logam Mulia"
            value={data.goldTicker.brand}
            onChange={(v) => setData({ ...data, goldTicker: { ...data.goldTicker, brand: v } })}
          />
          <AdminInputField
            label="Label Harga Per Gram"
            value={data.goldTicker.pricePerGramLabel}
            onChange={(v) =>
              setData({ ...data, goldTicker: { ...data.goldTicker, pricePerGramLabel: v } })
            }
          />
          <AdminInputField
            label="Harga Numerik"
            type="number"
            value={String(data.goldTicker.priceNumeric)}
            onChange={(v) =>
              setData({
                ...data,
                goldTicker: { ...data.goldTicker, priceNumeric: Number(v) || 0 },
              })
            }
          />
          <AdminInputField
            label="Perubahan Harga"
            value={data.goldTicker.changeLabel}
            onChange={(v) =>
              setData({ ...data, goldTicker: { ...data.goldTicker, changeLabel: v } })
            }
          />
          <label className="block space-y-1 text-xs">
            <span className="font-bold text-ink">Arah Pergerakan</span>
            <select
              value={data.goldTicker.direction}
              onChange={(e) =>
                setData({
                  ...data,
                  goldTicker: {
                    ...data.goldTicker,
                    direction: e.target.value as GoldTickerData["direction"],
                  },
                })
              }
              className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink"
            >
              <option value="up">Naik (up)</option>
              <option value="down">Turun (down)</option>
              <option value="flat">Tetap (flat)</option>
            </select>
          </label>
          <AdminInputField
            label="Waktu Pembaruan"
            value={data.goldTicker.updatedAt}
            onChange={(v) =>
              setData({ ...data, goldTicker: { ...data.goldTicker, updatedAt: v } })
            }
          />
        </div>
      ) : null}

      {tab === "cities" ? (
        <div className="space-y-4">
          {data.livingCities.map((city, idx) => (
            <div
              key={city.slug}
              className="rounded-ui border border-rule bg-paper p-5 space-y-3"
            >
              <h2 className="text-sm font-bold text-ink">{city.name}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <AdminInputField
                  label="Nama Kota"
                  value={city.name}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, name: v };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Suhu (°C)"
                  type="number"
                  value={String(city.weatherTempC)}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, weatherTempC: Number(v) || 28 };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Kondisi Cuaca"
                  value={city.weatherCondition}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, weatherCondition: v };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Skor AQI"
                  type="number"
                  value={String(city.aqiScore)}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, aqiScore: Number(v) || 50 };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Subuh"
                  value={city.prayerTimes.subuh}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, prayerTimes: { ...city.prayerTimes, subuh: v } };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Dzuhur"
                  value={city.prayerTimes.dzuhur}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, prayerTimes: { ...city.prayerTimes, dzuhur: v } };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Maghrib"
                  value={city.prayerTimes.maghrib}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, prayerTimes: { ...city.prayerTimes, maghrib: v } };
                    setData({ ...data, livingCities: next });
                  }}
                />
                <AdminInputField
                  label="Isya"
                  value={city.prayerTimes.isya}
                  onChange={(v) => {
                    const next = [...data.livingCities];
                    next[idx] = { ...city, prayerTimes: { ...city.prayerTimes, isya: v } };
                    setData({ ...data, livingCities: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "matches" ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                liveMatches: [
                  ...data.liveMatches,
                  {
                    id: `m-${Date.now()}`,
                    league: "Liga 1 Indonesia",
                    homeTeam: "Tim Tuan Rumah",
                    homeShort: "TTR",
                    homeScore: 0,
                    awayTeam: "Tim Tamu",
                    awayShort: "TTM",
                    awayScore: 0,
                    statusLabel: "Babak 1",
                    state: "Ongoing",
                    kickoffWib: "19.00 WIB",
                  },
                ],
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Pertandingan</span>
          </button>

          {data.liveMatches.map((m, idx) => (
            <div key={m.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <AdminInputField
                  label="Kompetisi"
                  value={m.league}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, league: v };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Tuan Rumah"
                  value={m.homeTeam}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, homeTeam: v };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Skor Tuan Rumah"
                  type="number"
                  value={String(m.homeScore)}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, homeScore: Number(v) || 0 };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Tamu"
                  value={m.awayTeam}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, awayTeam: v };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Skor Tamu"
                  type="number"
                  value={String(m.awayScore)}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, awayScore: Number(v) || 0 };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Label Status"
                  value={m.statusLabel}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, statusLabel: v };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <AdminInputField
                  label="Waktu Kickoff"
                  value={m.kickoffWib}
                  onChange={(v) => {
                    const next = [...data.liveMatches];
                    next[idx] = { ...m, kickoffWib: v };
                    setData({ ...data, liveMatches: next });
                  }}
                />
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        liveMatches: data.liveMatches.filter((_, i) => i !== idx),
                      })
                    }
                    className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark hover:border-mark cursor-pointer"
                  >
                    Hapus Laga
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "traffic" ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                trafficIncidents: [
                  ...data.trafficIncidents,
                  {
                    id: `tr-${Date.now()}`,
                    category: "lalu_lintas",
                    label: "Lalu Lintas",
                    title: "Kepadatan Ruas Arteri",
                    location: "Jakarta Selatan",
                    timeLabel: "Baru saja",
                  },
                ],
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Info Jalan</span>
          </button>

          {data.trafficIncidents.map((inc, idx) => (
            <div key={inc.id} className="rounded-ui border border-rule bg-paper p-4 grid grid-cols-1 gap-3 sm:grid-cols-5 items-end">
              <AdminInputField
                label="Label Kategori"
                value={inc.label}
                onChange={(v) => {
                  const next = [...data.trafficIncidents];
                  next[idx] = { ...inc, label: v };
                  setData({ ...data, trafficIncidents: next });
                }}
              />
              <AdminInputField
                label="Judul Kejadian"
                value={inc.title}
                onChange={(v) => {
                  const next = [...data.trafficIncidents];
                  next[idx] = { ...inc, title: v };
                  setData({ ...data, trafficIncidents: next });
                }}
              />
              <AdminInputField
                label="Lokasi"
                value={inc.location}
                onChange={(v) => {
                  const next = [...data.trafficIncidents];
                  next[idx] = { ...inc, location: v };
                  setData({ ...data, trafficIncidents: next });
                }}
              />
              <AdminInputField
                label="Waktu"
                value={inc.timeLabel}
                onChange={(v) => {
                  const next = [...data.trafficIncidents];
                  next[idx] = { ...inc, timeLabel: v };
                  setData({ ...data, trafficIncidents: next });
                }}
              />
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    trafficIncidents: data.trafficIncidents.filter((_, i) => i !== idx),
                  })
                }
                className="min-h-[40px] rounded-ui border border-rule bg-paper-2 text-xs font-bold text-mark cursor-pointer"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "briefs" ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                newsUpdateIssues: [
                  ...data.newsUpdateIssues,
                  {
                    id: `nu-${Date.now()}`,
                    category: "Nasional",
                    headline: "Ringkasan Isu Terbaru",
                    summary: "Poin utama perkembangan kebijakan nasional hari ini.",
                    articleUrl: "/indeks",
                    updatedLabel: "Baru saja",
                  },
                ],
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Kartu Baca Cepat</span>
          </button>

          {data.newsUpdateIssues.map((brief, idx) => (
            <div key={brief.id} className="rounded-ui border border-rule bg-paper p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <AdminInputField
                  label="Kategori"
                  value={brief.category}
                  onChange={(v) => {
                    const next = [...data.newsUpdateIssues];
                    next[idx] = { ...brief, category: v };
                    setData({ ...data, newsUpdateIssues: next });
                  }}
                />
                <AdminInputField
                  label="Headline"
                  value={brief.headline}
                  onChange={(v) => {
                    const next = [...data.newsUpdateIssues];
                    next[idx] = { ...brief, headline: v };
                    setData({ ...data, newsUpdateIssues: next });
                  }}
                />
                <AdminInputField
                  label="Tautan Artikel"
                  value={brief.articleUrl}
                  onChange={(v) => {
                    const next = [...data.newsUpdateIssues];
                    next[idx] = { ...brief, articleUrl: v };
                    setData({ ...data, newsUpdateIssues: next });
                  }}
                />
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <AdminInputField
                    label="Ringkasan"
                    value={brief.summary}
                    onChange={(v) => {
                      const next = [...data.newsUpdateIssues];
                      next[idx] = { ...brief, summary: v };
                      setData({ ...data, newsUpdateIssues: next });
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      newsUpdateIssues: data.newsUpdateIssues.filter((_, i) => i !== idx),
                    })
                  }
                  className="min-h-[40px] rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-mark cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
