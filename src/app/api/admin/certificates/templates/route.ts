import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { getSegmentConfig } from "@/lib/certificate-config";
import {
  listCertificateTemplates,
  upsertCertificateTemplate,
} from "@/lib/certificates-repo";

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

  const templates = await listCertificateTemplates();
  return NextResponse.json({ templates });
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
    segmentKey?: string;
    title?: string;
    subtitle?: string;
    bodyTemplate?: string;
    signerName?: string;
    signerRole?: string;
    accentColor?: string;
    backgroundImageUrl?: string | null;
    signatureImageUrl?: string | null;
    includeBackPage?: boolean;
    isActive?: boolean;
  } | null;

  const seg = body?.segmentKey ? getSegmentConfig(body.segmentKey) : null;
  if (!seg) {
    return NextResponse.json(
      { error: "Segmento de certificado inválido." },
      { status: 400 }
    );
  }

  const template = await upsertCertificateTemplate(seg.key, {
    title: body?.title ?? seg.defaultTitle,
    subtitle: body?.subtitle ?? seg.defaultSubtitle,
    bodyTemplate: body?.bodyTemplate ?? seg.defaultBodyTemplate,
    signerName: body?.signerName ?? "Diretoria Acadêmica",
    signerRole: body?.signerRole ?? "Universidade Master Educação",
    accentColor: body?.accentColor ?? "#0B1437",
    backgroundImageUrl: body?.backgroundImageUrl ?? null,
    signatureImageUrl: body?.signatureImageUrl ?? null,
    includeBackPage: body?.includeBackPage ?? true,
    isActive: body?.isActive ?? true,
  });

  if (!template) {
    return NextResponse.json(
      { error: "Não foi possível salvar o template." },
      { status: 500 }
    );
  }

  return NextResponse.json({ template });
}
