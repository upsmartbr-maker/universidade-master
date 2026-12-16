import { Zap, Award, RefreshCw, Layers } from "lucide-react";

// TODO: Revisar textos finais de diferenciais e modalidades com a equipe acadêmica/jurídica
const DIFFERENTIALS = [
  {
    icon: Zap,
    title: "Aproveitamento de Estudos e Técnico para Graduação",
    description:
      "Aceleração acadêmica com aproveitamento de estudos: disciplinas já cursadas e formações técnicas podem reduzir etapas conforme análise do histórico.",
  },
  {
    icon: Award,
    title: "Formação por Competência e Progressão Funcional",
    description:
      "Cursos voltados à progressão funcional e certificação por competência, com validade conforme a legislação aplicável.",
  },
  {
    icon: Layers,
    title: "Regime de Dependência e Aceleração",
    description:
      "Caminhos estruturados para concluir disciplinas pendentes ou avançar na formação com organização e acompanhamento pedagógico.",
  },
  {
    icon: RefreshCw,
    title: "Reingresso e Transferência Facilitados",
    description:
      "Para quem deseja transferir de outra instituição ou retomar estudos interrompidos com análise individual do histórico.",
  },
];

export default function DifferentialsSection() {
  return (
    <section
      id="diferenciais"
      className="py-16 sm:py-20 bg-white border-t border-slate-100"
      aria-labelledby="diferenciais-titulo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
            Modalidades de aceleração
          </p>
          <h2
            id="diferenciais-titulo"
            className="text-2xl sm:text-4xl font-extrabold text-[var(--text)] tracking-tight mb-3"
          >
            Nossos Diferenciais
          </h2>
          <p className="text-[var(--muted)] text-base sm:text-lg max-w-2xl mx-auto">
            Formação com validade conforme a legislação aplicável e atendimento
            orientado para o seu objetivo profissional.
          </p>
        </div>

        {/* Máximo de 4 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DIFFERENTIALS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-200/80 bg-[var(--surface)] p-6 hover:bg-white hover:shadow-lg hover:border-[var(--violet)]/30 transition-all duration-200"
              >
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B1437] to-[#4C1D95] text-[var(--mint)] shadow-sm mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[var(--text)] leading-snug mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
