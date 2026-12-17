import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { getSegmentConfig } from "@/lib/certificate-config";
import { getCertificateTemplateBySegment } from "@/lib/certificates-repo";
import { generateCertificatePdf } from "@/lib/certificate-pdf";
import { siteConfig } from "@/config/site.config";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ segment: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Banco de dados Neon (DATABASE_URL) não configurado." },
      { status: 503 }
    );
  }

  const { segment } = await context.params;
  const seg = getSegmentConfig(segment);
  if (!seg) {
    return NextResponse.json(
      { error: "Segmento inválido." },
      { status: 400 }
    );
  }

  const template = await getCertificateTemplateBySegment(seg.key);
  if (!template) {
    return NextResponse.json(
      { error: "Template não encontrado." },
      { status: 404 }
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const origin = request.nextUrl.origin || siteConfig.siteUrl;
  const pdfBytes = await generateCertificatePdf(
    {
      certificate: {
        id: "preview",
        validationCode: `UME-${seg.codePrefix}-26-MODELO`,
        segmentKey: seg.key,
        studentName: "Maria Eduarda da Silva Santos",
        studentCpf: "123.456.789-00",
        startDate: "2026-01-10",
        endDate: "2026-03-15",
        courseName: `Curso Exemplo — ${seg.label}`,
        workload: "120 horas",
        courseSyllabus:
          "Módulo 1: Fundamentos e Contextualização\nMódulo 2: Metodologias Aplicadas\nMódulo 3: Prática Profissional e Avaliação Final",
        issuedAt: `${today}T12:00:00.000Z`,
      },
      template,
    },
    origin
  );

  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="modelo-${seg.key}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
