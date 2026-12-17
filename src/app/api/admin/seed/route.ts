import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { seedBaseCatalogIntoNeon } from "@/lib/courses-repo";
import { invalidateCatalogCache } from "@/lib/cache-invalidate";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const summary = await seedBaseCatalogIntoNeon();
  invalidateCatalogCache();
  return NextResponse.json(summary);
}
