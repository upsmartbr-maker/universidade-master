import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ume_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

function getSessionSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const pwd = getAdminPassword();
  return pwd ? `${pwd}-ume-session-key` : null;
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null;
}

export function isDefaultAdminPassword(): boolean {
  return false;
}

export function verifyAdminPassword(input: string): boolean {
  const configured = getAdminPassword();
  if (!configured) return false;
  const expected = Buffer.from(configured, "utf8");
  const actual = Buffer.from(input, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function signPayload(payload: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function createAdminSessionToken(): string {
  if (!isAdminConfigured()) {
    throw new Error("ADMIN_PASSWORD não configurada no servidor.");
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${exp}.${crypto.randomBytes(12).toString("hex")}`;
  const sig = signPayload(payload);
  if (!sig) {
    throw new Error("ADMIN_SESSION_SECRET não configurada no servidor.");
  }
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || !isAdminConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expectedSig = signPayload(`${expStr}.${nonce}`);
  if (!expectedSig) return false;
  const actualBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function getAdminCookieOptions(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function getClearedAdminCookieOptions() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
