import { Search, FileCheck2, GraduationCap } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Search,
    title: "Escolha o curso",
    description:
      "Navegue pelas categorias no topo da página, filtre pelo nível desejado e selecione o curso ideal para o seu momento.",
  },
  {
    number: "02",
    icon: FileCheck2,
    title: "Análise do seu histórico",
    description:
      "Nossa equipe avalia seu histórico escolar, disciplinas anteriores e possibilidades de aproveitamento de estudos.",
  },
  {
    number: "03",
    icon: GraduationCap,
    title: "Matrícula e início",
    description:
      "Com o plano acadêmico definido, você conclui a matrícula e inicia seus estudos com acompanhamento dedicado.",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="como-funciona"
      className="py-16 sm:py-20 bg-[var(--surface)]"
      aria-labelledby="como-funciona-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
            Passo a passo
          </p>
          <h2
            id="como-funciona-titulo"
            className="text-2xl sm:text-4xl font-extrabold text-[var(--text)] tracking-tight mb-3"
          >
            Como funciona
          </h2>
          <p className="text-[var(--muted)] text-base sm:text-lg max-w-2xl mx-auto">
            Um processo simples e transparente do primeiro contato até o início
            das aulas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-sm"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200 font-heading">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[var(--text)] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
