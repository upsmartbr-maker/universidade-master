import { CATEGORIES_CONFIG } from "@/config/categories.config";
import type { UpsertCourseInput } from "@/lib/courses-repo";

export const VALID_CATEGORY_SLUGS = CATEGORIES_CONFIG.map((c) => c.slug);
const VALID_CATEGORY_SLUG_SET = new Set(VALID_CATEGORY_SLUGS);

export type ValidationResult =
  | { ok: true; data: UpsertCourseInput }
  | { ok: false; error: string; validCategorySlugs?: string[] };

export function validateAutomationCoursePayload(
  raw: unknown
): ValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Payload inválido. Envie um objeto JSON." };
  }

  const body = raw as Record<string, unknown>;

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return { ok: false, error: "O campo 'name' é obrigatório." };
  }

  const categorySlug =
    typeof body.categorySlug === "string" ? body.categorySlug.trim() : "";
  if (!categorySlug || !VALID_CATEGORY_SLUG_SET.has(categorySlug)) {
    return {
      ok: false,
      error: `categorySlug inválido ("${categorySlug}"). Use um dos slugs válidos.`,
      validCategorySlugs: VALID_CATEGORY_SLUGS,
    };
  }

  let priceCents: number | null = null;
  if (body.priceCents !== undefined && body.priceCents !== null) {
    if (
      typeof body.priceCents !== "number" ||
      !Number.isInteger(body.priceCents) ||
      body.priceCents < 0
    ) {
      return {
        ok: false,
        error: "priceCents deve ser um número inteiro >= 0 ou null.",
      };
    }
    priceCents = body.priceCents;
  }

  const status = body.status === "inativo" ? "inativo" : "ativo";
  if (
    body.status !== undefined &&
    body.status !== "ativo" &&
    body.status !== "inativo"
  ) {
    return {
      ok: false,
      error: 'status inválido. Use "ativo" ou "inativo".',
    };
  }

  const images: Array<{ imageUrl: string; altText?: string }> = [];
  if (body.images !== undefined) {
    if (!Array.isArray(body.images)) {
      return { ok: false, error: "images deve ser um array." };
    }
    for (const item of body.images) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return {
          ok: false,
          error: "Cada item de images deve ser um objeto { imageUrl, altText? }.",
        };
      }
      const img = item as Record<string, unknown>;
      const imageUrl =
        typeof img.imageUrl === "string" ? img.imageUrl.trim() : "";
      if (!imageUrl) continue;
      images.push({
        imageUrl,
        altText: typeof img.altText === "string" ? img.altText.trim() : undefined,
      });
    }
  }

  return {
    ok: true,
    data: {
      name,
      categorySlug,
      shortDescription:
        typeof body.shortDescription === "string" ? body.shortDescription : "",
      longDescription:
        typeof body.longDescription === "string" ? body.longDescription : "",
      duration:
        typeof body.duration === "string" && body.duration.trim()
          ? body.duration.trim()
          : null,
      workload:
        typeof body.workload === "string" && body.workload.trim()
          ? body.workload.trim()
          : null,
      area:
        typeof body.area === "string" && body.area.trim()
          ? body.area.trim()
          : null,
      priceCents,
      downloadUrl:
        typeof body.downloadUrl === "string" && body.downloadUrl.trim()
          ? body.downloadUrl.trim()
          : null,
      isForSale: Boolean(body.isForSale),
      status,
      images,
    },
  };
}
