"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  MessageCircle,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { formatPriceBRL } from "@/lib/slugify";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

function phoneMask(v: string) {
  return v
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{4})$/, "$1-$2")
    .slice(0, 15);
}

interface ProductCheckoutBoxProps {
  courseId: string;
  courseName: string;
  categoryLabel: string;
  priceCents: number | null;
  timeInfo: string | null;
}

export default function ProductCheckoutBox({
  courseId,
  courseName,
  categoryLabel,
  priceCents,
  timeInfo,
}: ProductCheckoutBoxProps) {
  const router = useRouter();
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const formattedPrice = formatPriceBRL(priceCents);
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de tirar dúvidas antes de adquirir "${courseName}" (${categoryLabel}) na ${siteConfig.name}.`
  );

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!buyerName.trim() || !buyerEmail.trim() || !buyerPhone.trim()) {
      setError("Preencha seu nome, e-mail e WhatsApp para gerar o pedido.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível gerar o pedido.");
        return;
      }
      router.push(`/pedido/${data.order.accessToken}`);
    } catch {
      setError("Erro de conexão ao registrar pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6 sticky top-24">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)] mb-1">
        {categoryLabel}
      </p>
      <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0B1437] leading-snug mb-3">
        {courseName}
      </h1>

      {timeInfo && (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] mb-4">
          <Clock className="w-4 h-4 text-[var(--gold-ink)]" aria-hidden="true" />
          {timeInfo}
        </p>
      )}

      <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 mb-5">
        {formattedPrice ? (
          <div>
            <p className="text-xs text-[var(--muted)] font-medium">
              Valor do material completo
            </p>
            <p className="text-3xl font-extrabold text-[#0B1437] mt-0.5">
              {formattedPrice}
            </p>
            <p className="text-[11px] text-[var(--muted)] mt-1">
              Pagamento via Pix com liberação do link de download após
              confirmação.
            </p>
          </div>
        ) : (
          <p className="text-sm font-semibold text-[#0B1437]">
            Consulte o valor e condições diretamente pelo WhatsApp.
          </p>
        )}
      </div>

      {priceCents !== null ? (
        <form onSubmit={handleOrderSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="checkout-nome"
              className="block text-xs font-semibold text-[#0B1437] mb-1"
            >
              Nome completo *
            </label>
            <input
              id="checkout-nome"
              type="text"
              value={buyerName}
              onChange={(e) => {
                setBuyerName(e.target.value);
                setError(null);
              }}
              placeholder="Seu nome completo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B1437] text-sm outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-email"
              className="block text-xs font-semibold text-[#0B1437] mb-1"
            >
              E-mail para recebimento *
            </label>
            <input
              id="checkout-email"
              type="email"
              value={buyerEmail}
              onChange={(e) => {
                setBuyerEmail(e.target.value);
                setError(null);
              }}
              placeholder="seuemail@exemplo.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B1437] text-sm outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-whatsapp"
              className="block text-xs font-semibold text-[#0B1437] mb-1"
            >
              WhatsApp *
            </label>
            <input
              id="checkout-whatsapp"
              type="tel"
              value={buyerPhone}
              onChange={(e) => {
                setBuyerPhone(phoneMask(e.target.value));
                setError(null);
              }}
              placeholder="(11) 99999-9999"
              maxLength={15}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B1437] text-sm outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
            >
              <AlertCircle
                className="w-4 h-4 flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] disabled:opacity-70 text-[#0B1437] font-bold text-sm px-5 py-3.5 rounded-xl shadow-sm transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            )}
            {loading ? "Gerando pedido..." : "Adquira já"}
          </button>
        </form>
      ) : null}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-[#15803D]/30 bg-emerald-50 hover:bg-emerald-100 text-[#166534] font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl transition-colors"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        Falar no WhatsApp
      </a>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-[var(--muted)]">
        <ShieldCheck
          className="w-4 h-4 text-[var(--gold-ink)] flex-shrink-0"
          aria-hidden="true"
        />
        <span>
          Após o pagamento via Pix, o link de download fica disponível na página
          exclusiva do seu pedido.
        </span>
      </p>
    </aside>
  );
}
