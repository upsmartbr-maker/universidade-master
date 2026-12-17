import { NextRequest, NextResponse } from "next/server";
import {
  validateDiplomaByCode,
  validateDiplomaByXml,
} from "@/lib/diploma-validator";

const MAX_XML_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Selecione um arquivo XML para validar." },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".xml")) {
      return NextResponse.json(
        { error: "Formato inválido. Envie um arquivo com extensão .xml." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_XML_BYTES) {
      return NextResponse.json(
        { error: "O arquivo XML deve ter entre 1 byte e 2 MB." },
        { status: 400 }
      );
    }

    const rawXml = await file.text();
    const result = await validateDiplomaByXml(rawXml);
    return NextResponse.json(result);
  }

  const body = (await request.json().catch(() => null)) as {
    code?: string;
  } | null;

  const code = body?.code?.trim() ?? "";
  if (code.length < 4) {
    return NextResponse.json(
      { error: "Informe um código de diploma válido (mínimo de 4 caracteres)." },
      { status: 400 }
    );
  }

  const result = await validateDiplomaByCode(code);
  return NextResponse.json(result);
}
