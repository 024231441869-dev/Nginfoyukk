import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
  "video/x-msvideo",
  "video/ogg",
  "video/mpeg",
  "video/3gpp",
  "video/x-flv",
  "video/x-ms-wmv",
  "video/x-m4v",
  "application/octet-stream",
];

export async function GET() {
  return NextResponse.json(
    { available: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return NextResponse.json(
      { fallback: true, error: "Vercel Blob belum dikonfigurasi." },
      { status: 501 }
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  if (body.type === "blob.generate-client-token") {
    const auth = await requireAdminApi();
    if (!auth.ok) return auth.response;
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("media/")) {
          throw new Error("Pathname harus diawali media/.");
        }
        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          maximumSizeInBytes: 100 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // Metadata registration happens explicitly via /api/admin/assets/register
      },
    });
    return NextResponse.json(jsonResponse);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat token unggahan." },
      { status: 400 }
    );
  }
}
