import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderStatusClient from "@/components/OrderStatusClient";
import { siteConfig } from "@/config/site.config";
import { buildPixPayload } from "@/lib/pix";
import {
  getOrderByToken,
  getPublicCategoriesWithCounts,
} from "@/lib/courses-repo";

export const metadata: Metadata = {
  title: "Acompanhar Pedido",
  robots: { index: false, follow: false },
};

async function OrderContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) {
    notFound();
  }

  let pixPayload: string | null = null;
  let pixQrDataUrl: string | null = null;

  if (order.status === "pending" && siteConfig.pixKey.trim()) {
    const payload = buildPixPayload({
      key: siteConfig.pixKey,
      beneficiary: siteConfig.pixBeneficiary,
      city: siteConfig.pixCity,
      amountCents: order.amountCents,
      txid: order.orderCode,
    });

    if (payload) {
      pixPayload = payload;
      try {
        pixQrDataUrl = await QRCode.toDataURL(payload, {
          width: 220,
          margin: 2,
          errorCorrectionLevel: "M",
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
      } catch (err) {
        console.error("[pedido] Falha ao gerar QR Code Pix:", err);
      }
    }
  }

  return (
    <OrderStatusClient
      initialOrder={order}
      pixPayload={pixPayload}
      pixQrDataUrl={pixQrDataUrl}
    />
  );
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const categories = await getPublicCategoriesWithCounts();

  return (
    <>
      <Header categories={categories} />
      <main className="min-h-[70vh] bg-[var(--surface)]">
        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto px-4 py-16 text-center text-sm text-[var(--muted)]">
              Carregando informações do seu pedido...
            </div>
          }
        >
          <OrderContent params={params} />
        </Suspense>
      </main>
      <Footer categories={categories} />
    </>
  );
}
