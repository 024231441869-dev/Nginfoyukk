import { get as getBlob, head as headBlob } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareCmsKv } from "@/lib/cloudflare-kv";
import { getAdminAssetById, syncCmsFromCloud } from "@/lib/cms-store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
    return NextResponse.json({ error: "ID aset tidak valid." }, { status: 400 });
  }

  let asset = getAdminAssetById(id);
  if (!asset) {
    await syncCmsFromCloud();
    asset = getAdminAssetById(id);
  }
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

  const MAX_RANGE_CHUNK = 4 * 1024 * 1024;
  const buildAssetHeaders = (extra?: Record<string, string>) => ({
    "Content-Type": asset.mimeType,
    "Accept-Ranges": "bytes",
    "Content-Disposition": `inline; filename="${asset.id}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
    ...(extra ?? {}),
  });

  if (!asset.dataBase64) {
    const cfKv = await getCloudflareCmsKv();
    if (cfKv) {
      if (!rangeHeader || !rangeHeader.startsWith("bytes=")) {
        const stream = await cfKv.get(`nginfoyuk:asset:${asset.id}`, "stream");
        if (!stream) {
          return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
        }
        return new NextResponse(stream, {
          status: 200,
          headers: buildAssetHeaders(
            asset.sizeBytes > 0 ? { "Content-Length": String(asset.sizeBytes) } : undefined
          ),
        });
      }

      const ab = await cfKv.get(`nginfoyuk:asset:${asset.id}`, "arrayBuffer");
      if (!ab) {
        return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
      }
      const total = ab.byteLength;
      const [startRaw, endRaw] = rangeHeader.replace("bytes=", "").split("-");
      const start = Math.max(0, Number.parseInt(startRaw || "0", 10) || 0);
      const requestedEnd = endRaw
        ? Math.min(total - 1, Number.parseInt(endRaw, 10) || total - 1)
        : total - 1;
      const end = Math.min(requestedEnd, start + MAX_RANGE_CHUNK - 1, total - 1);

      if (start <= end && start < total) {
        const chunk = new Uint8Array(ab, start, end - start + 1);
        return new NextResponse(chunk, {
          status: 206,
          headers: buildAssetHeaders({
            "Content-Length": String(chunk.byteLength),
            "Content-Range": `bytes ${start}-${end}/${total}`,
          }),
        });
      }

      return new NextResponse(new Uint8Array(ab), {
        status: 200,
        headers: buildAssetHeaders({ "Content-Length": String(total) }),
      });
    }
    return NextResponse.json({ error: "Aset media tidak ditemukan." }, { status: 404 });
  }

  const buffer = Buffer.from(asset.dataBase64, "base64");
  const total = buffer.length;

  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const [startRaw, endRaw] = rangeHeader.replace("bytes=", "").split("-");
    const start = Math.max(0, Number.parseInt(startRaw || "0", 10) || 0);
    const end = endRaw
      ? Math.min(total - 1, Number.parseInt(endRaw, 10) || total - 1)
      : total - 1;

    if (start <= end && start < total) {
      const chunk = new Uint8Array(buffer.buffer, buffer.byteOffset + start, end - start + 1);
      return new NextResponse(chunk, {
        status: 206,
        headers: buildAssetHeaders({
          "Content-Length": String(chunk.byteLength),
          "Content-Range": `bytes ${start}-${end}/${total}`,
        }),
      });
    }
  }

  return new NextResponse(new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength), {
    status: 200,
    headers: buildAssetHeaders({ "Content-Length": String(total) }),
  });
}
