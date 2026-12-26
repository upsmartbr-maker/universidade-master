// ============================================================
// src/config/categories.config.ts
// Fonte única de verdade para categorias de cursos, rótulos,
// slugs, ícones, ordenação e integração com o catálogo.
// ============================================================

import { COURSES_CATALOG, type Course } from "@/lib/courses-data";
import type { CourseCategory } from "@/lib/legacy-store";

export interface CategoryConfig {
  /** Slug usado nas rotas públicas (/cursos/[slug]) */
  slug: string;
  /** ID interno legado usado no painel /admin e localStorage */
  legacyId: CourseCategory;
  /** Chave exata em COURSES_CATALOG (courses-data.ts) */
  catalogKey: string;
  /** Rótulo de exibição (centralizado para facilitar renomeações futuras) */
  label: string;
  /** Rótulo curto para a barra horizontal de acesso rápido */
  shortLabel: string;
  /** Descrição curta exibida nos cards e cabeçalho da categoria */
  shortDescription: string;
  /** Nome do ícone Lucide */
  icon:
    | "TrendingUp"
    | "BookOpenCheck"
    | "BookOpen"
    | "Wrench"
    | "Layers"
    | "Cpu"
    | "GraduationCap"
    | "Users"
    | "Award";
  /** Ordem de exibição */
  order: number;
}

const UPPER_ACRONYMS = new Set(["MBA", "EJA", "EAD", "TI", "RH"]);
const LOWER_PREPOSITIONS = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "e",
  "ou",
  "em",
  "para",
  "com",
  "a",
  "o",
  "na",
  "no",
]);

const ACCENT_FIXES: Record<string, string> = {
  medio: "Médio",
  tecnicos: "Técnicos",
  tecnico: "Técnico",
  tecnologos: "Tecnólogos",
  tecnologo: "Tecnólogo",
  pos: "Pós",
  "pos-graduacao": "Pós-Graduação",
  graduacao: "Graduação",
  aperfeicoamento: "Aperfeiçoamento",
  atualizacao: "Atualização",
  evolucao: "Evolução",
  progressao: "Progressão",
  educacao: "Educação",
};

/**
 * Formata nomes brutos de categorias para exibição em pt-BR correto:
 * - Preposições em minúsculas (de, e, ou, do, da...)
 * - Siglas em maiúsculas (MBA, EJA, EAD...)
 * - Acentuação corrigida quando o dado bruto vier sem acentos
 */
export function formatCategoryDisplayName(raw: string): string {
  if (!raw) return "";

  const normalized = raw.trim();
  const matched = CATEGORIES_CONFIG.find(
    (c) =>
      c.catalogKey.toLowerCase() === normalized.toLowerCase() ||
      c.slug === normalized.toLowerCase() ||
      c.legacyId === normalized.toLowerCase()
  );
  if (matched) return matched.label;

  return normalized
    .split(/\s+/)
    .map((token, idx) => {
      const clean = token.replace(/[()]/g, "");
      const prefix = token.startsWith("(") ? "(" : "";
      const suffix = token.endsWith(")") ? ")" : "";
      const lower = clean.toLowerCase();

      if (UPPER_ACRONYMS.has(clean.toUpperCase())) {
        return `${prefix}${clean.toUpperCase()}${suffix}`;
      }
      if (ACCENT_FIXES[lower]) {
        return `${prefix}${ACCENT_FIXES[lower]}${suffix}`;
      }
      if (idx > 0 && LOWER_PREPOSITIONS.has(lower)) {
        return `${prefix}${lower}${suffix}`;
      }
      return `${prefix}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${suffix}`;
    })
    .join(" ");
}

/**
 * Fonte única de verdade das categorias.
 * TODO: Se desejar alterar "Cursos Técnicos" para "Cursos Profissionalizantes"
 * na exibição, basta editar a propriedade `label` abaixo (mantendo `catalogKey`
 * e `legacyId` intactos para preservar o vínculo com os dados).
 */
