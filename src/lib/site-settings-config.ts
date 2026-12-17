export interface SiteSocialLinks {
  instagram: string;
  facebook: string;
  linkedin: string;
  tiktok: string;
  kwai: string;
}

export interface SiteSettings {
  aboutUsText: string;
  lgpdText: string;
  socialLinks: SiteSocialLinks;
  updatedAt: string | null;
}

export type SocialNetworkKey = keyof SiteSocialLinks;

export const SOCIAL_NETWORKS: Array<{
  key: SocialNetworkKey;
  label: string;
  placeholder: string;
}> = [
  {
    key: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/suainstituicao",
  },
  {
    key: "facebook",
    label: "Facebook",
    placeholder: "https://facebook.com/suainstituicao",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/company/suainstituicao",
  },
  {
    key: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@suainstituicao",
  },
  {
    key: "kwai",
    label: "Kwai",
    placeholder: "https://kwai.com/@suainstituicao",
  },
];

export const DEFAULT_ABOUT_US_TEXT = `A Universidade Master Educação atua na oferta de soluções educacionais do nível Profissionalizante ao MBA, com foco em aceleração acadêmica, aproveitamento de estudos e atualização profissional.

Nosso compromisso é oferecer trilhas estruturadas, atendimento consultivo e materiais digitais acessíveis para apoiar estudantes e profissionais em cada etapa da sua trajetória acadêmica e de progressão na carreira.`;

export const DEFAULT_LGPD_TEXT = `Em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD), a Universidade Master Educação trata os dados pessoais coletados exclusivamente para finalidades legítimas relacionadas ao atendimento, simulação de matrícula, processamento de pedidos e emissão/validação de certificados.

1. Dados coletados: informações fornecidas voluntariamente nos formulários do site (nome, e-mail, telefone/WhatsApp e dados acadêmicos necessários ao atendimento ou certificação).
2. Finalidade e segurança: os dados não são comercializados com terceiros e são protegidos por medidas técnicas e administrativas adequadas contra acessos não autorizados.
3. Direitos do titular: você pode solicitar a confirmação, atualização, correção ou eliminação dos seus dados pessoais a qualquer momento através dos nossos canais oficiais de atendimento.`;

export function getDefaultSiteSettings(): SiteSettings {
  return {
    aboutUsText: DEFAULT_ABOUT_US_TEXT,
    lgpdText: DEFAULT_LGPD_TEXT,
    socialLinks: {
      instagram: "",
      facebook: "",
      linkedin: "",
      tiktok: "",
      kwai: "",
    },
    updatedAt: null,
  };
}

/**
 * Validates and normalizes an optional social profile URL.
 * Empty strings are allowed (network remains inactive on the footer).
 */
export function normalizeSocialUrl(
  raw: string | undefined | null
): { valid: boolean; value: string } {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) {
    return { valid: true, value: "" };
  }

  const candidate =
    /^https?:\/\//i.test(trimmed) || trimmed.includes("://")
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, value: "" };
    }
    if (!parsed.hostname.includes(".")) {
      return { valid: false, value: "" };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: "" };
  }
}
