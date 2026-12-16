export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

// TODO: Revisar e aprovar todas as perguntas e respostas com a equipe acadêmica/jurídica antes da publicação definitiva.
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "aproveitamento-estudos",
    question: "Como funciona o aproveitamento de estudos e disciplinas?",
    // TODO: Revisar texto definitivo sobre análise documental e critérios de aproveitamento
    answer:
      "Você envia seu histórico escolar ou documentos comprobatórios para análise da nossa equipe pedagógica. A partir dessa avaliação, identificamos quais disciplinas ou competências podem ser aproveitadas conforme as regras acadêmicas da modalidade escolhida.",
  },
  {
    id: "modalidades-disponiveis",
    question: "Quais modalidades de ensino estão disponíveis?",
    // TODO: Confirmar modalidades exatas ofertadas atualmente (EaD, semipresencial, etc.)
    answer:
      "Trabalhamos com formações do Profissionalizante ao MBA, abrangendo Ensino Médio (EJA/aceleração), Cursos Técnicos, Graduações (Tecnólogos, Bacharelados e Licenciaturas), Pós-Graduação e Aperfeiçoamento, com opções flexíveis de acompanhamento.",
  },
  {
    id: "prazos-conclusao",
    question: "Qual é o prazo estimado para conclusão dos cursos?",
    // TODO: Validar prazos mínimos e condições específicas por categoria
    answer:
      "O prazo varia de acordo com a categoria do curso, a carga horária e o resultado da análise do seu histórico escolar ou experiência prévia. Na ficha de cada curso exibimos a referência estimada, e o consultor confirma o cronograma para o seu perfil.",
  },
  {
    id: "documentos-matricula",
    question: "Quais documentos são solicitados para análise e matrícula?",
    // TODO: Confirmar checklist oficial de documentos exigidos pela secretaria
    answer:
      "Em geral, são solicitados documento de identificação com foto, CPF, comprovante de residência e histórico escolar ou certificado anterior compatível com o nível desejado. A lista exata é informada durante o atendimento.",
  },
];
