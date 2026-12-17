export type CertificateSegmentKey =
  | "aperfeicoamento"
  | "evolucao-progressao";

export type CertificateValidationMode = "basico" | "completo";

export interface CertificateSegmentConfig {
  key: CertificateSegmentKey;
  label: string;
  codePrefix: string;
  categorySlugs: string[];
  validationMode: CertificateValidationMode;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultBodyTemplate: string;
}

export const CERTIFICATE_SEGMENTS: CertificateSegmentConfig[] = [
  {
    key: "aperfeicoamento",
    label: "Cursos de Aperfeiçoamento / Atualização",
    codePrefix: "APF",
    categorySlugs: ["aperfeicoamento"],
    validationMode: "basico",
    defaultTitle: "CERTIFICADO DE APERFEIÇOAMENTO",
    defaultSubtitle: "Atualização e Capacitação Profissional",
    defaultBodyTemplate:
      "Certificamos que {{nome}}{{cpf_trecho}} concluiu com aproveitamento o curso de Aperfeiçoamento em \"{{curso}}\", realizado no período de {{data_inicio}} a {{data_termino}}, com carga horária total de {{carga_horaria}}.",
  },
  {
    key: "evolucao-progressao",
    label: "Cursos de Evolução / Progressão Funcional",
    codePrefix: "EVP",
    categorySlugs: ["evolucao-progressao"],
    validationMode: "basico",
    defaultTitle: "CERTIFICADO DE EVOLUÇÃO FUNCIONAL",
    defaultSubtitle: "Capacitação para Progressão na Carreira",
    defaultBodyTemplate:
      "Certificamos que {{nome}}{{cpf_trecho}} concluiu o curso \"{{curso}}\", voltado à Evolução e Progressão Funcional, realizado no período de {{data_inicio}} a {{data_termino}}, perfazendo a carga horária de {{carga_horaria}}.",
  },
];

export const TEMPLATE_PLACEHOLDERS: Array<{ token: string; description: string }> =
  [
    { token: "{{nome}}", description: "Nome completo do aluno" },
    {
      token: "{{cpf_trecho}}",
      description: '", inscrito(a) no CPF nº XXX," (vazio se não informar CPF)',
    },
    { token: "{{cpf}}", description: "CPF formatado (ou 'não informado')" },
    { token: "{{curso}}", description: "Nome do curso" },
    { token: "{{carga_horaria}}", description: "Carga horária do curso" },
    { token: "{{data_inicio}}", description: "Data inicial (dd/mm/aaaa)" },
    { token: "{{data_termino}}", description: "Data de término (dd/mm/aaaa)" },
    { token: "{{data_emissao}}", description: "Data de emissão do certificado" },
    { token: "{{codigo}}", description: "Código único de validação" },
  ];

export function resolveSegmentForCategory(
  categorySlug: string
): CertificateSegmentConfig | null {
  const normalized = categorySlug.trim().toLowerCase();
  return (
    CERTIFICATE_SEGMENTS.find((seg) =>
      seg.categorySlugs.includes(normalized)
    ) ?? null
  );
}

export function getSegmentConfig(
  segmentKey: string
): CertificateSegmentConfig | null {
  return (
    CERTIFICATE_SEGMENTS.find((seg) => seg.key === segmentKey) ?? null
  );
}

export function normalizeCpfDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidCpf(raw: string): boolean {
  const digits = normalizeCpfDigits(raw);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  const calcDigit = (sliceLen: number) => {
    let sum = 0;
    for (let i = 0; i < sliceLen; i += 1) {
      sum += Number(digits[i]) * (sliceLen + 1 - i);
    }
    const rem = (sum * 10) % 11;
    return rem === 10 ? 0 : rem;
  };

  return (
    calcDigit(9) === Number(digits[9]) && calcDigit(10) === Number(digits[10])
  );
}

export function formatCpf(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = normalizeCpfDigits(raw);
  if (digits.length !== 11) return raw;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9
  )}-${digits.slice(9, 11)}`;
}

export function maskCpf(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = normalizeCpfDigits(raw);
  if (digits.length !== 11) return null;
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

export function formatDatePtBr(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export interface CertificateTemplateRecord {
  id: string;
  segmentKey: CertificateSegmentKey;
  segmentLabel: string;
  title: string;
  subtitle: string;
  bodyTemplate: string;
  signerName: string;
  signerRole: string;
  accentColor: string;
  backgroundImageUrl: string | null;
  signatureImageUrl: string | null;
  includeBackPage: boolean;
  isActive: boolean;
  updatedAt: string;
}

export interface CertificatePublicView {
  id: string;
  validationCode: string;
  segmentKey: string;
  segmentLabel: string;
  validationMode: CertificateValidationMode;
  studentName: string;
  studentCpfMasked: string | null;
  hasCpf: boolean;
  startDate: string;
  endDate: string;
  courseName: string;
  workload: string;
  status: "valido" | "revogado";
  issuedAt: string;
}

export interface AdminCertificateRecord extends CertificatePublicView {
  orderId: string;
  orderCode: string;
  studentCpf: string | null;
  categorySlug: string;
}
