import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  getVisibleCategories,
  getTotalCatalogCoursesCount,
} from "@/config/categories.config";

export default function CategoriesSection() {
  const categories = getVisibleCategories();
  const totalCourses = getTotalCatalogCoursesCount();

  return (
    <section
      id="categorias"
      className="relative z-20 -mt-7 sm:-mt-8 pb-10 sm:pb-12"
      aria-labelledby="categorias-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden">
          <div className="sr-only">
            <h2 id="categorias-titulo">
              Categorias de formação ({totalCourses} cursos em{" "}
              {categories.length} categorias)
            </h2>
          </div>

          {/* Desktop: sleek horizontal ribbon divided by subtle lines; Mobile: horizontal snap scroll */}
          <div className="flex lg:grid lg:grid-cols-7 overflow-x-auto lg:overflow-visible snap-x snap-mandatory divide-x divide-slate-200/80">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/cursos/${cat.slug}`}
                className="group snap-start flex-shrink-0 w-[44%] sm:w-[28%] lg:w-auto flex flex-col items-center justify-center text-center px-3 py-4 sm:py-5 hover:bg-amber-50/60 transition-colors relative"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#0B1437] text-[#0B1437] group-hover:text-[var(--gold)] flex items-center justify-center transition-colors mb-2.5">
                  <CategoryIcon icon={cat.icon} className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-[#0B1437] leading-tight line-clamp-2">
                  {cat.shortLabel}
                </span>
                <span className="mt-1.5 text-[11px] font-semibold text-[var(--gold-ink)] bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                  {cat.courseCount}{" "}
                  {cat.courseCount === 1 ? "curso" : "cursos"}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-0 h-0.5 bg-[var(--gold)] scale-x-0 group-hover:scale-x-100 transition-transform origin-center"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
