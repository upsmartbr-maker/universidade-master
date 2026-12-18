import Image from "next/image";
import Link from "next/link";
import { Clock, GraduationCap, ShoppingBag } from "lucide-react";
import { findCategory } from "@/config/categories.config";
import type { PublicCourse } from "@/lib/courses-repo";
import { formatPriceBRL } from "@/lib/slugify";
import ShareCourseButton from "@/components/ShareCourseButton";

export default function CourseCard({
  course,
  fallbackCategoryLabel,
  headingLevel = "h2",
}: {
  course: PublicCourse;
  fallbackCategoryLabel?: string;
  headingLevel?: "h2" | "h3";
}) {
  const category = findCategory(course.categorySlug);
  const categoryLabel =
    fallbackCategoryLabel ?? category?.shortLabel ?? "Curso";
  const productHref = `/cursos/${course.categorySlug}/${course.slug}`;
  const timeInfo = course.duration
    ? `Duração: ${course.duration}`
    : course.workload
    ? `Carga horária: ${course.workload}`
    : null;
  const cover = course.images[0];
  const priceFormatted = formatPriceBRL(course.priceCents);
  const Heading = headingLevel;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between">
      <div>
        <Link
          href={productHref}
          className="group block relative aspect-[16/9] w-full bg-[#0B1437] overflow-hidden"
        >
          {cover ? (
            <>
              <Image
                src={cover.imageUrl}
                alt=""
                fill
                aria-hidden="true"
                sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                className="z-0 object-cover object-center scale-110 blur-xl opacity-45 pointer-events-none select-none"
              />
              <div
                className="absolute inset-0 z-0 bg-[#0B1437]/20 pointer-events-none"
                aria-hidden="true"
              />
              <Image
                src={cover.imageUrl}
                alt={cover.altText || course.name}
                fill
                sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                className="z-10 object-contain object-center group-hover:scale-[1.02] transition-transform duration-300"
              />
            </>
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center text-white p-4">
              <GraduationCap
                className="w-9 h-9 text-[var(--gold)] mb-1.5"
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider text-center">
                {categoryLabel}
              </span>
            </div>
          )}
        </Link>

        <div className="p-5 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold text-[#0B1437] bg-amber-50 border border-amber-200/90 px-2.5 py-0.5 rounded-full">
              {course.area ?? categoryLabel}
            </span>
            {timeInfo && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
                <Clock
                  className="w-3.5 h-3.5 text-[var(--gold-ink)]"
                  aria-hidden="true"
                />
                {timeInfo}
              </span>
            )}
          </div>

          <Link href={productHref}>
            <Heading className="text-base font-bold text-[#0B1437] hover:text-[var(--gold-ink)] leading-snug mb-2 font-sans transition-colors">
              {course.name}
            </Heading>
          </Link>

          {course.shortDescription && (
            <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-2">
              {course.shortDescription}
            </p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
        {priceFormatted && (
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] text-[var(--muted)]">
              Material completo
            </span>
            <span className="text-lg font-extrabold text-[#0B1437]">
              {priceFormatted}
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Link
            href={productHref}
            className="flex-1 min-w-fit inline-flex items-center justify-center gap-1.5 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            Adquira já
          </Link>
          <ShareCourseButton
            title={course.name}
            path={productHref}
            text={course.shortDescription ?? undefined}
          />
        </div>
      </div>
    </article>
  );
}
