import {
  findCategory,
  getCoursesForCategory,
  type CategoryConfig,
} from "@/config/categories.config";
import type { Course } from "@/lib/courses-data";

export interface CourseQueryResult {
  items: Course[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  areas: string[];
  durationsOrWorkloads: string[];
}

export function getCategoryFilterOptions(category: CategoryConfig): {
  areas: string[];
  durationsOrWorkloads: string[];
} {
  const all = getCoursesForCategory(category);
  const areas = Array.from(
    new Set(all.map((c) => c.area).filter((v): v is string => Boolean(v)))
  ).sort((a, b) => a.localeCompare(b, "pt-BR"));

  const durationsOrWorkloads = Array.from(
    new Set(
      all
        .map((c) => c.duration || c.workload)
        .filter((v): v is string => Boolean(v))
    )
  ).sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

  return { areas, durationsOrWorkloads };
}

export function queryCategoryCourses(params: {
  slug: string;
  q?: string;
  area?: string;
  time?: string;
  page?: number;
  limit?: number;
}): CourseQueryResult | null {
  const category = findCategory(params.slug);
  if (!category) return null;

  const all = [...getCoursesForCategory(category)].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR")
  );
  const { areas, durationsOrWorkloads } = getCategoryFilterOptions(category);

  const q = params.q?.trim().toLocaleLowerCase("pt-BR") ?? "";
  const area = params.area?.trim() ?? "";
  const time = params.time?.trim() ?? "";

  const filtered = all.filter((course) => {
    if (q && !course.name.toLocaleLowerCase("pt-BR").includes(q)) {
      return false;
    }
    if (area && course.area !== area) {
      return false;
    }
    if (time && (course.duration || course.workload) !== time) {
      return false;
    }
    return true;
  });

  const limit = Math.min(Math.max(params.limit ?? 24, 1), 60);
  const page = Math.max(params.page ?? 1, 1);
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    total: filtered.length,
    page,
    limit,
    hasMore: start + items.length < filtered.length,
    areas,
    durationsOrWorkloads,
  };
}
