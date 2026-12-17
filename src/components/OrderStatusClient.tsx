"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  MessageCircle,
  RefreshCw,
  XCircle,
  ArrowLeft,
} from "lucide-react";
import type { OrderPublicView } from "@/lib/courses-repo";
import { formatPriceBRL } from "@/lib/slugify";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

export default function OrderStatusClient({
  initialOrder,
}: {
  initialOrder: OrderPublicView;
}) {
  const [order, setOrder] = useState<OrderPublicView>(initialOrder);
  const [copiedPix, setCopiedPix] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const formattedAmount = formatPriceBRL(order.amountCents);
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Acabei de gerar o pedido *${order.orderCode}* para *${order.courseName}* (${formattedAmount}).\nNome: ${order.buyerName}\nE-mail: ${order.buyerEmail}\n\nSegue meu comprovante Pix para liberação do acesso/download!`
  );

  async function handleCopyPix() {
    if (!siteConfig.pixKey) return;
    await navigator.clipboard.writeText(siteConfig.pixKey);
    setCopiedPix(true);
    window.setTimeout(() => setCopiedPix(false), 2500);
  }

  async function handleRefreshStatus() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${order.accessToken}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.order) setOrder(data.order as OrderPublicView);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        href={`/cursos/${order.categorySlug}/${order.courseSlug}`}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--muted)] hover:text-[#0B1437] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar para o curso
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#0B1437] border-b-2 border-[var(--gold)] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-light)]">
              Pedido {order.orderCode}
            </p>
            <h1 className="font-serif-display text-xl sm:text-2xl font-bold mt-0.5">
              {order.courseName}
            </h1>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              order.status === "paid"
                ? "bg-emerald-500 text-white"
                : order.status === "canceled"
                ? "bg-red-500 text-white"
                : "bg-[var(--gold)] text-[#0B1437]"
            }`}
          >
            {order.status === "paid"
              ? "Pagamento confirmado"
              : order.status === "canceled"
              ? "Pedido cancelado"
              : "Aguardando pagamento"}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Summary */}
          <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-[var(--muted)]">Comprador</p>
              <p className="font-bold text-[#0B1437]">{order.buyerName}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">E-mail</p>
              <p className="font-semibold text-[#0B1437] break-all">
                {order.buyerEmail}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">WhatsApp</p>
              <p className="font-semibold text-[#0B1437]">{order.buyerPhone}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Valor</p>
              <p className="text-lg font-extrabold text-[#0B1437]">
                {formattedAmount}
              </p>
            </div>
          </div>

          {/* Pending state */}
          {order.status === "pending" && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <Clock
                  className="w-5 h-5 text-[var(--gold-ink)] flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs sm:text-sm text-[#0B1437] space-y-2">
                  <p className="font-bold">
                    Como finalizar sua compra via Pix:
                  </p>
                  <p className="text-[var(--muted)] leading-relaxed">
                    Realize o pagamento via Pix e envie o comprovante pelo botão
                    do WhatsApp abaixo informando o código{" "}
                    <strong className="text-[#0B1437]">
                      {order.orderCode}
                    </strong>
                    . Assim que confirmarmos no painel, o botão de download
                    aparecerá automaticamente nesta página.
                  </p>

                  {siteConfig.pixKey ? (
                    <div className="bg-white border border-amber-200 rounded-lg p-3 mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[var(--muted)]">
                          Chave Pix ({siteConfig.pixBeneficiary})
                        </p>
                        <p className="font-mono text-xs sm:text-sm font-bold text-[#0B1437] break-all">
                          {siteConfig.pixKey}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="inline-flex items-center gap-1.5 bg-[#0B1437] text-white text-xs font-bold px-3 py-2 rounded-lg"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        {copiedPix ? "Copiada!" : "Copiar chave"}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm px-5 py-3.5 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Enviar comprovante no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleRefreshStatus}
                  disabled={refreshing}
                  className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-[#0B1437] text-[#0B1437] font-bold text-sm px-5 py-3.5 rounded-xl transition-colors"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  Verificar liberação
                </button>
              </div>
            </div>
          )}

          {/* Paid state — unlocks Google Drive download */}
          {order.status === "paid" && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-emerald-700 flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-bold text-emerald-950 text-base">
                    Pagamento confirmado! Seu material está liberado.
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-900 mt-1">
                    Salve este link caso precise acessar sua apostila novamente.
                  </p>
                </div>
              </div>

              {order.downloadUrl ? (
                <a
                  href={order.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-sm px-6 py-4 rounded-xl shadow-sm transition-colors"
                >
                  <Download className="w-5 h-5" aria-hidden="true" />
                  Baixar Apostila / Acessar no Google Drive
                </a>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Solicitar link com a secretaria
                </a>
              )}
            </div>
          )}

          {/* Canceled state */}
          {order.status === "canceled" && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3">
              <XCircle
                className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-red-900 text-sm">
                  Este pedido foi cancelado.
                </p>
                <p className="text-xs text-red-800 mt-1">
                  Caso precise de ajuda ou queira refazer a compra, fale com
                  nossa equipe pelo WhatsApp.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
