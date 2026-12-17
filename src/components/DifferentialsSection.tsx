import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import DiplomaValidationCard from "@/components/DiplomaValidationCard";

// TODO: Revisar textos finais dos pilares educacionais com a equipe acadêmica/jurídica
export default function DifferentialsSection({
  totalCourses = 0,
}: {
  totalCourses?: number;
}) {
  const catalogDesc =
    totalCourses > 0
      ? `${totalCourses} cursos disponíveis para aquisição direta, do Profissionalizante ao MBA.`
      : "Formações com apostilas digitais organizadas do Profissionalizante ao MBA.";

  const pillars = [
    {
      title: "Aceleração & Aproveitamento",
      description:
        "Aceleração acadêmica com aproveitamento de estudos e análise do histórico.",
      image: "/images/pillar-aceleracao.webp",
      imageAlt: "Profissionais em ambiente universitário moderno",
      bullets: [
        "Aproveitamento de disciplinas",
        "Formação por competência",
        "Regime de dependência / aceleração",
        "Técnico para graduação",
      ],
      ctaLabel: "Simular Aproveitamento",
      ctaHref: "/#inscricao",
    },
    {
      title: "Catálogo Completo",
      description: catalogDesc,
      image: "/images/pillar-catalogo.webp",
      imageAlt: "Livros acadêmicos em mesa de biblioteca",
      bullets: [
        "Ensino Médio (EJA)",
        "Cursos Técnicos",
        "Tecnólogos, Bacharelado e Licenciatura",
        "Pós-Graduação, MBA e Aperfeiçoamento",
      ],
      ctaLabel: "Explorar Catálogo",
      ctaHref: "/#categorias",
    },
    {
      title: "Matrícula & Suporte",
      description:
        "Acompanhamento consultivo desde a análise documental até o início das aulas.",
      image: "/images/pillar-matricula.webp",
      imageAlt: "Notebook e livros acadêmicos em mesa de estudos",
      bullets: [
        "Análise individual do histórico",
        "Transferência facilitada",
        "Reingresso para quem parou",
        "Cursos voltados à progressão funcional",
      ],
      ctaLabel: "Iniciar Matrícula",
      ctaHref: "/#inscricao",
    },
  ];

  return (
    <section
      id="diferenciais"
      className="py-12 sm:py-16 bg-white border-y border-slate-200/70"
      aria-labelledby="diferenciais-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)] mb-1">
              Modalidades e serviços acadêmicos
            </p>
            <h2
              id="diferenciais-titulo"
              className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0B1437]"
            >
              Diferenciais para sua Jornada
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-md">
            Formação com validade conforme a legislação aplicável e atendimento
            orientado ao seu objetivo.
          </p>
        </div>

        {/* 4-column rich pillars grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {pillars.map((pillar) => (
            <article
              key={pillar.title}
              className="bg-[var(--surface)] rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <div className="xl:min-h-[112px] mb-3">
                  <h3 className="font-serif-display text-lg font-bold text-[#0B1437] leading-snug mb-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="relative h-32 w-full rounded-xl overflow-hidden border border-slate-200 mb-4">
                  <Image
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 100vw"
                    className="object-cover object-center"
                  />
                </div>

                <ul className="space-y-2 mb-5">
                  {pillar.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 text-xs font-medium text-[var(--text)]"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-[var(--gold-ink)] mt-0.5 flex-shrink-0"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={pillar.ctaHref}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1437] hover:bg-[#132559] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                {pillar.ctaLabel}
                <ArrowRight
                  className="w-3.5 h-3.5 text-[var(--gold)]"
                  aria-hidden="true"
                />
              </Link>
            </article>
          ))}

          {/* 4th card: Diploma validation by code or XML upload */}
          <DiplomaValidationCard />
        </div>
      </div>
    </section>
  );
}
