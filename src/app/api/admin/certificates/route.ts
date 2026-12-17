import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { listAdminCertificates } from "@/lib/certificates-repo";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "Banco de dados Neon (DATABASE_URL) não configurado.",
        certificates: [],
      },
      { status: 503 }
    );
  }

  const certificates = await listAdminCertificates();
  return NextResponse.json({ certificates });
}
