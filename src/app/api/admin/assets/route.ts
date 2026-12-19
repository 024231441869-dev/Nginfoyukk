import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import { getCloudflareCmsKv } from "@/lib/cloudflare-kv";
import {
  deleteAdminAsset,
  listAdminAssetMetas,
  persistCmsToCloud,
  saveAdminAssetFromBuffer,
  syncCmsFromCloud,
} from "@/lib/cms-store";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  await syncCmsFromCloud();
  return NextResponse.json(
    { assets: listAdminAssetMetas() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const customName = formData.get("name");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Pilih file gambar atau video dari perangkat Anda." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const name =
      typeof customName === "string" && customName.trim().length > 0
        ? customName.trim()
        : file.name || "Aset Media";

    await syncCmsFromCloud();
    const cfKv = await getCloudflareCmsKv();
    const result = saveAdminAssetFromBuffer({
      name,
      fileName: file.name,
      clientMime: file.type,
      buffer,
      skipBase64: Boolean(cfKv),
    });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    if (cfKv) {
      await cfKv.put(`nginfoyuk:asset:${result.id}`, arrayBuffer);
    }

    await persistCmsToCloud();
    revalidatePublicSite();
    return NextResponse.json({ asset: result }, { status: 201 });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "";
    return NextResponse.json(
      {
        error: detail
          ? `Gagal memproses unggahan aset media: ${detail}`
          : "Gagal memproses unggahan aset media.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = new URL(req.url).searchParams.get("id")?.trim() ?? "";
  if (!id || !/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
    return NextResponse.json({ error: "ID aset tidak valid." }, { status: 400 });
  }

  await syncCmsFromCloud();
  const removed = deleteAdminAsset(id);
  if (!removed) {
    return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }

  const cfKv = await getCloudflareCmsKv();
  if (cfKv) {
    await cfKv.delete(`nginfoyuk:asset:${id}`).catch(() => {});
  }

  await persistCmsToCloud();
  revalidatePublicSite();
  return NextResponse.json({ ok: true, id }, { status: 200 });
}
