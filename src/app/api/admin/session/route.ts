import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getAdminCookieOptions,
  getClearedAdminCookieOptions,
  isAdminAuthenticated,
  isAdminConfigured,
  isDefaultAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    adminConfigured: isAdminConfigured(),
    databaseConfigured: isDatabaseConfigured(),
    uploadConfigured: isDatabaseConfigured(),
    usingDefaultPassword: isDefaultAdminPassword(),
  });
}

export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Login indisponível: configure a variável ADMIN_PASSWORD no servidor.",
      },
      { status: 503 }
    );
  }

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
