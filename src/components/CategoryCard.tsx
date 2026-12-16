import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { CategoryWithCount } from "@/config/categories.config";

interface CategoryCardLinkProps {
  category: CategoryWithCount;
  variant?: "link";
}

interface CategoryCardSelectProps {
  category: CategoryWithCount;
  variant: "select";
  selected: boolean;
  onSelect: () => void;
}

type CategoryCardProps = CategoryCardLinkProps | CategoryCardSelectProps;

export default function CategoryCard(props: CategoryCardProps) {
  const { category } = props;
  const countLabel = `${category.courseCount} ${
    category.courseCount === 1 ? "curso" : "cursos"
  }`;

  if (props.variant === "select") {
    const { selected, onSelect } = props;
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`w-full text-left flex items-start gap-3.5 p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
          selected
            ? "border-[var(--mint-hover)] bg-emerald-50/70 shadow-sm"
            : "border-slate-200 bg-white hover:border-[var(--violet)]/40 hover:bg-slate-50"
        }`}
      >
        <div
          className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            selected
              ? "bg-[var(--bg-dark)] text-[var(--mint)]"
              : "bg-slate-100 text-[var(--violet)]"
          }`}
        >
          <CategoryIcon icon={category.icon} className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-bold text-[var(--text)] leading-snug">
              {category.label}
            </span>
            <span
              className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center border ${
                selected
                  ? "bg-[var(--mint-hover)] border-[var(--mint-hover)] text-white"
                  : "border-slate-300 bg-white"
              }`}
            >
              {selected && <Check className="w-3 h-3" aria-hidden="true" />}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1 line-clamp-1">
            {category.shortDescription}
          </p>
          <span className="inline-block mt-2 text-xs font-semibold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
            {countLabel}
          </span>
        </div>
      </button>
    );
  }

  return (
    <Link
      href={`/cursos/${category.slug}`}
      className="group flex flex-col justify-between bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-[var(--mint-hover)] transition-all duration-200 hover:-translate-y-0.5 h-full"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B1437] to-[#4C1D95] text-[var(--mint)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <CategoryIcon icon={category.icon} className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-[var(--text)] leading-snug group-hover:text-[var(--violet)] transition-colors">
            {category.label}
          </h3>
          <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed line-clamp-2">
            {category.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
          {countLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--violet)] group-hover:translate-x-0.5 transition-transform">
          Ver cursos
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
