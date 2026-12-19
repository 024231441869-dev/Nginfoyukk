import { upload } from "@vercel/blob/client";
import type { AdminMediaAssetMeta } from "@/types/cms";

const VIDEO_EXTENSIONS = new Set([
  "mp4",
  "m4v",
  "mov",
  "webm",
  "mkv",
  "avi",
  "ogv",
  "ogg",
  "flv",
  "wmv",
  "asf",
  "3gp",
  "3g2",
  "mpeg",
  "mpg",
  "ts",
  "mts",
  "m2ts",
  "vob",
  "mxf",
]);

export function isVideoFile(file: File): boolean {
  if (file.type.startsWith("video/")) return true;
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  return VIDEO_EXTENSIONS.has(ext);
}

export async function prepareAssetUploadFile(
  file: File,
  expectedKind: "image" | "video" | "any" = "any"
): Promise<File> {
  const isVid = isVideoFile(file);

  if (expectedKind === "video" && !isVid) {
    throw new Error("Pilih file video dalam format apa pun (MP4, WebM, MOV, MKV, AVI, dll).");
  }

  if (isVid) {
    if (expectedKind === "image") {
      throw new Error("Slot ini hanya menerima file gambar (JPG, PNG, WebP, GIF).");
    }
    if (file.size > 100 * 1024 * 1024) {
      throw new Error("Ukuran video maksimal 100 MB.");
    }
    return file;
  }

  const allowedImages = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedImages.includes(file.type)) {
    throw new Error(
      "Format file tidak didukung. Gunakan gambar (JPG, PNG, WebP, GIF) atau video (MP4, WebM, MOV, MKV, AVI, dll)."
    );
  }

  if (file.type === "image/gif" || file.size <= 450 * 1024) {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error("Ukuran GIF maksimal 2 MB.");
    }
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const targetMime = file.type === "image/png" ? "image/png" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, targetMime, 0.85)
  );
  if (!blob) return file;

  const baseName = file.name.replace(/\.[^.]+$/, "") || "aset-nginfoyuk";
  const ext = targetMime === "image/png" ? "png" : "webp";
  return new File([blob], `${baseName}.${ext}`, { type: targetMime });
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    if (res.status === 413 || text.toLowerCase().includes("request entity too large")) {
      throw new Error(
        "Ukuran file melebihi batas unggahan langsung server (4,5 MB). Aktifkan Vercel Blob atau perkecil ukuran file."
      );
    }
    throw new Error(text.trim().slice(0, 140) || `Server mengembalikan status ${res.status}.`);
  }
}

export function formatDurationSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "00:00";
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Reads the duration of a local video File using an offscreen `<video>` element.
 * Returns a formatted string (`MM:SS` or `H:MM:SS`), or `null` if unavailable.
 */
export function readVideoDurationLabel(file: File): Promise<string | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let settled = false;
    const finish = (val: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      resolve(val);
    };

    const timer = setTimeout(() => finish(null), 5000);
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish(formatDurationSeconds(video.duration));
      } else {
        finish(null);
      }
    };
    video.onerror = () => finish(null);
    video.src = url;
  });
}

export async function uploadAdminAssetFile(
  file: File,
  customName?: string,
  expectedKind: "image" | "video" | "any" = "any"
): Promise<AdminMediaAssetMeta> {
  const prepared = await prepareAssetUploadFile(file, expectedKind);
  const displayName = (customName ?? "").trim() || file.name;
  const safeName =
    prepared.name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) ||
    "media-asset";

  let blobAvailable = false;
  try {
    const probe = await fetch("/api/admin/assets/blob", { cache: "no-store" });
    if (probe.ok) {
      const probeJson = (await probe.json()) as { available?: boolean };
      blobAvailable = Boolean(probeJson.available);
    }
  } catch {
    blobAvailable = false;
  }

  if (blobAvailable) {
    try {
      const blob = await upload(`media/${safeName}`, prepared, {
        access: "private",
        handleUploadUrl: "/api/admin/assets/blob",
        multipart: prepared.size > 4 * 1024 * 1024,
      });

      const regRes = await fetch("/api/admin/assets/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: displayName,
          mimeType: prepared.type || file.type || "video/mp4",
          sizeBytes: prepared.size,
          blobPathname: blob.pathname,
        }),
      });
      const regJson = await parseJsonSafe<{ asset?: AdminMediaAssetMeta; error?: string }>(regRes);
      if (!regRes.ok || !regJson.asset) {
        throw new Error(regJson.error ?? "Gagal mendaftarkan aset media.");
      }
      return regJson.asset;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err ?? "");
      const isBlobUnavailable =
        msg.includes("Vercel Blob belum dikonfigurasi") ||
        msg.includes("Failed to retrieve the client token") ||
        msg.includes("501");
      if (!isBlobUnavailable) {
        throw err;
      }
    }
  }

  const fd = new FormData();
  fd.append("file", prepared);
  fd.append("name", displayName);

  const res = await fetch("/api/admin/assets", { method: "POST", body: fd });
  const json = await parseJsonSafe<{ asset?: AdminMediaAssetMeta; error?: string }>(res);
  if (!res.ok || !json.asset) {
    throw new Error(json.error ?? "Gagal mengunggah aset media.");
  }
  return json.asset;
}
