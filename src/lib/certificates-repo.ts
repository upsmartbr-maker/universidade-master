import crypto from "node:crypto";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  CERTIFICATE_SEGMENTS,
  formatCpf,
  getSegmentConfig,
  isValidCpf,
  maskCpf,
  normalizeCpfDigits,
  resolveSegmentForCategory,
  type AdminCertificateRecord,
  type CertificatePublicView,
  type CertificateSegmentKey,
  type CertificateTemplateRecord,
} from "@/lib/certificate-config";
import { deleteOrphanedMediaByUrls } from "@/lib/media-repo";

export interface CertificatePdfPayload {
  certificate: {
    id: string;
    validationCode: string;
    segmentKey: string;
    studentName: string;
    studentCpf: string | null;
    startDate: string;
    endDate: string;
    courseName: string;
    workload: string;
    courseSyllabus: string;
    issuedAt: string;
  };
  template: CertificateTemplateRecord;
}

let ensureTablesPromise: Promise<void> | null = null;

function toIsoDateOnly(val: string | Date): string {
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  return String(val).slice(0, 10);
}

function toIsoTimestamp(val: string | Date): string {
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

/**
 * Ensures certificate_templates and certificates exist in Neon PostgreSQL and
 * seeds the built-in default A4 templates for enabled segments on first run.
 */
export async function ensureCertificateTables(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!ensureTablesPromise) {
    const sql = getSql();
    ensureTablesPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS certificate_templates (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          segment_key TEXT NOT NULL UNIQUE,
          segment_label TEXT NOT NULL,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL DEFAULT '',
          body_template TEXT NOT NULL,
          signer_name TEXT NOT NULL DEFAULT 'Diretoria Acadêmica',
          signer_role TEXT NOT NULL DEFAULT 'Universidade Master Educação',
          accent_color TEXT NOT NULL DEFAULT '#0B1437',
          background_image_url TEXT,
          signature_image_url TEXT,
          include_back_page BOOLEAN NOT NULL DEFAULT true,
          is_active BOOLEAN NOT NULL DEFAULT true,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS certificates (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          validation_code TEXT NOT NULL UNIQUE,
          order_id UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
          course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
          category_slug TEXT NOT NULL,
          segment_key TEXT NOT NULL,
          template_id UUID REFERENCES certificate_templates(id) ON DELETE SET NULL,
          student_name TEXT NOT NULL,
          student_cpf TEXT,
          start_date DATE NOT NULL,
          end_date DATE NOT NULL,
          course_name TEXT NOT NULL,
          workload TEXT,
          course_syllabus TEXT NOT NULL DEFAULT '',
          extra_data JSONB NOT NULL DEFAULT '{}'::jsonb,
          status TEXT NOT NULL DEFAULT 'valido' CHECK (status IN ('valido', 'revogado')),
          issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_certificates_code
          ON certificates (validation_code)
      `;

      for (const seg of CERTIFICATE_SEGMENTS) {
        await sql`
          INSERT INTO certificate_templates (
            segment_key, segment_label, title, subtitle, body_template,
            signer_name, signer_role, accent_color, include_back_page, is_active
          ) VALUES (
            ${seg.key},
            ${seg.label},
            ${seg.defaultTitle},
            ${seg.defaultSubtitle},
            ${seg.defaultBodyTemplate},
            'Diretoria Acadêmica',
            'Universidade Master Educação',
            '#0B1437',
            true,
            true
          )
          ON CONFLICT (segment_key) DO NOTHING
        `;
      }
    })().catch((err) => {
      ensureTablesPromise = null;
      throw err;
    });
  }
  await ensureTablesPromise;
}

interface RawTemplateRow {
  id: string;
  segment_key: CertificateSegmentKey;
  segment_label: string;
  title: string;
  subtitle: string;
  body_template: string;
  signer_name: string;
  signer_role: string;
  accent_color: string;
  background_image_url: string | null;
  signature_image_url: string | null;
  include_back_page: boolean;
  is_active: boolean;
  updated_at: string | Date;
}

function mapTemplateRow(row: RawTemplateRow): CertificateTemplateRecord {
  return {
    id: row.id,
    segmentKey: row.segment_key,
    segmentLabel: row.segment_label,
    title: row.title,
    subtitle: row.subtitle,
    bodyTemplate: row.body_template,
    signerName: row.signer_name,
    signerRole: row.signer_role,
    accentColor: row.accent_color || "#0B1437",
    backgroundImageUrl: row.background_image_url ?? null,
    signatureImageUrl: row.signature_image_url ?? null,
    includeBackPage: Boolean(row.include_back_page),
    isActive: Boolean(row.is_active),
    updatedAt: toIsoTimestamp(row.updated_at),
  };
}

export async function listCertificateTemplates(): Promise<
  CertificateTemplateRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, segment_key, segment_label, title, subtitle, body_template,
      signer_name, signer_role, accent_color, background_image_url,
      signature_image_url, include_back_page, is_active, updated_at
    FROM certificate_templates
    ORDER BY segment_key ASC
  `) as RawTemplateRow[];

  return rows.map(mapTemplateRow);
}

export async function getCertificateTemplateBySegment(
  segmentKey: CertificateSegmentKey
): Promise<CertificateTemplateRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, segment_key, segment_label, title, subtitle, body_template,
      signer_name, signer_role, accent_color, background_image_url,
      signature_image_url, include_back_page, is_active, updated_at
    FROM certificate_templates
    WHERE segment_key = ${segmentKey}
    LIMIT 1
  `) as RawTemplateRow[];

  return rows[0] ? mapTemplateRow(rows[0]) : null;
}

export interface UpsertCertificateTemplateInput {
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
}

export async function upsertCertificateTemplate(
  segmentKey: CertificateSegmentKey,
  input: UpsertCertificateTemplateInput
): Promise<CertificateTemplateRecord | null> {
  const seg = getSegmentConfig(segmentKey);
  if (!seg || !isDatabaseConfigured()) return null;

  await ensureCertificateTables();
  const sql = getSql();

  const existing = await getCertificateTemplateBySegment(segmentKey);
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(input.accentColor.trim())
    ? input.accentColor.trim()
    : "#0B1437";

  const rows = (await sql`
    INSERT INTO certificate_templates (
      segment_key, segment_label, title, subtitle, body_template,
      signer_name, signer_role, accent_color, background_image_url,
      signature_image_url, include_back_page, is_active, updated_at
    ) VALUES (
      ${seg.key},
      ${seg.label},
      ${input.title.trim() || seg.defaultTitle},
      ${input.subtitle.trim()},
      ${input.bodyTemplate.trim() || seg.defaultBodyTemplate},
      ${input.signerName.trim() || "Diretoria Acadêmica"},
      ${input.signerRole.trim() || "Universidade Master Educação"},
      ${safeColor},
      ${input.backgroundImageUrl?.trim() || null},
      ${input.signatureImageUrl?.trim() || null},
      ${input.includeBackPage},
      ${input.isActive},
      now()
    )
    ON CONFLICT (segment_key) DO UPDATE SET
      title = EXCLUDED.title,
      subtitle = EXCLUDED.subtitle,
      body_template = EXCLUDED.body_template,
      signer_name = EXCLUDED.signer_name,
      signer_role = EXCLUDED.signer_role,
      accent_color = EXCLUDED.accent_color,
      background_image_url = EXCLUDED.background_image_url,
      signature_image_url = EXCLUDED.signature_image_url,
      include_back_page = EXCLUDED.include_back_page,
      is_active = EXCLUDED.is_active,
      updated_at = now()
    RETURNING
      id, segment_key, segment_label, title, subtitle, body_template,
      signer_name, signer_role, accent_color, background_image_url,
      signature_image_url, include_back_page, is_active, updated_at
  `) as RawTemplateRow[];

  if (existing) {
    const removedUrls: string[] = [];
    const nextBg = input.backgroundImageUrl?.trim() || null;
    const nextSig = input.signatureImageUrl?.trim() || null;
    if (existing.backgroundImageUrl && existing.backgroundImageUrl !== nextBg) {
      removedUrls.push(existing.backgroundImageUrl);
    }
    if (existing.signatureImageUrl && existing.signatureImageUrl !== nextSig) {
      removedUrls.push(existing.signatureImageUrl);
    }
    if (removedUrls.length > 0) {
      await deleteOrphanedMediaByUrls(removedUrls).catch(() => undefined);
    }
  }

  return rows[0] ? mapTemplateRow(rows[0]) : null;
}

interface RawCertificateRow {
  id: string;
  validation_code: string;
  order_id: string;
  order_code?: string;
  course_id: string;
  category_slug: string;
  segment_key: string;
  template_id: string | null;
  student_name: string;
  student_cpf: string | null;
  start_date: string | Date;
  end_date: string | Date;
  course_name: string;
  workload: string | null;
  course_syllabus: string;
  status: "valido" | "revogado";
  issued_at: string | Date;
}

function mapCertificatePublic(row: RawCertificateRow): CertificatePublicView {
  const seg = getSegmentConfig(row.segment_key);
  const masked = maskCpf(row.student_cpf);
  return {
    id: row.id,
    validationCode: row.validation_code,
    segmentKey: row.segment_key,
    segmentLabel: seg?.label ?? row.segment_key,
    validationMode: seg?.validationMode ?? "basico",
    studentName: row.student_name,
    studentCpfMasked: masked,
    hasCpf: Boolean(masked),
    startDate: toIsoDateOnly(row.start_date),
    endDate: toIsoDateOnly(row.end_date),
    courseName: row.course_name,
    workload: row.workload?.trim() || "Conforme ementa do curso",
    status: row.status === "revogado" ? "revogado" : "valido",
    issuedAt: toIsoTimestamp(row.issued_at),
  };
}

function generateValidationCode(prefix: string): string {
  const yr = String(new Date().getFullYear()).slice(-2);
  const token = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()
    .slice(0, 6);
  return `UME-${prefix}-${yr}-${token}`;
}

export async function getCertificateByOrderId(
  orderId: string
): Promise<CertificatePublicView | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, validation_code, order_id, course_id, category_slug, segment_key,
      template_id, student_name, student_cpf, start_date, end_date,
      course_name, workload, course_syllabus, status, issued_at
    FROM certificates
    WHERE order_id = ${orderId}::uuid
    LIMIT 1
  `) as RawCertificateRow[];

  return rows[0] ? mapCertificatePublic(rows[0]) : null;
}

