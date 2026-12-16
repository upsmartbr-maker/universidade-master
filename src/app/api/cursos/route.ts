import { NextRequest, NextResponse } from "next/server";
import { queryCategoryCourses } from "@/lib/catalog-query";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get("categoria") ?? "";
  const q = searchParams.get("q") ?? "";
  const area = searchParams.get("area") ?? "";
  const time = searchParams.get("time") ?? "";
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const limit = Number.parseInt(searchParams.get("limit") ?? "24", 10) || 24;

  const result = queryCategoryCourses({
    slug,
    q,
    area,
    time,
    page,
    limit,
  });

  if (!result) {
    return NextResponse.json(
      { error: "Categoria não encontrada." },
      { status: 404 }
    );
  }

  return NextResponse.json(result);
}
