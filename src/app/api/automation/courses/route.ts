import { NextRequest, NextResponse } from "next/server";
import { isAutomationAuthenticated } from "@/lib/automation-auth";
import { validateAutomationCoursePayload } from "@/lib/automation-courses";
import { invalidateCatalogCache } from "@/lib/cache-invalidate";
import {
  listAdminCourses,
  upsertCourseByCategoryAndSlug,
} from "@/lib/courses-repo";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET(request: NextRequest) {
  if (!isAutomationAuthenticated(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const courses = await listAdminCourses();
  return NextResponse.json({
    total: courses.length,
    courses: courses.map((course) => ({
      ...course,
      publicUrl: `/cursos/${course.categorySlug}/${course.slug}`,
    })),
  });
}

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

  const rawBody = await request.json().catch(() => null);
  const validated = validateAutomationCoursePayload(rawBody);
  if (!validated.ok) {
    return NextResponse.json(
      {
        error: validated.error,
        ...(validated.validCategorySlugs
          ? { validCategorySlugs: validated.validCategorySlugs }
          : {}),
      },
      { status: 400 }
    );
  }

  const { course, action } = await upsertCourseByCategoryAndSlug(
    validated.data
  );
  invalidateCatalogCache();

  return NextResponse.json(
    {
      action,
      publicUrl: `/cursos/${course.categorySlug}/${course.slug}`,
      course,
    },
    { status: action === "created" ? 201 : 200 }
  );
}
