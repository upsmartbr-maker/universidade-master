import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import {
  CATEGORIES_CONFIG,
  type CategoryWithCount,
} from "@/config/categories.config";
import { COURSES_CATALOG } from "@/lib/courses-data";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  resolveSegmentForCategory,
  type CertificatePublicView,
} from "@/lib/certificate-config";
import {
  ensureCertificateTables,
  getCertificateByOrderId,
} from "@/lib/certificates-repo";
import { deleteOrphanedMediaByUrls } from "@/lib/media-repo";
import { slugifyCourseName } from "@/lib/slugify";

export interface CourseImageItem {
  id: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface PublicCourse {
  id: string;
  categorySlug: string;
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  duration: string | null;
  workload: string | null;
  area: string | null;
  priceCents: number | null;
  images: CourseImageItem[];
}

export interface AdminCourseRecord extends PublicCourse {
  downloadUrl: string | null;
  isForSale: boolean;
  status: "ativo" | "inativo";
  createdAt: string;
  updatedAt: string;
}

export interface OrderPublicView {
  orderCode: string;
  accessToken: string;
  courseId: string;
  courseName: string;
  categorySlug: string;
  courseSlug: string;
  courseWorkload: string | null;
  certificateEligible: boolean;
  certificate: CertificatePublicView | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  amountCents: number;
  status: "pending" | "paid" | "canceled";
  paidAt: string | null;
  createdAt: string;
  downloadUrl: string | null;
}

export interface AdminOrderRecord extends OrderPublicView {
  id: string;
}

interface RawCourseRow {
  id: string;
  category_slug: string;
  slug: string;
  name: string;
  short_description: string;
  long_description: string;
  duration: string | null;
  workload: string | null;
  area: string | null;
  price_cents: number | null;
  download_url?: string | null;
  is_for_sale?: boolean;
  status?: "ativo" | "inativo";
  created_at?: string | Date;
  updated_at?: string | Date;
}

interface RawImageRow {
  id: string;
  course_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
}

function toIso(val: string | Date | undefined): string {
  if (!val) return new Date().toISOString();
  return val instanceof Date ? val.toISOString() : String(val);
}

function mapImagesByCourse(
  rows: RawImageRow[]
): Map<string, CourseImageItem[]> {
  const map = new Map<string, CourseImageItem[]>();
  for (const row of rows) {
    const list = map.get(row.course_id) ?? [];
    list.push({
      id: row.id,
      imageUrl: row.image_url,
      altText: row.alt_text ?? "",
      sortOrder: row.sort_order,
    });
    map.set(row.course_id, list);
  }
  return map;
}

async function fetchImagesForCourseIds(
  courseIds: string[]
): Promise<Map<string, CourseImageItem[]>> {
  if (courseIds.length === 0 || !isDatabaseConfigured()) {
    return new Map();
  }
  const sql = getSql();
  const rows = (await sql`
    SELECT id, course_id, image_url, alt_text, sort_order
    FROM course_images
    WHERE course_id = ANY(${courseIds}::uuid[])
    ORDER BY sort_order ASC, created_at ASC
  `) as RawImageRow[];
  return mapImagesByCourse(rows);
}

function toPublicCourse(
  row: RawCourseRow,
  imagesMap: Map<string, CourseImageItem[]>
): PublicCourse {
  return {
    id: row.id,
    categorySlug: row.category_slug,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    longDescription: row.long_description,
    duration: row.duration,
    workload: row.workload,
    area: row.area,
    priceCents: row.price_cents,
    images: imagesMap.get(row.id) ?? [],
  };
}

// ────────────────────────────────────────────────────────────
// Public Storefront Queries (only status='ativo' AND is_for_sale=true)
// Never selects or returns download_url.
// ────────────────────────────────────────────────────────────

export async function getPublicCategoriesWithCounts(): Promise<
  CategoryWithCount[]
> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT category_slug, COUNT(*)::int AS course_count
      FROM courses
      WHERE status = 'ativo' AND is_for_sale = true
      GROUP BY category_slug
    `) as Array<{ category_slug: string; course_count: number }>;

    const countMap = new Map(
      rows.map((r) => [r.category_slug, Number(r.course_count) || 0])
    );

    return [...CATEGORIES_CONFIG]
      .sort((a, b) => a.order - b.order)
      .map((cat) => ({
        ...cat,
        courseCount: countMap.get(cat.slug) ?? 0,
      }))
      .filter((cat) => cat.courseCount > 0);
  } catch (err) {
    console.error("Erro ao consultar categorias no Neon:", err);
    return [];
  }
}

export async function getPublicTotalCoursesCount(): Promise<number> {
  const cats = await getPublicCategoriesWithCounts();
  return cats.reduce((sum, c) => sum + c.courseCount, 0);
}

export async function getPublicFeaturedCourses(
  limit = 6
): Promise<PublicCourse[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  if (!isDatabaseConfigured()) {
    return [];
  }

  const safeLimit = Math.min(Math.max(limit, 1), 12);

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT
        id, category_slug, slug, name, short_description, long_description,
        duration, workload, area, price_cents
      FROM courses
      WHERE status = 'ativo' AND is_for_sale = true
      ORDER BY updated_at DESC, name ASC
      LIMIT ${safeLimit}
    `) as RawCourseRow[];

    const imagesMap = await fetchImagesForCourseIds(rows.map((r) => r.id));
    return rows.map((r) => toPublicCourse(r, imagesMap));
  } catch (err) {
    console.error("Erro ao consultar cursos em destaque no Neon:", err);
    return [];
  }
}

