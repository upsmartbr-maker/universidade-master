import { NextRequest, NextResponse } from "next/server";
import { isAutomationAuthenticated } from "@/lib/automation-auth";
import { validateAutomationCoursePayload } from "@/lib/automation-courses";
import { invalidateCatalogCache } from "@/lib/cache-invalidate";
import { upsertCourseByCategoryAndSlug } from "@/lib/courses-repo";
import { isDatabaseConfigured } from "@/lib/db";

const MAX_BULK_ITEMS = 50;

export async function POST(request: NextRequest) {
  if (!isAutomationAuthenticated(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    courses?: unknown;
  } | null;

  if (!body || !Array.isArray(body.courses)) {
    return NextResponse.json(
      { error: 'Payload inválido. Envie { "courses": [...] }.' },
      { status: 400 }
    );
  }

  if (body.courses.length === 0) {
    return NextResponse.json(
      { error: "O array 'courses' não pode estar vazio." },
      { status: 400 }
    );
  }

  if (body.courses.length > MAX_BULK_ITEMS) {
    return NextResponse.json(
      { error: `Limite máximo de ${MAX_BULK_ITEMS} cursos por chamada.` },
      { status: 400 }
    );
  }

  let created = 0;
  let updated = 0;
  let failed = 0;
  const results: Array<Record<string, unknown>> = [];

  for (let i = 0; i < body.courses.length; i += 1) {
    const rawItem = body.courses[i];
    const validated = validateAutomationCoursePayload(rawItem);

    if (!validated.ok) {
      failed += 1;
      results.push({
        index: i,
        status: "error",
        error: validated.error,
        ...(validated.validCategorySlugs
          ? { validCategorySlugs: validated.validCategorySlugs }
          : {}),
      });
      continue;
    }

    try {
      const { course, action } = await upsertCourseByCategoryAndSlug(
        validated.data
      );
      if (action === "created") created += 1;
      else updated += 1;

      results.push({
        index: i,
        status: action,
        id: course.id,
        name: course.name,
        categorySlug: course.categorySlug,
        slug: course.slug,
        publicUrl: `/cursos/${course.categorySlug}/${course.slug}`,
      });
    } catch (err) {
      failed += 1;
      results.push({
        index: i,
        status: "error",
        name: validated.data.name,
        error:
          err instanceof Error
            ? err.message
            : "Erro interno ao processar o curso.",
      });
    }
  }

  if (created > 0 || updated > 0) {
    invalidateCatalogCache();
  }

  return NextResponse.json({
    summary: {
      total: body.courses.length,
      created,
      updated,
      failed,
    },
    results,
  });
}
