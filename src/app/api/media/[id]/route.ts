import { NextRequest, NextResponse } from "next/server";
import { getMediaAssetById } from "@/lib/media-repo";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const asset = await getMediaAssetById(id);

  if (!asset) {
    return NextResponse.json(
      { error: "Imagem não encontrada." },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(asset.data), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.data.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