export interface PublicCoursesQueryResult {
  items: PublicCourse[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  areas: string[];
  durationsOrWorkloads: string[];
}

export async function queryPublicCourses(params: {
  categorySlug: string;
  q?: string;
  area?: string;
  time?: string;
  page?: number;
  limit?: number;
}): Promise<PublicCoursesQueryResult> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const limit = Math.min(Math.max(params.limit ?? 24, 1), 60);
  const page = Math.max(params.page ?? 1, 1);

  if (!isDatabaseConfigured()) {
    return {
      items: [],
      total: 0,
      page,
      limit,
      hasMore: false,
      areas: [],
      durationsOrWorkloads: [],
    };
  }

  try {
    const sql = getSql();
    const q = params.q?.trim() ?? "";
    const qPattern = q ? `%${q}%` : "";
    const area = params.area?.trim() ?? "";
    const time = params.time?.trim() ?? "";
    const offset = (page - 1) * limit;

    const filterMetaRows = (await sql`
      SELECT DISTINCT area, COALESCE(duration, workload) AS time_val
      FROM courses
      WHERE category_slug = ${params.categorySlug}
        AND status = 'ativo'
        AND is_for_sale = true
    `) as Array<{ area: string | null; time_val: string | null }>;

    const areas = Array.from(
      new Set(
        filterMetaRows.map((r) => r.area).filter((v): v is string => Boolean(v))
      )
    ).sort((a, b) => a.localeCompare(b, "pt-BR"));

    const durationsOrWorkloads = Array.from(
      new Set(
        filterMetaRows
          .map((r) => r.time_val)
          .filter((v): v is string => Boolean(v))
      )
    ).sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

    const countRows = (await sql`
      SELECT COUNT(*)::int AS total
      FROM courses
      WHERE category_slug = ${params.categorySlug}
        AND status = 'ativo'
        AND is_for_sale = true
        AND (${qPattern} = '' OR name ILIKE ${qPattern} OR short_description ILIKE ${qPattern})
        AND (${area} = '' OR area = ${area})
        AND (${time} = '' OR COALESCE(duration, workload) = ${time})
    `) as Array<{ total: number }>;

    const total = Number(countRows[0]?.total ?? 0);

    const rows = (await sql`
      SELECT
        id, category_slug, slug, name, short_description, long_description,
        duration, workload, area, price_cents
      FROM courses
      WHERE category_slug = ${params.categorySlug}
        AND status = 'ativo'
        AND is_for_sale = true
        AND (${qPattern} = '' OR name ILIKE ${qPattern} OR short_description ILIKE ${qPattern})
        AND (${area} = '' OR area = ${area})
        AND (${time} = '' OR COALESCE(duration, workload) = ${time})
      ORDER BY name ASC
      LIMIT ${limit}
      OFFSET ${offset}
    `) as RawCourseRow[];

    const imagesMap = await fetchImagesForCourseIds(rows.map((r) => r.id));
    const items = rows.map((r) => toPublicCourse(r, imagesMap));

    return {
      items,
      total,
      page,
      limit,
      hasMore: offset + items.length < total,
      areas,
      durationsOrWorkloads,
    };
  } catch (err) {
    console.error("Erro ao consultar cursos no Neon:", err);
    return {
      items: [],
      total: 0,
      page,
      limit,
      hasMore: false,
      areas: [],
      durationsOrWorkloads: [],
    };
  }
}

