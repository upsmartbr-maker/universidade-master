// ============================================================
// src/config/site.config.ts
// Configurações centralizadas de contato, marca e avisos.
// ============================================================

export const siteConfig = {
  name: "Universidade Master Educação",
  shortName: "Master Educação",
  tagline: "Do Profissionalizante ao MBA",
  siteUrl: "https://universidade-master.vercel.app",
  description:
    "Do Profissionalizante ao MBA, com aceleração acadêmica e aproveitamento de estudos. Conheça nossos cursos e faça sua simulação de matrícula.",
  whatsappNumber: "5511934737064",
  whatsappDisplay: "(11) 93473-7064",
  email: "contato@universidademaster.edu.br",
  hours: "Seg–Sex: 8h–18h | Sáb: 8h–12h",
  // TODO: Preencher telefone fixo real da instituição (oculto enquanto vazio)
  landlinePhone: "",
  // TODO: Preencher endereço real da instituição (oculto enquanto vazio)
  address: "",
  // TODO: Revisar texto jurídico final de conformidade e dados de credenciamento
  institutionalNotice:
    "A Universidade Master Educação opera em conformidade com as normas do Ministério da Educação (MEC) e legislação vigente. Os cursos ofertados possuem regularidade acadêmica conforme a modalidade aplicável. Verifique as informações de credenciamento junto ao consultor.",
  // TODO: Revisar frase de rodapé/resumo institucional após validação jurídica
  footerSummary:
    "Formação acadêmica do Profissionalizante ao MBA, com aceleração por aproveitamento de estudos e foco na sua trajetória profissional.",
  // TODO: Preencher chave Pix oficial da instituição (ou configurar NEXT_PUBLIC_PIX_KEY na Vercel)
  pixKey: process.env.NEXT_PUBLIC_PIX_KEY || "",
  pixBeneficiary:
    process.env.NEXT_PUBLIC_PIX_BENEFICIARY || "Universidade Master Educação",
  pixCity: process.env.NEXT_PUBLIC_PIX_CITY || "BRASIL",
} as const;
