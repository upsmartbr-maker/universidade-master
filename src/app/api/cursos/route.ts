import { NextRequest, NextResponse } from "next/server";
import { findCategory } from "@/config/categories.config";
import { queryPublicCourses } from "@/lib/courses-repo";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get("categoria") ?? "";
  const category = findCategory(slug);

  if (!category) {
    return NextResponse.json(
      { error: "Categoria não encontrada." },
      { status: 404 }
    );
  }

  const q = searchParams.get("q") ?? "";
  const area = searchParams.get("area") ?? "";
  const time = searchParams.get("time") ?? "";
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const limit = Number.parseInt(searchParams.get("limit") ?? "24", 10) || 24;

  const result = await queryPublicCourses({
    categorySlug: category.slug,
    q,
    area,
    time,
    page,
    limit,
  });

  return NextResponse.json(result);
}