export async function getPublicCourseBySlug(
  categorySlug: string,
  courseSlug: string
): Promise<PublicCourse | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  if (!isDatabaseConfigured()) return null;

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT
        id, category_slug, slug, name, short_description, long_description,
        duration, workload, area, price_cents
      FROM courses
      WHERE category_slug = ${categorySlug}
        AND slug = ${courseSlug}
        AND status = 'ativo'
        AND is_for_sale = true
      LIMIT 1
    `) as RawCourseRow[];

    const row = rows[0];
    if (!row) return null;

    const imagesMap = await fetchImagesForCourseIds([row.id]);
    return toPublicCourse(row, imagesMap);
  } catch (err) {
    console.error("Erro ao buscar curso por slug:", err);
    return null;
  }
}

// ────────────────────────────────────────────────────────────
// Admin Queries & Mutations
// ────────────────────────────────────────────────────────────

export async function listAdminCourses(): Promise<AdminCourseRecord[]> {
  if (!isDatabaseConfigured()) return [];
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, category_slug, slug, name, short_description, long_description,
      duration, workload, area, price_cents, download_url, is_for_sale,
      status, created_at, updated_at
    FROM courses
    ORDER BY is_for_sale DESC, name ASC
  `) as RawCourseRow[];

  const imagesMap = await fetchImagesForCourseIds(rows.map((r) => r.id));

  return rows.map((row) => ({
    ...toPublicCourse(row, imagesMap),
    downloadUrl: row.download_url ?? null,
    isForSale: Boolean(row.is_for_sale),
    status: row.status === "inativo" ? "inativo" : "ativo",
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }));
}

export interface UpsertCourseInput {
  categorySlug: string;
  name: string;
  shortDescription?: string;
  longDescription?: string;
  duration?: string | null;
  workload?: string | null;
  area?: string | null;
  priceCents?: number | null;
  downloadUrl?: string | null;
  isForSale: boolean;
  status: "ativo" | "inativo";
  images: Array<{ imageUrl: string; altText?: string }>;
}