export async function getCertificateByCode(
  rawCode: string
): Promise<CertificatePublicView | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code || !isDatabaseConfigured()) return null;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, validation_code, order_id, course_id, category_slug, segment_key,
      template_id, student_name, student_cpf, start_date, end_date,
      course_name, workload, course_syllabus, status, issued_at
    FROM certificates
    WHERE UPPER(validation_code) = ${code}
    LIMIT 1
  `) as RawCertificateRow[];

  return rows[0] ? mapCertificatePublic(rows[0]) : null;
}

export type IssueCertificateResult =
  | { ok: true; certificate: CertificatePublicView }
  | { ok: false; status: number; error: string };

export async function issueCertificateForOrderToken(input: {
  token: string;
  studentName: string;
  studentCpf?: string;
  startDate: string;
  endDate: string;
}): Promise<IssueCertificateResult> {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Banco de dados não configurado.",
    };
  }

  const studentName = input.studentName.trim();
  if (studentName.length < 3 || studentName.length > 140) {
    return {
      ok: false,
      status: 400,
      error: "Informe o nome completo do aluno (entre 3 e 140 caracteres).",
    };
  }

  const rawCpf = input.studentCpf?.trim() ?? "";
  let normalizedCpf: string | null = null;
  if (rawCpf !== "") {
    if (!isValidCpf(rawCpf)) {
      return {
        ok: false,
        status: 400,
        error: "O CPF informado é inválido. Deixe em branco se preferir omitir.",
      };
    }
    normalizedCpf = normalizeCpfDigits(rawCpf);
  }

  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoRegex.test(input.startDate) || !isoRegex.test(input.endDate)) {
    return {
      ok: false,
      status: 400,
      error: "Informe datas válidas de início e término do curso.",
    };
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  if (input.startDate > input.endDate) {
    return {
      ok: false,
      status: 400,
      error: "A data de início não pode ser posterior à data de término.",
    };
  }
  if (input.endDate > todayIso) {
    return {
      ok: false,
      status: 400,
      error: "A data de término não pode estar no futuro.",
    };
  }

  await ensureCertificateTables();
  const sql = getSql();

  const orderRows = (await sql`
    SELECT
      o.id AS order_id, o.status AS order_status, o.course_id,
      c.name AS course_name, c.category_slug, c.workload, c.duration,
      c.long_description
    FROM orders o
    JOIN courses c ON c.id = o.course_id
    WHERE o.access_token = ${input.token.trim()}
    LIMIT 1
  `) as Array<{
    order_id: string;
    order_status: "pending" | "paid" | "canceled";
    course_id: string;
    course_name: string;
    category_slug: string;
    workload: string | null;
    duration: string | null;
    long_description: string;
  }>;

  const ord = orderRows[0];
  if (!ord) {
    return { ok: false, status: 404, error: "Pedido não encontrado." };
  }
  if (ord.order_status !== "paid") {
    return {
      ok: false,
      status: 403,
      error:
        "A emissão do certificado é liberada somente após a confirmação do pagamento.",
    };
  }

  const seg = resolveSegmentForCategory(ord.category_slug);
  if (!seg) {
    return {
      ok: false,
      status: 400,
      error:
        "A emissão automática de certificado ainda não está habilitada para esta modalidade de curso.",
    };
  }

  const existing = await getCertificateByOrderId(ord.order_id);
  if (existing) {
    return {
      ok: false,
      status: 409,
      error:
        "Este pedido já possui um certificado emitido. Caso precise corrigir algum dado, solicite a liberação à secretaria.",
    };
  }

  const template = await getCertificateTemplateBySegment(seg.key);
  if (template && !template.isActive) {
    return {
      ok: false,
      status: 400,
      error: "A emissão para este segmento está temporariamente desativada.",
    };
  }

  const workloadValue =
    ord.workload?.trim() || ord.duration?.trim() || "Carga horária conforme curso";
  const validationCode = generateValidationCode(seg.codePrefix);

  const inserted = (await sql`
    INSERT INTO certificates (
      validation_code, order_id, course_id, category_slug, segment_key,
      template_id, student_name, student_cpf, start_date, end_date,
      course_name, workload, course_syllabus, status
    ) VALUES (
      ${validationCode},
      ${ord.order_id}::uuid,
      ${ord.course_id}::uuid,
      ${ord.category_slug},
      ${seg.key},
      ${template?.id ?? null}::uuid,
      ${studentName},
      ${normalizedCpf},
      ${input.startDate}::date,
      ${input.endDate}::date,
      ${ord.course_name},
      ${workloadValue},
      ${ord.long_description ?? ""},
      'valido'
    )
    RETURNING
      id, validation_code, order_id, course_id, category_slug, segment_key,
      template_id, student_name, student_cpf, start_date, end_date,
      course_name, workload, course_syllabus, status, issued_at
  `) as RawCertificateRow[];

  return { ok: true, certificate: mapCertificatePublic(inserted[0]) };
}

export async function getCertificatePdfPayloadByOrderToken(
  token: string
): Promise<CertificatePdfPayload | null> {
  if (!isDatabaseConfigured() || !token.trim()) return null;
  await ensureCertificateTables();
  const sql = getSql();

  const rows = (await sql`
    SELECT
      cert.id, cert.validation_code, cert.segment_key, cert.student_name,
      cert.student_cpf, cert.start_date, cert.end_date, cert.course_name,
      cert.workload, cert.course_syllabus, cert.issued_at, cert.status
    FROM certificates cert
    JOIN orders o ON o.id = cert.order_id
    WHERE o.access_token = ${token.trim()}
      AND o.status = 'paid'
    LIMIT 1
  `) as Array<{
    id: string;
    validation_code: string;
    segment_key: CertificateSegmentKey;
    student_name: string;
    student_cpf: string | null;
    start_date: string | Date;
    end_date: string | Date;
    course_name: string;
    workload: string | null;
    course_syllabus: string;
    issued_at: string | Date;
    status: "valido" | "revogado";
  }>;

  const row = rows[0];
  if (!row || row.status !== "valido") return null;

  const template = await getCertificateTemplateBySegment(row.segment_key);
  if (!template) return null;

  return {
    certificate: {
      id: row.id,
      validationCode: row.validation_code,
      segmentKey: row.segment_key,
      studentName: row.student_name,
      studentCpf: row.student_cpf ? formatCpf(row.student_cpf) : null,
      startDate: toIsoDateOnly(row.start_date),
      endDate: toIsoDateOnly(row.end_date),
      courseName: row.course_name,
      workload: row.workload?.trim() || "Conforme ementa do curso",
      courseSyllabus: row.course_syllabus ?? "",
      issuedAt: toIsoTimestamp(row.issued_at),
    },
    template,
  };
}

export async function getCertificatePdfPayloadById(
  certificateId: string
): Promise<CertificatePdfPayload | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureCertificateTables();
  const sql = getSql();

  const rows = (await sql`
    SELECT
      id, validation_code, segment_key, student_name, student_cpf,
      start_date, end_date, course_name, workload, course_syllabus, issued_at
    FROM certificates
    WHERE id = ${certificateId}::uuid
    LIMIT 1
  `) as Array<{
    id: string;
    validation_code: string;
    segment_key: CertificateSegmentKey;
    student_name: string;
    student_cpf: string | null;
    start_date: string | Date;
    end_date: string | Date;
    course_name: string;
    workload: string | null;
    course_syllabus: string;
    issued_at: string | Date;
  }>;

  const row = rows[0];
  if (!row) return null;

  const template = await getCertificateTemplateBySegment(row.segment_key);
  if (!template) return null;

  return {
    certificate: {
      id: row.id,
      validationCode: row.validation_code,
      segmentKey: row.segment_key,
      studentName: row.student_name,
      studentCpf: row.student_cpf ? formatCpf(row.student_cpf) : null,
      startDate: toIsoDateOnly(row.start_date),
      endDate: toIsoDateOnly(row.end_date),
      courseName: row.course_name,
      workload: row.workload?.trim() || "Conforme ementa do curso",
      courseSyllabus: row.course_syllabus ?? "",
      issuedAt: toIsoTimestamp(row.issued_at),
    },
    template,
  };
}

export async function listAdminCertificates(): Promise<
  AdminCertificateRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureCertificateTables();
  const sql = getSql();

  const rows = (await sql`
    SELECT
      cert.id, cert.validation_code, cert.order_id, o.order_code,
      cert.course_id, cert.category_slug, cert.segment_key, cert.template_id,
      cert.student_name, cert.student_cpf, cert.start_date, cert.end_date,
      cert.course_name, cert.workload, cert.course_syllabus, cert.status,
      cert.issued_at
    FROM certificates cert
    JOIN orders o ON o.id = cert.order_id
    ORDER BY cert.issued_at DESC
  `) as Array<RawCertificateRow & { order_code: string }>;

  return rows.map((row) => ({
    ...mapCertificatePublic(row),
    orderId: row.order_id,
    orderCode: row.order_code,
    studentCpf: row.student_cpf ? formatCpf(row.student_cpf) : null,
    categorySlug: row.category_slug,
  }));
}

export async function updateCertificateStatus(
  id: string,
  status: "valido" | "revogado"
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    UPDATE certificates
    SET status = ${status}
    WHERE id = ${id}::uuid
    RETURNING id
  `) as Array<{ id: string }>;
  return rows.length > 0;
}

export async function deleteCertificateById(id: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM certificates WHERE id = ${id}::uuid RETURNING id
  `) as Array<{ id: string }>;
  return rows.length > 0;
}

export async function resetCertificateByOrderId(
  orderId: string
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureCertificateTables();
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM certificates WHERE order_id = ${orderId}::uuid RETURNING id
  `) as Array<{ id: string }>;
  return rows.length > 0;
}