export const CATEGORIES_CONFIG: CategoryConfig[] = [
  {
    slug: "evolucao-progressao",
    legacyId: "evolucao-progressao",
    catalogKey: "CURSOS DE EVOLUÇÃO / PROGRESSÃO FUNCIONAL",
    label: "Cursos de Evolução / Progressão Funcional",
    shortLabel: "Progressão Funcional",
    shortDescription:
      "Capacitação voltada ao crescimento na carreira pública ou privada.",
    icon: "TrendingUp",
    order: 1,
  },
  {
    slug: "aperfeicoamento",
    legacyId: "aperfeicoamento",
    catalogKey: "CURSOS DE APERFEICOAMENTO OU ATUALIZACAO",
    label: "Cursos de Aperfeiçoamento ou Atualização",
    shortLabel: "Aperfeiçoamento",
    shortDescription:
      "Atualização profissional e complementação de competências.",
    icon: "BookOpenCheck",
    order: 2,
  },
  {
    slug: "ensino-medio",
    legacyId: "ensino-medio",
    catalogKey: "ENSINO MÉDIO",
    label: "Ensino Médio (Aceleração / EJA)",
    shortLabel: "Ensino Médio (EJA)",
    shortDescription: "Conclua o Ensino Médio com aceleração e flexibilidade.",
    icon: "BookOpen",
    order: 3,
  },
  {
    slug: "cursos-tecnicos",
    legacyId: "tecnico",
    catalogKey: "CURSOS TÉCNICOS",
    // TODO: Confirmar rótulo público final: "Cursos Técnicos" ou "Cursos Profissionalizantes"
    label: "Cursos Técnicos",
    shortLabel: "Cursos Técnicos",
    shortDescription:
      "Formação técnica profissional com validade conforme a legislação.",
    icon: "Wrench",
    order: 4,
  },
  {
    slug: "sequenciais",
    legacyId: "sequencial",
    catalogKey: "CURSOS SEQUENCIAIS",
    label: "Cursos Sequenciais",
    shortLabel: "Sequenciais",
    shortDescription: "Formação de nível superior com duração reduzida.",
    icon: "Layers",
    order: 5,
  },
  {
    slug: "tecnologos",
    legacyId: "tecnologo",
    catalogKey: "CURSOS SUPERIORES DE TECNOLOGIA (TECNÓLOGOS)",
    label: "Cursos Superiores de Tecnologia (Tecnólogos)",
    shortLabel: "Tecnólogos",
    shortDescription:
      "Graduação tecnológica com foco prático e mercado de trabalho.",
    icon: "Cpu",
    order: 6,
  },
  {
    slug: "bacharelado",
    legacyId: "bacharelado",
    catalogKey: "CURSOS SUPERIORES DE BACHARELADO",
    label: "Cursos Superiores de Bacharelado",
    shortLabel: "Bacharelado",
    shortDescription:
      "Graduação completa nas mais diversas áreas do conhecimento.",
    icon: "GraduationCap",
    order: 7,
  },
  {
    slug: "licenciatura",
    legacyId: "licenciatura",
    catalogKey: "CURSOS SUPERIORES DE LICENCIATURA",
    label: "Cursos Superiores de Licenciatura",
    shortLabel: "Licenciatura",
    shortDescription: "Formação de professores para a educação básica.",
    icon: "Users",
    order: 8,
  },
  {
    slug: "pos-graduacao-e-mba",
    legacyId: "pos-graduacao",
    catalogKey: "PÓS-GRADUAÇÃO E MBA",
    label: "Pós-Graduação e MBA",
    shortLabel: "Pós e MBA",
    shortDescription: "Especialização e MBA para impulsionar sua carreira.",
    icon: "Award",
    order: 9,
  },
  {
    slug: "formacao-de-professores",
    legacyId: "formacao-de-professores",
    catalogKey: "FORMAÇÃO DE PROFESSORES",
    label: "Formação de Professores",
    shortLabel: "Formação de Professores",
    shortDescription:
      "Capacitação e formação continuada para docentes e educadores.",
    icon: "Users",
    order: 10,
  },
];

export interface CategoryWithCount extends CategoryConfig {
  courseCount: number;
}

export function getCoursesForCategory(cat: CategoryConfig): Course[] {
  return COURSES_CATALOG[cat.catalogKey] ?? [];
}

export function getCategoryCourseCount(cat: CategoryConfig): number {
  return getCoursesForCategory(cat).length;
}

/**
 * Retorna apenas categorias que possuem ao menos 1 curso no catálogo,
 * ordenadas conforme `order`.
 */
export function getVisibleCategories(): CategoryWithCount[] {
  return [...CATEGORIES_CONFIG]
    .sort((a, b) => a.order - b.order)
    .map((cat) => ({
      ...cat,
      courseCount: getCategoryCourseCount(cat),
    }))
    .filter((cat) => cat.courseCount > 0);
}

/**
 * Total real de cursos somando todas as categorias visíveis do catálogo.
 */
export function getTotalCatalogCoursesCount(): number {
  return getVisibleCategories().reduce((sum, cat) => sum + cat.courseCount, 0);
}

/**
 * Localiza uma categoria por slug, legacyId ou catalogKey.
 */
export function findCategory(identifier: string): CategoryConfig | undefined {
  const normalized = identifier.trim().toLowerCase();
  return CATEGORIES_CONFIG.find(
    (cat) =>
      cat.slug.toLowerCase() === normalized ||
      cat.legacyId.toLowerCase() === normalized ||
      cat.catalogKey.toLowerCase() === normalized
  );
}
