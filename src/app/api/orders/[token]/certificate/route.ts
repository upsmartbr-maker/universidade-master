import { NextRequest, NextResponse } from "next/server";
import {
  getCertificatePdfPayloadByOrderToken,
  issueCertificateForOrderToken,
} from "@/lib/certificates-repo";
import { generateCertificatePdf } from "@/lib/certificate-pdf";
import { siteConfig } from "@/config/site.config";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const payload = await getCertificatePdfPayloadByOrderToken(token);

  if (!payload) {
    return NextResponse.json(
      { error: "Certificado não encontrado ou indisponível para este pedido." },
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

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    studentName?: string;
    studentCpf?: string;
    startDate?: string;
    endDate?: string;
  } | null;

  if (!body?.studentName || !body?.startDate || !body?.endDate) {
    return NextResponse.json(
      { error: "Informe o nome completo e o período do curso." },
      { status: 400 }
    );
  }

  const result = await issueCertificateForOrderToken({
    token,
    studentName: body.studentName,
    studentCpf: body.studentCpf,
    startDate: body.startDate,
    endDate: body.endDate,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json(
    { certificate: result.certificate },
    { status: 201 }
  );
}
