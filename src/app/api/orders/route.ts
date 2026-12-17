import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { createOrderForCourse } from "@/lib/courses-repo";

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Sistema de pedidos em configuração." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    courseId?: string;
    buyerName?: string;
    buyerEmail?: string;
    buyerPhone?: string;
  } | null;

  if (
    !body?.courseId?.trim() ||
    !body?.buyerName?.trim() ||
    !body?.buyerEmail?.trim() ||
    !body?.buyerPhone?.trim()
  ) {
    return NextResponse.json(
      { error: "Preencha nome, e-mail e WhatsApp para continuar." },
      { status: 400 }
    );
  }

  const order = await createOrderForCourse({
    courseId: body.courseId.trim(),
    buyerName: body.buyerName.trim(),
    buyerEmail: body.buyerEmail.trim(),
    buyerPhone: body.buyerPhone.trim(),
  });

  if (!order) {
    return NextResponse.json(
      { error: "Curso indisponível para compra no momento." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order }, { status: 201 });
}
