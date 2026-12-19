import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "nginfoyuk_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export interface AdminSession {
  username: string;
  exp: number;
}

function getAuthConfig(): {
  username: string;
  password: string;
  secret: string;
} | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!username || !password || !secret || secret.length < 24) {
    return null;
  }
  return { username, password, secret };
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = createHmac("sha256", "nginfoyuk-compare").update(a).digest();
  const hashB = createHmac("sha256", "nginfoyuk-compare").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function isAdminAuthConfigured(): boolean {
  return getAuthConfig() !== null;
}

export function verifyAdminCredentials(
  inputUsername: string,
  inputPassword: string
): { ok: true; username: string } | { ok: false; configured: boolean } {
  const cfg = getAuthConfig();
  if (!cfg) {
    return { ok: false, configured: false };
  }
  const userOk = safeEqualText(inputUsername.trim(), cfg.username);
  const passOk = safeEqualText(inputPassword, cfg.password);
  if (!userOk || !passOk) {
    return { ok: false, configured: true };
  }
  return { ok: true, username: cfg.username };
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createAdminSessionToken(username: string): string {
  const cfg = getAuthConfig();
  if (!cfg) {
    throw new Error("Admin session secret is not configured.");
  }
  const payload = {
    username,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: randomBytes(8).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, cfg.secret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const cfg = getAuthConfig();
  if (!cfg) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64, cfg.secret);
  const bufSig = Buffer.from(sig, "utf8");
  const bufExpected = Buffer.from(expectedSig, "utf8");
  if (bufSig.length !== bufExpected.length || !timingSafeEqual(bufSig, bufExpected)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { username?: unknown; exp?: unknown };
    if (
      typeof parsed.username !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return { username: parsed.username, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
