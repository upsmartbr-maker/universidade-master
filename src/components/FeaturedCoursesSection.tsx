import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import type { PublicCourse } from "@/lib/courses-repo";

export default function FeaturedCoursesSection({
  courses,
  totalCourses,
}: {
  courses: PublicCourse[];
  totalCourses: number;
}) {
  if (courses.length === 0) {
    return null;
  }

  const gridClass =
    courses.length === 1
      ? "grid-cols-1 max-w-lg mx-auto"
      : courses.length === 2
      ? "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="cursos-destaque"
      className="pb-12 sm:pb-16 bg-[var(--surface)]"
      aria-labelledby="cursos-destaque-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[var(--gold-ink)] bg-amber-50 border border-amber-200 px-3 py-1 rounded-full mb-2">
              Vitrine de Cursos
            </span>
            <h2
              id="cursos-destaque-titulo"
              className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0B1437]"
            >
              Cursos e Apostilas Disponíveis
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              Selecione um curso abaixo para ver os detalhes do material e
              garantir seu acesso.
            </p>
          </div>

          {totalCourses > courses.length && (
            <Link
              href="/#trilhas"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0B1437] hover:text-[var(--gold-ink)] transition-colors flex-shrink-0"
            >
              Ver todas as formações ({totalCourses})
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className={`grid ${gridClass} gap-6`}>
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              headingLevel="h3"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
