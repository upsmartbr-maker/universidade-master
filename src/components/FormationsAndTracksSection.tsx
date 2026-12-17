import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  BookOpen,
  Wrench,
  GraduationCap,
  Award,
  BookOpenCheck,
} from "lucide-react";
import {
  CATEGORIES_CONFIG,
  type CategoryWithCount,
} from "@/config/categories.config";

const TRACK_STEPS = [
  {
    label: "Ensino Médio",
    sub: "EJA / Aceleração",
    href: "/cursos/ensino-medio",
    icon: BookOpen,
  },
  {
    label: "Técnico",
    sub: "Profissionalizante",
    href: "/cursos/cursos-tecnicos",
    icon: Wrench,
  },
  {
    label: "Graduação",
    sub: "Tecnólogo e Bacharelado",
    href: "/cursos/bacharelado",
    icon: GraduationCap,
  },
  {
    label: "Pós e MBA",
    sub: "Especialização",
    href: "/cursos/pos-graduacao-e-mba",
    icon: Award,
  },
  {
    label: "Atualização",
    sub: "Aperfeiçoamento",
    href: "/cursos/aperfeicoamento",
    icon: BookOpenCheck,
  },
];

export default function FormationsAndTracksSection({
  categories = [],
}: {
  categories?: CategoryWithCount[];
}) {
  const displayList =
    categories.length > 0
      ? categories
      : CATEGORIES_CONFIG.filter(
          (c) => c.slug !== "evolucao-progressao" && c.slug !== "sequenciais"
        );

  return (
    <section
      id="trilhas"
      className="pb-12 sm:pb-16 bg-[var(--surface)]"
      aria-labelledby="formacoes-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: Nossas Formações */}
          <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200/90 overflow-hidden flex flex-col">
            <div className="bg-[#0B1437] px-6 py-4 border-b-2 border-[var(--gold)]">
              <h2
                id="formacoes-titulo"
                className="font-serif-display text-xl sm:text-2xl font-bold text-white"
              >
                Nossas Formações
              </h2>
            </div>

            <div className="p-6 flex-1 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-7 flex flex-col justify-center gap-5">
                <ul className="space-y-2.5">
                  {displayList.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/cursos/${cat.slug}`}
                        className="group flex items-start gap-2 text-sm font-semibold text-[#0B1437] hover:text-[var(--gold-ink)] transition-colors"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[var(--gold)] mt-0.5 flex-shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cat.shortLabel}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/#categorias"
                  className="inline-flex items-center justify-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-sm transition-colors w-full sm:w-auto"
                >
                  Ver Todos os Cursos
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="sm:col-span-5 relative h-44 sm:h-full min-h-[190px] rounded-xl overflow-hidden border border-slate-200">
                <Image
                  src="/images/formacoes-card.webp"
                  alt="Estudante utilizando notebook e materiais acadêmicos"
                  fill
                  sizes="(min-width: 1024px) 220px, 100vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Right Card: Trilhas de Formação */}
          <div className="lg:col-span-7 bg-[#0B1437] text-white rounded-2xl shadow-lg border border-white/10 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Subtle radial highlight */}
            <div
              className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[var(--gold)]/10 blur-3xl pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white">
                Trilhas de{" "}
                <span className="text-[var(--gold-light)]">Formação</span>
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Escolha seu ponto de partida e avance do Profissionalizante ao
                MBA com aproveitamento de estudos:
              </p>

              {/* Connected journey nodes */}
              <div className="mt-7 grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-2 items-start">
                {TRACK_STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.label}
                      className="flex items-center justify-center"
                    >
                      <Link
                        href={step.href}
                        className="group flex flex-col items-center text-center flex-1"
                      >
                        <div className="w-14 h-14 rounded-full bg-[#132559] border-2 border-[var(--gold)] flex items-center justify-center text-[var(--gold)] group-hover:bg-[var(--gold)] group-hover:text-[#0B1437] transition-colors shadow-md">
                          <Icon className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <span className="mt-2.5 text-xs font-bold text-white group-hover:text-[var(--gold-light)] transition-colors leading-tight">
                          {step.label}
                        </span>
                        <span className="mt-0.5 text-[11px] text-slate-300 leading-tight">
                          {step.sub}
                        </span>
                      </Link>

                      {index < TRACK_STEPS.length - 1 && (
                        <ChevronRight
                          className="hidden sm:block w-4 h-4 text-[var(--gold)]/70 flex-shrink-0 -mt-7"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 mt-8 flex justify-center sm:justify-start">
              <Link
                href="/#inscricao"
                className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-md transition-colors"
              >
                Descubra sua Trilha
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
