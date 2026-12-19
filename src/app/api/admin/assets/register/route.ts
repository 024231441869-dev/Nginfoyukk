import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  persistCmsToCloud,
  registerBlobAssetInStore,
  syncCmsFromCloud,
} from "@/lib/cms-store";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      name?: unknown;
      mimeType?: unknown;
      sizeBytes?: unknown;
      blobPathname?: unknown;
    };

    if (
      typeof body.blobPathname !== "string" ||
      typeof body.sizeBytes !== "number"
    ) {
      return NextResponse.json(
        { error: "Data registrasi aset blob tidak lengkap." },
        { status: 400 }
      );
    }

    await syncCmsFromCloud();
    const result = registerBlobAssetInStore({
      name: typeof body.name === "string" ? body.name : "Aset Media",
      mimeType: typeof body.mimeType === "string" ? body.mimeType : "video/mp4",
      sizeBytes: body.sizeBytes,
      blobPathname: body.blobPathname,
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await persistCmsToCloud();
    revalidatePublicSite();
    return NextResponse.json({ asset: result }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan metadata aset media." },
      { status: 400 }
    );
  }
}
