import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  createAdminCourse,
  listAdminCourses,
  type UpsertCourseInput,
} from "@/lib/courses-repo";
import { invalidateCatalogCache } from "@/lib/cache-invalidate";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "Banco de dados Neon (DATABASE_URL) ainda não configurado.",
        courses: [],
      },
      { status: 503 }
    );
  }

  const courses = await listAdminCourses();
  return NextResponse.json({ courses });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | Partial<UpsertCourseInput>
    | null;

  if (!body?.name?.trim() || !body?.categorySlug?.trim()) {
    return NextResponse.json(
      { error: "Nome do curso e categoria são obrigatórios." },
      { status: 400 }
    );
  }

  const course = await createAdminCourse({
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

  invalidateCatalogCache();
  return NextResponse.json({ course }, { status: 201 });
}
