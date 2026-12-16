import CategoryCard from "@/components/CategoryCard";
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
      className="relative z-20 -mt-7 sm:-mt-9 pb-14 sm:pb-16"
      aria-labelledby="categorias-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact strip header overlapping bottom edge of Hero */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Escolha sua formação
              </p>
              <h2
                id="categorias-titulo"
                className="text-xl sm:text-2xl font-extrabold text-[var(--text)] tracking-tight"
              >
                Qual nível você procura hoje?
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              <strong className="text-[var(--text)]">{totalCourses}</strong>{" "}
              cursos disponíveis em{" "}
              <strong className="text-[var(--text)]">{categories.length}</strong>{" "}
              categorias
            </p>
          </div>

          {/* Mobile: horizontal snap scroll; Tablet: 2 cols; Desktop: 3 cols */}
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-1 px-1 md:mx-0 md:px-0">
            {categories.map((cat) => (
              <div
                key={cat.slug}
                className="snap-start flex-shrink-0 w-[82%] sm:w-[48%] md:w-auto"
              >
                <CategoryCard category={cat} variant="link" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
