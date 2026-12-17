import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getAdminCookieOptions,
  getClearedAdminCookieOptions,
  isAdminAuthenticated,
  isDefaultAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    databaseConfigured: isDatabaseConfigured(),
    blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
    usingDefaultPassword: isDefaultAdminPassword(),
  });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    password?: string;
  } | null;

  const password = body?.password ?? "";
  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { error: "Senha incorreta. Tente novamente." },
      { status: 401 }
    );
  }

  const token = createAdminSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getAdminCookieOptions(token));
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getClearedAdminCookieOptions());
  return response;
}
