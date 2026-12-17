import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { invalidateSiteSettingsCache } from "@/lib/cache-invalidate";
import { isDatabaseConfigured } from "@/lib/db";
import {
  DEFAULT_ABOUT_US_TEXT,
  DEFAULT_LGPD_TEXT,
  normalizeSocialUrl,
  SOCIAL_NETWORKS,
  type SiteSocialLinks,
} from "@/lib/site-settings-config";
import {
  getAdminSiteSettings,
  upsertAdminSiteSettings,
} from "@/lib/site-settings-repo";

const MAX_TEXT_LENGTH = 20000;
const MAX_URL_LENGTH = 500;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  try {
    const settings = await getAdminSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("Erro ao carregar site_settings:", err);
    return NextResponse.json(
      { error: "Erro ao carregar configurações institucionais." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    aboutUsText?: string;
    lgpdText?: string;
    socialLinks?: Partial<SiteSocialLinks>;
  } | null;

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const aboutUsText = (body.aboutUsText ?? "").trim() || DEFAULT_ABOUT_US_TEXT;
  const lgpdText = (body.lgpdText ?? "").trim() || DEFAULT_LGPD_TEXT;

  if (aboutUsText.length > MAX_TEXT_LENGTH || lgpdText.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      {
        error: `Os textos de Quem Somos e LGPD devem ter no máximo ${MAX_TEXT_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  const normalizedSocial: SiteSocialLinks = {
    instagram: "",
    facebook: "",
    linkedin: "",
    tiktok: "",
    kwai: "",
  };

  for (const net of SOCIAL_NETWORKS) {
    const rawValue = body.socialLinks?.[net.key] ?? "";
    if (typeof rawValue !== "string" || rawValue.trim().length > MAX_URL_LENGTH) {
      return NextResponse.json(
        { error: `Link inválido para ${net.label}.` },
        { status: 400 }
      );
    }
    const checked = normalizeSocialUrl(rawValue);
    if (!checked.valid) {
      return NextResponse.json(
        {
          error: `Informe uma URL válida para ${net.label} (ex.: https://...) ou deixe o campo em branco.`,
        },
        { status: 400 }
      );
    }
    normalizedSocial[net.key] = checked.value;
  }

  try {
    const settings = await upsertAdminSiteSettings({
      aboutUsText,
      lgpdText,
      socialInstagram: normalizedSocial.instagram,
      socialFacebook: normalizedSocial.facebook,
      socialLinkedin: normalizedSocial.linkedin,
      socialTiktok: normalizedSocial.tiktok,
      socialKwai: normalizedSocial.kwai,
    });

    invalidateSiteSettingsCache();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("Erro ao salvar site_settings:", err);
    return NextResponse.json(
      { error: "Não foi possível salvar as configurações." },
      { status: 500 }
    );
  }
}
