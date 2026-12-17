import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CourseDirectory from "@/components/CourseDirectory";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CATEGORIES_CONFIG, findCategory } from "@/config/categories.config";
import {
  getPublicCategoriesWithCounts,
  queryPublicCourses,
} from "@/lib/courses-repo";
import { siteConfig } from "@/config/site.config";

export function generateStaticParams() {
  return CATEGORIES_CONFIG.map((cat) => ({
    categoria: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const cat = findCategory(categoria);

  if (!cat) {
    return {
      title: "Categoria não encontrada",
    };
  }

  const query = await queryPublicCourses({
    categorySlug: cat.slug,
    page: 1,
    limit: 1,
  });
  const countText = query.total > 0 ? ` (${query.total} cursos)` : "";

  return {
    title: `${cat.label}${countText}`,
    description: `${cat.shortDescription} Confira os cursos disponíveis em ${cat.label} na ${siteConfig.name}.`,
    openGraph: {
      title: `${cat.label} | ${siteConfig.name}`,
      description: cat.shortDescription,
      url: `${siteConfig.siteUrl}/cursos/${cat.slug}`,
      type: "website",
    },
  };
}

async function CategoryCoursesContent({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const cat = findCategory(categoria);

  if (!cat) {
    notFound();
  }

  const [initial, categories] = await Promise.all([
    queryPublicCourses({
      categorySlug: cat.slug,
      page: 1,
      limit: 24,
    }),
    getPublicCategoriesWithCounts(),
  ]);

  return (
    <>
      <Header categories={categories} />
      <main className="min-h-[70vh] bg-[var(--surface)]">
        {/* Category Header */}
        <section className="bg-gradient-to-br from-[#0B1437] via-[#0F1E4D] to-[#132559] text-white py-10 sm:py-14 border-b-4 border-[var(--gold)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/#categorias"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-[var(--gold-light)] transition-colors mb-5"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar para todas as categorias
            </Link>

            <div className="flex items-start gap-4">
              <div className="hidden sm:flex w-13 h-13 rounded-xl bg-white/10 border border-[var(--gold)]/40 items-center justify-center text-[var(--gold)] flex-shrink-0">
                <CategoryIcon icon={cat.icon} className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-light)] mb-1">
                  {siteConfig.tagline}
                </p>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-serif-display">
                  {cat.label}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl">
                  {cat.shortDescription}
                </p>
                {initial.total > 0 && (
                  <p className="mt-3 inline-block text-xs font-bold bg-[var(--gold)] text-[#0B1437] px-3 py-1 rounded-full">
                    {initial.total}{" "}
                    {initial.total === 1
                      ? "curso disponível"
                      : "cursos disponíveis"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Course Directory */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <CourseDirectory
            categorySlug={cat.slug}
            categoryLabel={cat.label}
            initialItems={initial.items}
            initialTotal={initial.total}
            initialHasMore={initial.hasMore}
            areas={initial.areas}
            durationsOrWorkloads={initial.durationsOrWorkloads}
            totalCategoryCount={initial.total}
          />
        </section>
      </main>
      <Footer categories={categories} />
    </>
  );
}

export default function CategoryCoursesPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--surface)] flex items-center justify-center text-sm text-[var(--muted)]">
          Carregando cursos da categoria...
        </div>
      }
    >
      <CategoryCoursesContent params={params} />
    </Suspense>
  );
}
