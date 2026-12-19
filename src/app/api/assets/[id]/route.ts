import { get as getBlob, head as headBlob } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareCmsKv } from "@/lib/cloudflare-kv";
import { getAdminAssetById, syncCmsFromCloud } from "@/lib/cms-store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await syncCmsFromCloud();
  const { id } = await context.params;
  const asset = getAdminAssetById(id);
  if (!asset) {
    return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
  }

  const rangeHeader = req.headers.get("range");

  if (asset.blobPathname) {
    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (token && rangeHeader) {
      try {
        const meta = await headBlob(asset.blobPathname);
        const upstream = await fetch(meta.url, {
          headers: {
            Authorization: `Bearer ${token}`,
            Range: rangeHeader,
          },
          cache: "no-store",
        });
        if (upstream.ok || upstream.status === 206) {
          const headers = new Headers({
            "Content-Type": asset.mimeType,
            "Accept-Ranges": "bytes",
            "Content-Disposition": `inline; filename="${asset.id}"`,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=31536000, immutable",
          });
          const contentRange = upstream.headers.get("content-range");
          const contentLength = upstream.headers.get("content-length");
          if (contentRange) headers.set("Content-Range", contentRange);
          if (contentLength) headers.set("Content-Length", contentLength);
          return new NextResponse(upstream.body, {
            status: upstream.status,
            headers,
          });
        }
      } catch {
        // Fall through to getBlob() full stream
      }
    }

    const blobRes = await getBlob(asset.blobPathname, { access: "private" });
    if (!blobRes || blobRes.statusCode !== 200 || !blobRes.stream) {
      return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
    }
    return new NextResponse(blobRes.stream, {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(blobRes.blob.size),
        "Accept-Ranges": "bytes",
        "Content-Disposition": `inline; filename="${asset.id}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  let buffer: Buffer | null = null;
  if (asset.dataBase64) {
    buffer = Buffer.from(asset.dataBase64, "base64");
  } else {
    const cfKv = await getCloudflareCmsKv();
    if (cfKv) {
      const ab = await cfKv.get(`nginfoyuk:asset:${asset.id}`, "arrayBuffer");
      if (ab) {
        buffer = Buffer.from(ab);
      }
    }
  }

  if (!buffer) {
    return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
  }
  const total = buffer.length;

  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const [startRaw, endRaw] = rangeHeader.replace("bytes=", "").split("-");
    const start = Math.max(0, Number.parseInt(startRaw || "0", 10) || 0);
    const end = endRaw
      ? Math.min(total - 1, Number.parseInt(endRaw, 10) || total - 1)
      : total - 1;

    if (start <= end && start < total) {
      const chunk = buffer.subarray(start, end + 1);
      return new NextResponse(chunk, {
        status: 206,
        headers: {
          "Content-Type": asset.mimeType,
          "Content-Length": String(chunk.length),
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Accept-Ranges": "bytes",
          "Content-Disposition": `inline; filename="${asset.id}"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  }

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(total),
      "Accept-Ranges": "bytes",
      "Content-Disposition": `inline; filename="${asset.id}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
