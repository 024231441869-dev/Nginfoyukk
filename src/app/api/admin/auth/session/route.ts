import { NextResponse } from "next/server";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { authenticated: false, configured: isAdminAuthConfigured() },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { authenticated: true, username: session.username, exp: session.exp },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
