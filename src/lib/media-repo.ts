import { getSql, isDatabaseConfigured } from "@/lib/db";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MEDIA_URL_PREFIX = "/api/media/";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export interface MediaAssetRecord {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  data: Buffer;
}

let ensureTablePromise: Promise<void> | null = null;

/**
 * Ensures the media_assets table exists in PostgreSQL without requiring a
 * separate manual migration step on existing Neon databases.
 */
export async function ensureMediaTable(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!ensureTablePromise) {
    const sql = getSql();
    ensureTablePromise = sql`
      CREATE TABLE IF NOT EXISTS media_assets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `
      .then(() => undefined)
      .catch((err) => {
        ensureTablePromise = null;
        throw err;
      });
  }
  await ensureTablePromise;
}

function decodeBytea(raw: unknown): Buffer {
  if (Buffer.isBuffer(raw)) return raw;
  if (raw instanceof Uint8Array) return Buffer.from(raw);
  if (typeof raw === "string") {
    if (raw.startsWith("\\x")) {
      return Buffer.from(raw.slice(2), "hex");
    }
    return Buffer.from(raw, "base64");
  }
  throw new Error("Formato de dado binário inválido em media_assets.");
}

export async function saveMediaAsset(input: {
  filename: string;
  mimeType: string;
  data: Buffer;
}): Promise<{ id: string; url: string }> {
  await ensureMediaTable();
  const sql = getSql();
  const base64 = input.data.toString("base64");

  const rows = (await sql`
    INSERT INTO media_assets (filename, mime_type, size_bytes, data)
    VALUES (
      ${input.filename},
      ${input.mimeType},
      ${input.data.byteLength},
      decode(${base64}, 'base64')
    )
    RETURNING id
  `) as Array<{ id: string }>;

  const id = rows[0].id;
  return { id, url: `${MEDIA_URL_PREFIX}${id}` };
}

export async function getMediaAssetById(
  id: string
): Promise<MediaAssetRecord | null> {
  if (!UUID_REGEX.test(id) || !isDatabaseConfigured()) {
    return null;
  }

  await ensureMediaTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, filename, mime_type, size_bytes, data
    FROM media_assets
    WHERE id = ${id}::uuid
    LIMIT 1
  `) as Array<{
    id: string;
    filename: string;
    mime_type: string;
    size_bytes: number;
    data: unknown;
  }>;

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    filename: row.filename,
    mimeType: ALLOWED_IMAGE_MIME_TYPES.has(row.mime_type)
      ? row.mime_type
      : "application/octet-stream",
    sizeBytes: row.size_bytes,
    data: decodeBytea(row.data),
  };
}

export function extractMediaIdFromUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.startsWith(MEDIA_URL_PREFIX)) return null;
  const candidate = trimmed.slice(MEDIA_URL_PREFIX.length);
  return UUID_REGEX.test(candidate) ? candidate : null;
}

/**
 * Deletes media_assets entries for local /api/media/<id> URLs that are no
 * longer referenced by any row in course_images.
 */
export async function deleteOrphanedMediaByUrls(
  urls: string[]
): Promise<void> {
  const ids = Array.from(
    new Set(
      urls
        .map(extractMediaIdFromUrl)
        .filter((id): id is string => id !== null)
    )
  );
  if (ids.length === 0 || !isDatabaseConfigured()) return;

  await ensureMediaTable();
  const sql = getSql();
  await sql`
    DELETE FROM media_assets
    WHERE id = ANY(${ids}::uuid[])
      AND NOT EXISTS (
        SELECT 1
        FROM course_images
        WHERE image_url = ${MEDIA_URL_PREFIX} || media_assets.id::text
      )
  `;
}
