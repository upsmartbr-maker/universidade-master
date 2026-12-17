import { Quote } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";

export default function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) {
    return null;
  }

  return (
    <section
      id="depoimentos"
      className="py-14 sm:py-16 bg-white border-t border-slate-200/70"
      aria-labelledby="depoimentos-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)] mb-2">
            Experiências reais
          </p>
          <h2
            id="depoimentos-titulo"
            className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0B1437] tracking-tight"
          >
            O que nossos alunos dizem
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="bg-[var(--surface)] rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between"
            >
              <div>
                <Quote
                  className="w-6 h-6 text-[var(--gold)] mb-3"
                  aria-hidden="true"
                />
                <p className="text-sm text-[var(--text)] leading-relaxed mb-5">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="pt-3 border-t border-slate-200/70">
                <p className="text-sm font-bold text-[#0B1437]">{item.name}</p>
                <p className="text-xs text-[var(--muted)]">{item.course}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
