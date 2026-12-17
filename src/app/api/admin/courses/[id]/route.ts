import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  deleteAdminCourse,
  updateAdminCourse,
  type UpsertCourseInput,
} from "@/lib/courses-repo";
import { invalidateCatalogCache } from "@/lib/cache-invalidate";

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
  const body = (await request.json().catch(() => null)) as
    | Partial<UpsertCourseInput>
    | null;

  if (!body?.name?.trim() || !body?.categorySlug?.trim()) {
    return NextResponse.json(
      { error: "Nome do curso e categoria são obrigatórios." },
      { status: 400 }
    );
  }

  const course = await updateAdminCourse(id, {
    categorySlug: body.categorySlug.trim(),
    name: body.name.trim(),
    shortDescription: body.shortDescription ?? "",
    longDescription: body.longDescription ?? "",
    duration: body.duration ?? null,
    workload: body.workload ?? null,
    area: body.area ?? null,
    priceCents:
      typeof body.priceCents === "number" && Number.isFinite(body.priceCents)
        ? Math.max(0, Math.round(body.priceCents))
        : null,
    downloadUrl: body.downloadUrl ?? null,
    isForSale: Boolean(body.isForSale),
    status: body.status === "inativo" ? "inativo" : "ativo",
    images: Array.isArray(body.images) ? body.images : [],
  });

  if (!course) {
    return NextResponse.json(
      { error: "Curso não encontrado." },
      { status: 404 }
    );
  }

  invalidateCatalogCache();
  return NextResponse.json({ course });
}

export async function DELETE(
  _request: NextRequest,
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
  try {
    const ok = await deleteAdminCourse(id);
    if (!ok) {
      return NextResponse.json(
        { error: "Curso não encontrado." },
        { status: 404 }
      );
    }
    invalidateCatalogCache();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "Não é possível excluir um curso que já possui pedidos vinculados. Inative-o em vez de excluir.",
      },
      { status: 409 }
    );
  }
}
