import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { updateAdminOrderStatus } from "@/lib/courses-repo";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    status?: string;
  } | null;

  const status = body?.status;
  if (status !== "pending" && status !== "paid" && status !== "canceled") {
    return NextResponse.json(
      { error: "Status inválido." },
      { status: 400 }
    );
  }

  const updated = await updateAdminOrderStatus(id, status);
  if (!updated) {
    return NextResponse.json(
      { error: "Pedido não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, status });
}
