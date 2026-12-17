import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { CategoryWithCount } from "@/config/categories.config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

export default function CategoriesSection({
  categories,
}: {
  categories: CategoryWithCount[];
}) {
  const totalCourses = categories.reduce((sum, c) => sum + c.courseCount, 0);
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de saber quais cursos e apostilas estão disponíveis na ${siteConfig.name}.`
  );

  if (categories.length === 0) {
    return (
      <section
        id="categorias"
        className="relative z-20 -mt-7 sm:-mt-8 pb-10 sm:pb-12"
        aria-labelledby="categorias-titulo"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2
                id="categorias-titulo"
                className="font-serif-display text-lg sm:text-xl font-bold text-[#0B1437]"
              >
                Cursos e Apostilas Digitais
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                Estamos atualizando os cursos disponíveis para aquisição direta.
                Fale com nossa equipe para consultar disponibilidade imediata.
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex-shrink-0 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Consultar no WhatsApp
            </a>
          </div>
        </div>
      </section>
    );
  }

  if (categories.length < 4) {
    return (
      <section
        id="categorias"
        className="relative z-20 -mt-7 sm:-mt-8 pb-8 sm:pb-10"
        aria-labelledby="categorias-titulo"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 px-5 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h2
                id="categorias-titulo"
                className="font-serif-display text-base sm:text-lg font-bold text-[#0B1437]"
              >
                Categorias com Cursos Disponíveis
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {totalCourses}{" "}
                {totalCourses === 1
                  ? "curso liberado para aquisição imediata"
                  : "cursos liberados para aquisição imediata"}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/cursos/${cat.slug}`}
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-amber-50 hover:border-[var(--gold)] px-4 py-2.5 transition-colors"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#0B1437] text-[var(--gold)] flex items-center justify-center flex-shrink-0">
                    <CategoryIcon icon={cat.icon} className="w-4 h-4" />
                  </span>
                  <span className="text-left">
                    <span className="block text-xs sm:text-sm font-bold text-[#0B1437] leading-tight">
                      {cat.shortLabel}
                    </span>
                    <span className="block text-[11px] font-semibold text-[var(--gold-ink)]">
                      {cat.courseCount}{" "}
                      {cat.courseCount === 1 ? "curso" : "cursos"}
                    </span>
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B1437] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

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

          <div
            className="flex lg:grid overflow-x-auto lg:overflow-visible snap-x snap-mandatory divide-x divide-slate-200/80"
            style={{
              gridTemplateColumns: `repeat(${categories.length}, minmax(0, 1fr))`,
            }}
          >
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
