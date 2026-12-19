import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { AdminSession, getAdminSession } from "@/lib/admin-auth";

export async function requireAdminApi(): Promise<
  { ok: true; session: AdminSession } | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Autentikasi admin diperlukan." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  return { ok: true, session };
}

export function revalidatePublicSite(): void {
  try {
    revalidateTag("cms", { expire: 0 });
  } catch {
    // ignore outside request cache scope
  }
  try {
    revalidatePath("/", "layout");
  } catch {
    // ignore outside request scope
  }
}
