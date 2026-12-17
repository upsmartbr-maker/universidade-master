import { cacheLife, cacheTag } from "next/cache";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  DEFAULT_ABOUT_US_TEXT,
  DEFAULT_LGPD_TEXT,
  getDefaultSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings-config";

interface RawSiteSettingsRow {
  id: string;
  about_us_text: string;
  lgpd_text: string;
  social_instagram: string;
  social_facebook: string;
  social_linkedin: string;
  social_tiktok: string;
  social_kwai: string;
  updated_at: string | Date;
}

let ensureTablePromise: Promise<void> | null = null;

function mapRowToSettings(row: RawSiteSettingsRow): SiteSettings {
  return {
    aboutUsText: row.about_us_text || DEFAULT_ABOUT_US_TEXT,
    lgpdText: row.lgpd_text || DEFAULT_LGPD_TEXT,
    socialLinks: {
      instagram: row.social_instagram ?? "",
      facebook: row.social_facebook ?? "",
      linkedin: row.social_linkedin ?? "",
      tiktok: row.social_tiktok ?? "",
      kwai: row.social_kwai ?? "",
    },
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export async function ensureSiteSettingsTable(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!ensureTablePromise) {
    const sql = getSql();
    ensureTablePromise = (async () => {
      try {
        await sql`
          CREATE TABLE IF NOT EXISTS site_settings (
            id TEXT PRIMARY KEY DEFAULT 'default',
            about_us_text TEXT NOT NULL DEFAULT '',
            lgpd_text TEXT NOT NULL DEFAULT '',
            social_instagram TEXT NOT NULL DEFAULT '',
            social_facebook TEXT NOT NULL DEFAULT '',
            social_linkedin TEXT NOT NULL DEFAULT '',
            social_tiktok TEXT NOT NULL DEFAULT '',
            social_kwai TEXT NOT NULL DEFAULT '',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
          )
        `;
      } catch (err) {
        // Concurrent build workers calling CREATE TABLE IF NOT EXISTS can race on pg_type (23505)
        const pgCode = (err as { code?: string } | null)?.code;
        if (pgCode !== "23505") {
          throw err;
        }
      }

      await sql`
        INSERT INTO site_settings (
          id, about_us_text, lgpd_text,
          social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai
        ) VALUES (
          'default',
          ${DEFAULT_ABOUT_US_TEXT},
          ${DEFAULT_LGPD_TEXT},
          '', '', '', '', ''
        )
        ON CONFLICT (id) DO NOTHING
      `;
    })().catch((err) => {
      ensureTablePromise = null;
      throw err;
    });
  }
  await ensureTablePromise;
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("minutes");

  if (!isDatabaseConfigured()) {
    return getDefaultSiteSettings();
  }

  try {
    const sql = getSql();
    let rows: RawSiteSettingsRow[];
    try {
      rows = (await sql`
        SELECT
          id, about_us_text, lgpd_text,
          social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai,
          updated_at
        FROM site_settings
        WHERE id = 'default'
        LIMIT 1
      `) as RawSiteSettingsRow[];
    } catch (err) {
      const pgCode = (err as { code?: string } | null)?.code;
      if (pgCode !== "42P01") {
        throw err;
      }
      await ensureSiteSettingsTable();
      rows = (await sql`
        SELECT
          id, about_us_text, lgpd_text,
          social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai,
          updated_at
        FROM site_settings
        WHERE id = 'default'
        LIMIT 1
      `) as RawSiteSettingsRow[];
    }

    if (!rows[0]) {
      await ensureSiteSettingsTable();
      return getDefaultSiteSettings();
    }
    return mapRowToSettings(rows[0]);
  } catch (err) {
    console.error("Erro ao consultar site_settings no Neon:", err);
    return getDefaultSiteSettings();
  }
}

export async function getAdminSiteSettings(): Promise<SiteSettings> {
  if (!isDatabaseConfigured()) {
    return getDefaultSiteSettings();
  }
  await ensureSiteSettingsTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id, about_us_text, lgpd_text,
      social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai,
      updated_at
    FROM site_settings
    WHERE id = 'default'
    LIMIT 1
  `) as RawSiteSettingsRow[];

  return rows[0] ? mapRowToSettings(rows[0]) : getDefaultSiteSettings();
}

export async function upsertAdminSiteSettings(input: {
  aboutUsText: string;
  lgpdText: string;
  socialInstagram: string;
  socialFacebook: string;
  socialLinkedin: string;
  socialTiktok: string;
  socialKwai: string;
}): Promise<SiteSettings> {
  await ensureSiteSettingsTable();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO site_settings (
      id, about_us_text, lgpd_text,
      social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai,
      updated_at
    ) VALUES (
      'default',
      ${input.aboutUsText},
      ${input.lgpdText},
      ${input.socialInstagram},
      ${input.socialFacebook},
      ${input.socialLinkedin},
      ${input.socialTiktok},
      ${input.socialKwai},
      now()
    )
    ON CONFLICT (id) DO UPDATE SET
      about_us_text = EXCLUDED.about_us_text,
      lgpd_text = EXCLUDED.lgpd_text,
      social_instagram = EXCLUDED.social_instagram,
      social_facebook = EXCLUDED.social_facebook,
      social_linkedin = EXCLUDED.social_linkedin,
      social_tiktok = EXCLUDED.social_tiktok,
      social_kwai = EXCLUDED.social_kwai,
      updated_at = now()
    RETURNING
      id, about_us_text, lgpd_text,
      social_instagram, social_facebook, social_linkedin, social_tiktok, social_kwai,
      updated_at
  `) as RawSiteSettingsRow[];

  return mapRowToSettings(rows[0]);
}
