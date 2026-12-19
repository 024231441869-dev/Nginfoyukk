import { NextRequest, NextResponse } from "next/server";

interface Palette {
  bg1: string;
  bg2: string;
  accent: string;
  accentSoft: string;
  label: string;
}

const PALETTES: Record<string, Palette> = {
  nasional: { bg1: "#0B2948", bg2: "#164E87", accent: "#38BDF8", accentSoft: "#E0F2FE", label: "NASIONAL" },
  megapolitan: { bg1: "#172554", bg2: "#1D4ED8", accent: "#60A5FA", accentSoft: "#DBEAFE", label: "MEGAPOLITAN" },
  global: { bg1: "#0F172A", bg2: "#0369A1", accent: "#22D3EE", accentSoft: "#CFFAFE", label: "GLOBAL" },
  regional: { bg1: "#134E4A", bg2: "#0E7490", accent: "#2DD4BF", accentSoft: "#CCFBF1", label: "REGIONAL" },
  tekno: { bg1: "#1A2E05", bg2: "#3F6212", accent: "#A3E635", accentSoft: "#ECFCCB", label: "TEKNO" },
  bola: { bg1: "#052E16", bg2: "#15803D", accent: "#4ADE80", accentSoft: "#DCFCE7", label: "BOLA" },
  money: { bg1: "#042F2E", bg2: "#0F766E", accent: "#FBBF24", accentSoft: "#FEF3C7", label: "MONEY" },
  otomotif: { bg1: "#450A0A", bg2: "#991B1B", accent: "#F87171", accentSoft: "#FEE2E2", label: "OTOMOTIF" },
  lifestyle: { bg1: "#500724", bg2: "#9D174D", accent: "#F472B6", accentSoft: "#FCE7F3", label: "LIFESTYLE" },
  tren: { bg1: "#1E1B4B", bg2: "#4338CA", accent: "#818CF8", accentSoft: "#E0E7FF", label: "TREN" },
  lestari: { bg1: "#052E16", bg2: "#166534", accent: "#34D399", accentSoft: "#D1FAE5", label: "LESTARI" },
  properti: { bg1: "#451A03", bg2: "#92400E", accent: "#F59E0B", accentSoft: "#FEF3C7", label: "PROPERTI" },
  edukasi: { bg1: "#431407", bg2: "#C2410C", accent: "#FB923C", accentSoft: "#FFEDD5", label: "EDUKASI" },
  travel: { bg1: "#0C4A6E", bg2: "#0284C7", accent: "#38BDF8", accentSoft: "#E0F2FE", label: "TRAVEL" },
  food: { bg1: "#451A03", bg2: "#B45309", accent: "#FBBF24", accentSoft: "#FEF3C7", label: "FOOD" },
  homey: { bg1: "#064E3B", bg2: "#059669", accent: "#6EE7B7", accentSoft: "#D1FAE5", label: "HOMEY" },
  sains: { bg1: "#2E1065", bg2: "#6D28D9", accent: "#C084FC", accentSoft: "#F3E8FF", label: "SAINS" },
  umkm: { bg1: "#134E4A", bg2: "#0D9488", accent: "#5EEAD4", accentSoft: "#CCFBF1", label: "UMKM" },
  hype: { bg1: "#4A044E", bg2: "#A21CAF", accent: "#E879F9", accentSoft: "#FAE8FF", label: "HYPE" },
  kolom: { bg1: "#1E293B", bg2: "#475569", accent: "#CBD5E1", accentSoft: "#F1F5F9", label: "KOLOM" },
  cahaya: { bg1: "#134E4A", bg2: "#115E59", accent: "#FDE68A", accentSoft: "#FEF9C3", label: "CAHAYA" },
  podcast: { bg1: "#3B0764", bg2: "#7E22CE", accent: "#D8B4FE", accentSoft: "#F3E8FF", label: "PODCAST" },
  komik: { bg1: "#7C2D12", bg2: "#EA580C", accent: "#FDBA74", accentSoft: "#FFEDD5", label: "KOMIK" },
  store: { bg1: "#172554", bg2: "#2563EB", accent: "#FBBF24", accentSoft: "#DBEAFE", label: "STORE" },
  event: { bg1: "#312E81", bg2: "#6D28D9", accent: "#F472B6", accentSoft: "#EDE9FE", label: "EVENT" },
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildSceneMotif(kind: string, w: number, h: number, seed: number, p: Palette): string {
  const cx = Math.round(w * (0.55 + ((seed % 20) - 10) / 100));
  const cy = Math.round(h * (0.48 + ((seed % 16) - 8) / 100));

  if (kind === "bola") {
    return `
      <ellipse cx="${w * 0.5}" cy="${h * 0.65}" rx="${w * 0.42}" ry="${h * 0.19}" fill="none" stroke="${p.accentSoft}" stroke-opacity="0.22" stroke-width="2.5"/>
      <line x1="${w * 0.5}" y1="${h * 0.44}" x2="${w * 0.5}" y2="${h * 0.88}" stroke="${p.accentSoft}" stroke-opacity="0.24" stroke-width="2"/>
      <circle cx="${w * 0.5}" cy="${h * 0.65}" r="${Math.min(w, h) * 0.14}" fill="none" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${cy - 25}" r="${Math.min(w, h) * 0.06}" fill="${p.accent}" fill-opacity="0.9"/>
      <path d="M ${w * 0.14} ${h * 0.18} L ${w * 0.25} ${h * 0.42} M ${w * 0.86} ${h * 0.18} L ${w * 0.75} ${h * 0.42}" stroke="${p.accentSoft}" stroke-opacity="0.3" stroke-width="18" stroke-linecap="round"/>
    `;
  }

  if (kind === "tekno" || kind === "sains") {
    return `
      <g stroke="${p.accent}" stroke-opacity="0.35" stroke-width="2" fill="none">
        <path d="M 0 ${h * 0.35} H ${w * 0.28} L ${w * 0.36} ${h * 0.5} H ${w * 0.66} L ${w * 0.74} ${h * 0.32} H ${w}"/>
        <path d="M 0 ${h * 0.68} H ${w * 0.22} L ${w * 0.31} ${h * 0.56} H ${w * 0.72} L ${w * 0.82} ${h * 0.74} H ${w}"/>
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.22}" stroke-dasharray="10 8"/>
        <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.12}" fill="${p.accent}" fill-opacity="0.16"/>
      </g>
      <circle cx="${w * 0.36}" cy="${h * 0.5}" r="6" fill="${p.accentSoft}"/>
      <circle cx="${w * 0.66}" cy="${h * 0.5}" r="6" fill="${p.accentSoft}"/>
      <circle cx="${cx}" cy="${cy}" r="10" fill="${p.accent}"/>
    `;
  }

  if (kind === "money") {
    return `
      <g fill="${p.accent}" fill-opacity="0.22">
        <rect x="${w * 0.16}" y="${h * 0.58}" width="${w * 0.08}" height="${h * 0.28}" rx="4"/>
        <rect x="${w * 0.28}" y="${h * 0.48}" width="${w * 0.08}" height="${h * 0.38}" rx="4"/>
        <rect x="${w * 0.40}" y="${h * 0.52}" width="${w * 0.08}" height="${h * 0.34}" rx="4"/>
        <rect x="${w * 0.52}" y="${h * 0.36}" width="${w * 0.08}" height="${h * 0.50}" rx="4"/>
        <rect x="${w * 0.64}" y="${h * 0.29}" width="${w * 0.08}" height="${h * 0.57}" rx="4"/>
        <rect x="${w * 0.76}" y="${h * 0.22}" width="${w * 0.08}" height="${h * 0.64}" rx="4"/>
      </g>
      <path d="M ${w * 0.12} ${h * 0.62} L ${w * 0.32} ${h * 0.45} L ${w * 0.50} ${h * 0.48} L ${w * 0.68} ${h * 0.26} L ${w * 0.86} ${h * 0.19}" fill="none" stroke="${p.accent}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  }

  if (kind === "travel" || kind === "regional" || kind === "lestari") {
    return `
      <circle cx="${w * 0.74}" cy="${h * 0.28}" r="${Math.min(w, h) * 0.11}" fill="${p.accent}" fill-opacity="0.72"/>
      <path d="M 0 ${h * 0.74} Q ${w * 0.22} ${h * 0.42} ${w * 0.48} ${h * 0.65} T ${w} ${h * 0.54} V ${h} H 0 Z" fill="${p.accent}" fill-opacity="0.22"/>
      <path d="M 0 ${h * 0.82} Q ${w * 0.35} ${h * 0.58} ${w * 0.68} ${h * 0.76} T ${w} ${h * 0.72} V ${h} H 0 Z" fill="${p.accentSoft}" fill-opacity="0.16"/>
    `;
  }

  if (kind === "komik") {
    return `
      <g stroke="#ffffff" stroke-opacity="0.45" stroke-width="3">
        <rect x="${w * 0.08}" y="${h * 0.12}" width="${w * 0.4}" height="${h * 0.34}" rx="8" fill="${p.accent}" fill-opacity="0.28"/>
        <rect x="${w * 0.52}" y="${h * 0.12}" width="${w * 0.4}" height="${h * 0.34}" rx="8" fill="#ffffff" fill-opacity="0.12"/>
        <rect x="${w * 0.08}" y="${h * 0.50}" width="${w * 0.84}" height="${h * 0.38}" rx="8" fill="${p.bg1}" fill-opacity="0.4"/>
      </g>
      <circle cx="${w * 0.72}" cy="${h * 0.29}" r="${Math.min(w, h) * 0.09}" fill="${p.accentSoft}" fill-opacity="0.75"/>
    `;
  }

  // Urban / skyline + editorial waves for nasional, megapolitan, properti, otomotif, etc.
  return `
    <g fill="${p.accentSoft}" fill-opacity="0.12">
      <rect x="${w * 0.09}" y="${h * 0.48}" width="${w * 0.09}" height="${h * 0.52}" rx="3"/>
      <rect x="${w * 0.20}" y="${h * 0.34}" width="${w * 0.11}" height="${h * 0.66}" rx="3"/>
      <rect x="${w * 0.33}" y="${h * 0.44}" width="${w * 0.08}" height="${h * 0.56}" rx="3"/>
      <rect x="${w * 0.54}" y="${h * 0.28}" width="${w * 0.13}" height="${h * 0.72}" rx="3"/>
      <rect x="${w * 0.69}" y="${h * 0.41}" width="${w * 0.10}" height="${h * 0.59}" rx="3"/>
      <rect x="${w * 0.81}" y="${h * 0.52}" width="${w * 0.09}" height="${h * 0.48}" rx="3"/>
    </g>
    <path d="M 0 ${h * 0.80} Q ${w * 0.35} ${h * 0.68} ${w * 0.65} ${h * 0.79} T ${w} ${h * 0.72}" fill="none" stroke="${p.accent}" stroke-opacity="0.6" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.min(w, h) * 0.16}" fill="${p.accent}" fill-opacity="0.16"/>
  `;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawKind = (searchParams.get("kind") ?? "nasional").toLowerCase();
  const kind = Object.prototype.hasOwnProperty.call(PALETTES, rawKind) ? rawKind : "nasional";
  const seedRaw = (searchParams.get("seed") ?? "1").slice(0, 32);
  const w = Math.min(1400, Math.max(200, Math.trunc(Number(searchParams.get("w") ?? "800") || 800)));
  const h = Math.min(1000, Math.max(200, Math.trunc(Number(searchParams.get("h") ?? "450") || 450)));

  const palette = PALETTES[kind];
  const seed = hashSeed(`${kind}-${seedRaw}`);
  const angle = 115 + (seed % 45);
  const scene = buildSceneMotif(kind, w, h, seed, palette);
  const badgeW = Math.max(88, palette.label.length * 10 + 26);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Ilustrasi ${palette.label}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(${angle}, 0.5, 0.5)">
      <stop offset="0%" stop-color="${palette.bg1}"/>
      <stop offset="100%" stop-color="${palette.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="75%" cy="25%" r="60%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${palette.bg1}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  ${scene}
  <g transform="translate(22, 22)">
    <rect width="${badgeW}" height="26" rx="4" fill="#000000" fill-opacity="0.48"/>
    <circle cx="14" cy="13" r="4" fill="${palette.accent}"/>
    <text x="25" y="17" fill="#FFFFFF" font-family="Roboto, Arial, sans-serif" font-size="11.5" font-weight="700" letter-spacing="0.8">${palette.label}</text>
  </g>
  <text x="${w - 22}" y="${h - 18}" text-anchor="end" fill="#FFFFFF" fill-opacity="0.48" font-family="Roboto, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2">NGINFOYUK</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
