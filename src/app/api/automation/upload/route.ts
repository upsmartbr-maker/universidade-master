import { NextRequest, NextResponse } from "next/server";
import { isAutomationAuthenticated } from "@/lib/automation-auth";
import { isDatabaseConfigured } from "@/lib/db";
import { ALLOWED_IMAGE_MIME_TYPES, saveMediaAsset } from "@/lib/media-repo";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request: NextRequest) {
  if (!isAutomationAuthenticated(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Upload direto indisponível: configure DATABASE_URL (Neon PostgreSQL) ou informe a URL da imagem manualmente.",
      },
      { status: 503 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Selecione uma imagem válida." },
      { status: 400 }
    );
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Formato inválido. Envie JPG, PNG, WebP ou AVIF." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "A imagem deve ter até 4 MB." },
      { status: 400 }
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "imagem";
  const buffer = Buffer.from(await file.arrayBuffer());
  const saved = await saveMediaAsset({
    filename: safeName,
    mimeType: file.type,
    data: buffer,
  });

  return NextResponse.json({ url: saved.url });
}