async function generateUniqueSlug(
  categorySlug: string,
  name: string,
  excludeId?: string
): Promise<string> {
  const sql = getSql();
  const base = slugifyCourseName(name) || "curso";
  let candidate = base;
  let suffix = 2;

  while (true) {
    const rows = (await sql`
      SELECT id FROM courses
      WHERE category_slug = ${categorySlug} AND slug = ${candidate}
      LIMIT 1
    `) as Array<{ id: string }>;

    if (rows.length === 0 || (excludeId && rows[0]?.id === excludeId)) {
      return candidate;
    }
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

async function replaceCourseImages(
  courseId: string,
  images: Array<{ imageUrl: string; altText?: string }>
) {
  const sql = getSql();
  const previousRows = (await sql`
    SELECT image_url FROM course_images WHERE course_id = ${courseId}::uuid
  `) as Array<{ image_url: string }>;

  await sql`DELETE FROM course_images WHERE course_id = ${courseId}::uuid`;

  const limited = images
    .filter((img) => img.imageUrl.trim() !== "")
    .slice(0, 5);

  for (let i = 0; i < limited.length; i += 1) {
    const img = limited[i];
    await sql`
      INSERT INTO course_images (course_id, image_url, alt_text, sort_order)
      VALUES (${courseId}::uuid, ${img.imageUrl.trim()}, ${img.altText?.trim() ?? ""}, ${i})
    `;
  }

  const nextUrls = new Set(limited.map((img) => img.imageUrl.trim()));
  const removedUrls = previousRows
    .map((r) => r.image_url)
    .filter((url) => !nextUrls.has(url));
  await deleteOrphanedMediaByUrls(removedUrls);
}

export async function createAdminCourse(
  input: UpsertCourseInput
): Promise<AdminCourseRecord> {
  const sql = getSql();
  const slug = await generateUniqueSlug(input.categorySlug, input.name);

  const inserted = (await sql`
    INSERT INTO courses (
      category_slug, slug, name, short_description, long_description,
      duration, workload, area, price_cents, download_url, is_for_sale, status
    ) VALUES (
      ${input.categorySlug},
      ${slug},
      ${input.name.trim()},
      ${input.shortDescription?.trim() ?? ""},
      ${input.longDescription?.trim() ?? ""},
      ${input.duration?.trim() || null},
      ${input.workload?.trim() || null},
      ${input.area?.trim() || null},
      ${input.priceCents ?? null},
      ${input.downloadUrl?.trim() || null},
      ${input.isForSale},
      ${input.status}
    )
    RETURNING
      id, category_slug, slug, name, short_description, long_description,
      duration, workload, area, price_cents, download_url, is_for_sale,
      status, created_at, updated_at
  `) as RawCourseRow[];

  const row = inserted[0];
  await replaceCourseImages(row.id, input.images);
  const imagesMap = await fetchImagesForCourseIds([row.id]);

  return {
    ...toPublicCourse(row, imagesMap),
    downloadUrl: row.download_url ?? null,
    isForSale: Boolean(row.is_for_sale),
    status: row.status === "inativo" ? "inativo" : "ativo",
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function updateAdminCourse(
  id: string,
  input: UpsertCourseInput
): Promise<AdminCourseRecord | null> {
  const sql = getSql();
  const slug = await generateUniqueSlug(input.categorySlug, input.name, id);

  const updated = (await sql`
    UPDATE courses SET
      category_slug = ${input.categorySlug},
      slug = ${slug},
      name = ${input.name.trim()},
      short_description = ${input.shortDescription?.trim() ?? ""},
      long_description = ${input.longDescription?.trim() ?? ""},
      duration = ${input.duration?.trim() || null},
      workload = ${input.workload?.trim() || null},
      area = ${input.area?.trim() || null},
      price_cents = ${input.priceCents ?? null},
      download_url = ${input.downloadUrl?.trim() || null},
      is_for_sale = ${input.isForSale},
      status = ${input.status},
      updated_at = now()
    WHERE id = ${id}::uuid
    RETURNING
      id, category_slug, slug, name, short_description, long_description,
      duration, workload, area, price_cents, download_url, is_for_sale,
      status, created_at, updated_at
  `) as RawCourseRow[];

  const row = updated[0];
  if (!row) return null;

  await replaceCourseImages(row.id, input.images);
  const imagesMap = await fetchImagesForCourseIds([row.id]);

  return {
    ...toPublicCourse(row, imagesMap),
    downloadUrl: row.download_url ?? null,
    isForSale: Boolean(row.is_for_sale),
    status: row.status === "inativo" ? "inativo" : "ativo",
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function upsertCourseByCategoryAndSlug(
  input: UpsertCourseInput
): Promise<{ course: AdminCourseRecord; action: "created" | "updated" }> {
  const sql = getSql();
  const slug = slugifyCourseName(input.name) || "curso";

  const existing = (await sql`
    SELECT id FROM courses
    WHERE category_slug = ${input.categorySlug} AND slug = ${slug}
    LIMIT 1
  `) as Array<{ id: string }>;

  if (existing.length > 0) {
    const updated = await updateAdminCourse(existing[0].id, input);
    if (!updated) {
      throw new Error("Falha ao atualizar curso existente.");
    }
    return { course: updated, action: "updated" };
  }

  const created = await createAdminCourse(input);
  return { course: created, action: "created" };
}

export async function deleteAdminCourse(id: string): Promise<boolean> {
  const sql = getSql();
  const previousRows = (await sql`
    SELECT image_url FROM course_images WHERE course_id = ${id}::uuid
  `) as Array<{ image_url: string }>;

  const deleted = (await sql`
    DELETE FROM courses WHERE id = ${id}::uuid RETURNING id
  `) as Array<{ id: string }>;

  if (deleted.length > 0) {
    await deleteOrphanedMediaByUrls(previousRows.map((r) => r.image_url));
    return true;
  }
  return false;
}

/**
 * Importa os 567 cursos de courses-data.ts para o Neon como rascunhos
 * (is_for_sale = false) sem duplicar os já existentes.
 */
export async function seedBaseCatalogIntoNeon(): Promise<{
  inserted: number;
  skipped: number;
}> {
  const sql = getSql();
  let inserted = 0;
  let skipped = 0;

  for (const cat of CATEGORIES_CONFIG) {
    const items = COURSES_CATALOG[cat.catalogKey] ?? [];
    for (const item of items) {
      const baseSlug = slugifyCourseName(item.name) || "curso";
      const rows = (await sql`
        INSERT INTO courses (
          category_slug, slug, name, duration, workload, area,
          is_for_sale, status
        ) VALUES (
          ${cat.slug},
          ${baseSlug},
          ${item.name.trim()},
          ${item.duration ?? null},
          ${item.workload ?? null},
          ${item.area ?? null},
          false,
          'ativo'
        )
        ON CONFLICT (category_slug, slug) DO NOTHING
        RETURNING id
      `) as Array<{ id: string }>;

      if (rows.length > 0) inserted += 1;
      else skipped += 1;
    }
  }

  return { inserted, skipped };
}

// ────────────────────────────────────────────────────────────
// Orders (Pix / WhatsApp checkout + Admin Manual Release)
// ────────────────────────────────────────────────────────────

export async function createOrderForCourse(input: {
  courseId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
}): Promise<OrderPublicView | null> {
  const sql = getSql();

  const courseRows = (await sql`
    SELECT id, category_slug, slug, name, workload, duration, price_cents, is_for_sale, status
    FROM courses
    WHERE id = ${input.courseId}::uuid
      AND status = 'ativo'
      AND is_for_sale = true
    LIMIT 1
  `) as Array<{
    id: string;
    category_slug: string;
    slug: string;
    name: string;
    workload: string | null;
    duration: string | null;
    price_cents: number | null;
  }>;

  const course = courseRows[0];
  if (!course || course.price_cents === null) return null;

  const accessToken = crypto.randomBytes(24).toString("hex");
  const codeSuffix = crypto.randomInt(1000, 9999);
  const now = new Date();
  const ym = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
  const orderCode = `UME-${ym}-${codeSuffix}`;

  const inserted = (await sql`
    INSERT INTO orders (
      order_code, course_id, buyer_name, buyer_email, buyer_phone,
      amount_cents, access_token, status
    ) VALUES (
      ${orderCode},
      ${course.id}::uuid,
      ${input.buyerName.trim()},
      ${input.buyerEmail.trim()},
      ${input.buyerPhone.trim()},
      ${course.price_cents},
      ${accessToken},
      'pending'
    )
    RETURNING
      order_code, access_token, course_id, buyer_name, buyer_email,
      buyer_phone, amount_cents, status, paid_at, created_at
  `) as Array<{
    order_code: string;
    access_token: string;
    course_id: string;
    buyer_name: string;
    buyer_email: string;
    buyer_phone: string;
    amount_cents: number;
    status: "pending" | "paid" | "canceled";
    paid_at: Date | string | null;
    created_at: Date | string;
  }>;

  const ord = inserted[0];
  return {
    orderCode: ord.order_code,
    accessToken: ord.access_token,
    courseId: ord.course_id,
    courseName: course.name,
    categorySlug: course.category_slug,
    courseSlug: course.slug,
    courseWorkload: course.workload?.trim() || course.duration?.trim() || null,
    certificateEligible: Boolean(resolveSegmentForCategory(course.category_slug)),
    certificate: null,
    buyerName: ord.buyer_name,
    buyerEmail: ord.buyer_email,
    buyerPhone: ord.buyer_phone,
    amountCents: ord.amount_cents,
    status: ord.status,
    paidAt: ord.paid_at ? toIso(ord.paid_at) : null,
    createdAt: toIso(ord.created_at),
    downloadUrl: null,
  };
}

export async function getOrderByToken(
  token: string
): Promise<OrderPublicView | null> {
  if (!isDatabaseConfigured() || !token.trim()) return null;

  const sql = getSql();
  const rows = (await sql`
    SELECT
      o.id AS order_id, o.order_code, o.access_token, o.course_id, o.buyer_name, o.buyer_email,
      o.buyer_phone, o.amount_cents, o.status, o.paid_at, o.created_at,
      c.name AS course_name, c.category_slug, c.slug AS course_slug,
      c.workload, c.duration, c.download_url
    FROM orders o
    JOIN courses c ON c.id = o.course_id
    WHERE o.access_token = ${token.trim()}
    LIMIT 1
  `) as Array<{
    order_id: string;
    order_code: string;
    access_token: string;
    course_id: string;
    buyer_name: string;
    buyer_email: string;
    buyer_phone: string;
    amount_cents: number;
    status: "pending" | "paid" | "canceled";
    paid_at: Date | string | null;
    created_at: Date | string;
    course_name: string;
    category_slug: string;
    course_slug: string;
    workload: string | null;
    duration: string | null;
    download_url: string | null;
  }>;

  const row = rows[0];
  if (!row) return null;

  const certificateEligible = Boolean(
    resolveSegmentForCategory(row.category_slug)
  );
  const certificate =
    row.status === "paid" && certificateEligible
      ? await getCertificateByOrderId(row.order_id)
      : null;

  return {
    orderCode: row.order_code,
    accessToken: row.access_token,
    courseId: row.course_id,
    courseName: row.course_name,
    categorySlug: row.category_slug,
    courseSlug: row.course_slug,
    courseWorkload: row.workload?.trim() || row.duration?.trim() || null,
    certificateEligible,
    certificate,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    amountCents: row.amount_cents,
    status: row.status,
    paidAt: row.paid_at ? toIso(row.paid_at) : null,
    createdAt: toIso(row.created_at),
    // Segurança: só libera o link do Google Drive se o pagamento foi aprovado
    downloadUrl: row.status === "paid" ? row.download_url : null,
  };
}

export async function listAdminOrders(): Promise<AdminOrderRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      o.id, o.order_code, o.access_token, o.course_id, o.buyer_name, o.buyer_email,
      o.buyer_phone, o.amount_cents, o.status, o.paid_at, o.created_at,
      c.name AS course_name, c.category_slug, c.slug AS course_slug,
      c.workload, c.duration, c.download_url,
      cert.id AS cert_id, cert.validation_code AS cert_code
    FROM orders o
    JOIN courses c ON c.id = o.course_id
    LEFT JOIN certificates cert ON cert.order_id = o.id
    ORDER BY
      CASE WHEN o.status = 'pending' THEN 0 ELSE 1 END,
      o.created_at DESC
  `) as Array<{
    id: string;
    order_code: string;
    access_token: string;
    course_id: string;
    buyer_name: string;
    buyer_email: string;
    buyer_phone: string;
    amount_cents: number;
    status: "pending" | "paid" | "canceled";
    paid_at: Date | string | null;
    created_at: Date | string;
    course_name: string;
    category_slug: string;
    course_slug: string;
    workload: string | null;
    duration: string | null;
    download_url: string | null;
    cert_id: string | null;
    cert_code: string | null;
  }>;

  return rows.map((row) => ({
    id: row.id,
    orderCode: row.order_code,
    accessToken: row.access_token,
    courseId: row.course_id,
    courseName: row.course_name,
    categorySlug: row.category_slug,
    courseSlug: row.course_slug,
    courseWorkload: row.workload?.trim() || row.duration?.trim() || null,
    certificateEligible: Boolean(resolveSegmentForCategory(row.category_slug)),
    certificate:
      row.cert_id && row.cert_code
        ? {
            id: row.cert_id,
            validationCode: row.cert_code,
            segmentKey:
              resolveSegmentForCategory(row.category_slug)?.key ??
              row.category_slug,
            segmentLabel:
              resolveSegmentForCategory(row.category_slug)?.label ??
              row.category_slug,
            validationMode: "basico",
            studentName: row.buyer_name,
            studentCpfMasked: null,
            hasCpf: false,
            startDate: "",
            endDate: "",
            courseName: row.course_name,
            workload: row.workload?.trim() || row.duration?.trim() || "",
            status: "valido",
            issuedAt: "",
          }
        : null,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    amountCents: row.amount_cents,
    status: row.status,
    paidAt: row.paid_at ? toIso(row.paid_at) : null,
    createdAt: toIso(row.created_at),
    downloadUrl: row.download_url,
  }));
}

export async function updateAdminOrderStatus(
  id: string,
  status: "pending" | "paid" | "canceled"
): Promise<boolean> {
  const sql = getSql();
  const updated = (await sql`
    UPDATE orders
    SET
      status = ${status},
      paid_at = CASE WHEN ${status} = 'paid' THEN COALESCE(paid_at, now()) ELSE NULL END
    WHERE id = ${id}::uuid
    RETURNING id
  `) as Array<{ id: string }>;
  return updated.length > 0;
}
