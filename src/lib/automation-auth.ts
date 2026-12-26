import crypto from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * Verifies "Authorization: Bearer <AUTOMATION_API_KEY>" using a
 * constant-time comparison. If AUTOMATION_API_KEY is missing or empty,
 * automation stays disabled (always returns false).
 */
export function isAutomationConfigured(): boolean {
  return Boolean(process.env.AUTOMATION_API_KEY?.trim());
}

export function isAutomationAuthenticated(request: NextRequest): boolean {
  const configuredKey = process.env.AUTOMATION_API_KEY?.trim();
  if (!configuredKey) return false;

  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const providedKey = match?.[1]?.trim();
  if (!providedKey) return false;

  const expected = Buffer.from(configuredKey, "utf8");
  const actual = Buffer.from(providedKey, "utf8");
  if (expected.length !== actual.length) return false;

  return crypto.timingSafeEqual(expected, actual);
}
