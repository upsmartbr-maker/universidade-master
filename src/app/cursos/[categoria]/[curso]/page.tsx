import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGallery from "@/components/ProductGallery";
import ProductCheckoutBox from "@/components/ProductCheckoutBox";
import { findCategory } from "@/config/categories.config";
import {
  getPublicCategoriesWithCounts,
  getPublicCourseBySlug,
} from "@/lib/courses-repo";
import { siteConfig } from "@/config/site.config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; curso: string }>;
}): Promise<Metadata> {
  const { categoria, curso } = await params;
  const cat = findCategory(categoria);
  const course = cat ? await getPublicCourseBySlug(cat.slug, curso) : null;

  if (!cat || !course) {
    return { title: "Curso não encontrado" };
  }

  return {
    title: course.name,
    description:
      course.shortDescription ||
      `${course.name} na categoria ${cat.label} — ${siteConfig.name}.`,
    openGraph: {
      title: `${course.name} | ${siteConfig.name}`,
      description: course.shortDescription || cat.shortDescription,
      images: course.images[0]?.imageUrl
        ? [{ url: course.images[0].imageUrl }]
        : undefined,
    },
  };
}

async function CourseProductContent({
  params,
}: {
  params: Promise<{ categoria: string; curso: string }>;
}) {
  const { categoria, curso } = await params;
  const cat = findCategory(categoria);
  if (!cat) notFound();

  const [course, categories] = await Promise.all([
    getPublicCourseBySlug(cat.slug, curso),
    getPublicCategoriesWithCounts(),
  ]);

  if (!course) {
    notFound();
  }

  const timeInfo = course.duration
    ? `Duração estimada: ${course.duration}`
    : course.workload
    ? `Carga horária: ${course.workload}`
    : null;

  return (
    <>
      <Header categories={categories} />
      <main className="min-h-[75vh] bg-[var(--surface)] py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href={`/cursos/${cat.slug}`}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--muted)] hover:text-[#0B1437] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Voltar para {cat.label}
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Gallery + Descriptions */}
            <div className="lg:col-span-7 space-y-6">
              <ProductGallery images={course.images} courseName={course.name} />

              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5">
                {course.shortDescription && (
                  <div className="pb-4 border-b border-slate-100">
                    <h2 className="font-serif-display text-lg font-bold text-[#0B1437] mb-2">
                      Resumo do material
                    </h2>
                    <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
                      {course.shortDescription}
                    </p>
                  </div>
                )}

                <div>
                  <h2 className="font-serif-display text-lg font-bold text-[#0B1437] mb-3">
                    Conteúdo completo e detalhes
                  </h2>
                  {course.longDescription ? (
                    <div className="text-sm sm:text-base text-[var(--muted)] leading-relaxed whitespace-pre-line">
                      {course.longDescription}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--muted)]">
                      Apostila digital completa voltada à formação em{" "}
                      <strong className="text-[#0B1437]">{course.name}</strong>.
                      Em caso de dúvidas sobre o conteúdo programático, fale com
                      nossa equipe pelo WhatsApp.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Checkout Box */}
            <div className="lg:col-span-5">
              <ProductCheckoutBox
                courseId={course.id}
                courseName={course.name}
                coursePath={`/cursos/${cat.slug}/${course.slug}`}
                categoryLabel={cat.label}
                priceCents={course.priceCents}
                timeInfo={timeInfo}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer categories={categories} />
    </>
  );
}

export default function CourseProductPage({
  params,
}: {
  params: Promise<{ categoria: string; curso: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--surface)] flex items-center justify-center text-sm text-[var(--muted)]">
          Carregando detalhes do curso...
        </div>
      }
    >
      <CourseProductContent params={params} />
    </Suspense>
  );
}
