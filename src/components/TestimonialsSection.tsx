import { Quote } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";

export default function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) {
    return null;
  }

  return (
    <section
      id="depoimentos"
      className="py-16 sm:py-20 bg-white border-t border-slate-100"
      aria-labelledby="depoimentos-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
            Experiências reais
          </p>
          <h2
            id="depoimentos-titulo"
            className="text-2xl sm:text-4xl font-extrabold text-[var(--text)] tracking-tight"
          >
            O que dizem nossos alunos
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="bg-[var(--surface)] rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
            >
              <div>
                <Quote
                  className="w-6 h-6 text-[var(--violet)] mb-3 opacity-70"
                  aria-hidden="true"
                />
                <p className="text-sm text-[var(--text)] leading-relaxed mb-5">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="pt-3 border-t border-slate-200/70">
                <p className="text-sm font-bold text-[var(--text)]">
                  {item.name}
                </p>
                <p className="text-xs text-[var(--muted)]">{item.course}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
