import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = consumeRateLimit(`admin-login:${ip}`, { limit: 5, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi sebentar." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rl.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > 2048) {
    return NextResponse.json({ error: "Payload terlalu besar." }, { status: 413 });
  }

  try {
    const body = (await req.json()) as { username?: unknown; password?: unknown };
    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    const check = verifyAdminCredentials(username, password);
    if (!check.ok) {
      if (!check.configured) {
        return NextResponse.json(
          { error: "Konfigurasi kredensial admin server belum tersedia." },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }
      return NextResponse.json(
        { error: "Nama pengguna atau kata sandi admin salah." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const token = createAdminSessionToken(check.username);
    const res = NextResponse.json(
      { ok: true, username: check.username },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    const isSecure =
      process.env.VERCEL === "1" ||
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Permintaan login tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
