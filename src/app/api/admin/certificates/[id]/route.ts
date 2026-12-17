import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import {
  deleteCertificateById,
  getCertificatePdfPayloadById,
  updateCertificateStatus,
} from "@/lib/certificates-repo";
import { generateCertificatePdf } from "@/lib/certificate-pdf";
import { siteConfig } from "@/config/site.config";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const payload = await getCertificatePdfPayloadById(id);
  if (!payload) {
    return NextResponse.json(
      { error: "Certificado não encontrado." },
      { status: 404 }
    );
  }

  const origin = request.nextUrl.origin || siteConfig.siteUrl;
  const pdfBytes = await generateCertificatePdf(payload, origin);
  const filename = `certificado-${payload.certificate.validationCode.toLowerCase()}.pdf`;

  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    status?: string;
  } | null;

  if (body?.status !== "valido" && body?.status !== "revogado") {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  const ok = await updateCertificateStatus(id, body.status);
  if (!ok) {
    return NextResponse.json(
      { error: "Certificado não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const ok = await deleteCertificateById(id);
  if (!ok) {
    return NextResponse.json(
      { error: "Certificado não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
