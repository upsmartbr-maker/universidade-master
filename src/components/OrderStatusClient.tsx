"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import type { OrderPublicView } from "@/lib/courses-repo";
import { formatDatePtBr, isValidCpf } from "@/lib/certificate-config";
import { formatPriceBRL } from "@/lib/slugify";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

function formatCpfInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9
  )}-${digits.slice(9)}`;
}

function copyTextFallback(value: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function OrderStatusClient({
  initialOrder,
  pixPayload = null,
  pixQrDataUrl = null,
}: {
  initialOrder: OrderPublicView;
  pixPayload?: string | null;
  pixQrDataUrl?: string | null;
}) {
  const [order, setOrder] = useState<OrderPublicView>(initialOrder);
  const [copiedField, setCopiedField] = useState<"key" | "code" | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [studentName, setStudentName] = useState(initialOrder.buyerName);
  const [studentCpf, setStudentCpf] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [issuingCert, setIssuingCert] = useState(false);
  const [certError, setCertError] = useState<string | null>(null);

  const formattedAmount = formatPriceBRL(order.amountCents);
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Acabei de gerar o pedido *${order.orderCode}* para *${order.courseName}* (${formattedAmount}).\nNome: ${order.buyerName}\nE-mail: ${order.buyerEmail}\n\nSegue meu comprovante Pix para liberação do acesso/download!`
  );

  async function handleCopy(value: string, field: "key" | "code") {
    if (!value) return;
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      // Fallback below handles restricted clipboard contexts.
    }

    if (!copied) {
      copied = copyTextFallback(value);
    }

    if (copied) {
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2500);
    }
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

  async function handleIssueCertificate(e: React.FormEvent) {
    e.preventDefault();
    setCertError(null);

    if (studentName.trim().length < 3) {
      setCertError("Informe seu nome completo para emissão do certificado.");
      return;
    }
    if (studentCpf.trim() && !isValidCpf(studentCpf)) {
      setCertError("O CPF informado é inválido. Deixe em branco se preferir.");
      return;
    }
    if (!startDate || !endDate) {
      setCertError("Informe a data de início e a data de término do curso.");
      return;
    }
    if (startDate > endDate) {
      setCertError("A data de início não pode ser posterior à data de término.");
      return;
    }
    if (endDate > todayIso) {
      setCertError("A data de término não pode estar no futuro.");
      return;
    }

    setIssuingCert(true);
    try {
      const res = await fetch(`/api/orders/${order.accessToken}/certificate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studentName.trim(),
          studentCpf: studentCpf.trim() || undefined,
          startDate,
          endDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCertError(data.error ?? "Não foi possível emitir o certificado.");
        return;
      }
      setOrder((prev) => ({
        ...prev,
        certificate: data.certificate,
      }));
    } catch {
      setCertError("Erro de conexão ao emitir certificado. Tente novamente.");
    } finally {
      setIssuingCert(false);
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
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock
                    className="w-5 h-5 text-[var(--gold-ink)] flex-shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs sm:text-sm text-[#0B1437] space-y-1.5">
                    <p className="font-bold">
                      Como finalizar sua compra via Pix:
                    </p>
                    <p className="text-[var(--muted)] leading-relaxed">
                      Realize o pagamento via Pix e envie o comprovante pelo botão
                      do WhatsApp abaixo informando o código{" "}
                      <strong className="text-[#0B1437]">
                        {order.orderCode}
                      </strong>
                      . Assim que confirmarmos no painel, o botão de download e a
                      emissão do certificado aparecerão automaticamente nesta
                      página.
                    </p>
                  </div>
                </div>

                {siteConfig.pixKey ? (
                  <div className="bg-white border border-amber-200 rounded-xl p-4 space-y-4">
                    {pixQrDataUrl && (
                      <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b border-slate-100">
                        <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-sm flex-shrink-0">
                          <Image
                            src={pixQrDataUrl}
                            alt={`QR Code Pix do pedido ${order.orderCode}`}
                            width={180}
                            height={180}
                            unoptimized
                            className="w-[180px] h-[180px] block"
                          />
                        </div>
                        <div className="space-y-2.5 text-center sm:text-left min-w-0 flex-1">
                          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)]">
                            <QrCode className="w-4 h-4" aria-hidden="true" />
                            Pague com QR Code Pix
                          </p>
                          <p className="text-xs text-[var(--muted)] leading-relaxed">
                            Abra o aplicativo do seu banco, escolha{" "}
                            <strong className="text-[#0B1437]">
                              Pix → Ler QR Code
                            </strong>{" "}
                            ou use a opção Copia e Cola abaixo. O valor de{" "}
                            <strong className="text-[#0B1437]">
                              {formattedAmount}
                            </strong>{" "}
                            já é preenchido automaticamente.
                          </p>
                          {pixPayload && (
                            <button
                              type="button"
                              onClick={() => handleCopy(pixPayload, "code")}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                            >
                              {copiedField === "code" ? (
                                <Check
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Copy
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              {copiedField === "code"
                                ? "Pix Copia e Cola copiado!"
                                : "Copiar Pix Copia e Cola"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--muted)]">
                          Chave Pix ({siteConfig.pixBeneficiary})
                        </p>
                        <p className="font-mono text-xs sm:text-sm font-bold text-[#0B1437] break-all">
                          {siteConfig.pixKey}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(siteConfig.pixKey, "key")}
                        className="inline-flex items-center gap-1.5 bg-[#0B1437] hover:bg-[#132559] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer flex-shrink-0"
                      >
                        {copiedField === "key" ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {copiedField === "key" ? "Copiada!" : "Copiar chave"}
                      </button>
                    </div>
                  </div>
                ) : null}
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

          {/* Paid state — unlocks Google Drive download + Certificate issuance */}
          {order.status === "paid" && (
            <div className="space-y-5">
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
                      Salve este link caso precise acessar sua apostila
                      novamente.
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

              {/* Certificate issuance / download section */}
              {order.certificateEligible && (
                <div className="bg-[var(--surface)] border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1437] text-[var(--gold)] flex items-center justify-center flex-shrink-0">
                      <Award className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-serif-display text-lg font-bold text-[#0B1437]">
                        Certificado Digital do Curso
                      </h2>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        {order.certificate
                          ? "Seu certificado já foi emitido com código único e QR Code de validação."
                          : "Preencha seus dados abaixo para gerar seu certificado em PDF com QR Code de autenticidade."}
                      </p>
                    </div>
                  </div>

                  {order.certificate ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                          <ShieldCheck
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          {order.certificate.status === "valido"
                            ? "Certificado Emitido e Válido"
                            : "Certificado Revogado"}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#0B1437] bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                          {order.certificate.validationCode}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-[var(--muted)]">Aluno(a)</p>
                          <p className="font-bold text-[#0B1437]">
                            {order.certificate.studentName}
                          </p>
                        </div>
                        {order.certificate.studentCpfMasked && (
                          <div>
                            <p className="text-[var(--muted)]">CPF</p>
                            <p className="font-semibold text-[#0B1437]">
                              {order.certificate.studentCpfMasked}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-[var(--muted)]">Período</p>
                          <p className="font-semibold text-[#0B1437]">
                            {formatDatePtBr(order.certificate.startDate)} a{" "}
                            {formatDatePtBr(order.certificate.endDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[var(--muted)]">Carga Horária</p>
                          <p className="font-semibold text-[#0B1437]">
                            {order.certificate.workload}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                        {order.certificate.status === "valido" && (
                          <a
                            href={`/api/orders/${order.accessToken}/certificate`}
                            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#0B1437] hover:bg-[#132559] text-white font-bold text-sm px-5 py-3 rounded-xl transition-colors"
                          >
                            <Download
                              className="w-4 h-4 text-[var(--gold)]"
                              aria-hidden="true"
                            />
                            Baixar Certificado (PDF)
                          </a>
                        )}
                        <Link
                          href={`/validar/${order.certificate.validationCode}`}
                          className="inline-flex items-center justify-center gap-1.5 border border-slate-200 hover:border-[#0B1437] text-[#0B1437] font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl transition-colors"
                        >
                          Validar Código
                          <ExternalLink
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleIssueCertificate}
                      className="bg-white border border-slate-200 rounded-xl p-4 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="cert-student-name"
                            className="block text-xs font-bold text-[#0B1437] mb-1"
                          >
                            Nome completo no certificado *
                          </label>
                          <input
                            id="cert-student-name"
                            type="text"
                            required
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="Como deverá aparecer no certificado"
                            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cert-cpf"
                            className="block text-xs font-bold text-[#0B1437] mb-1"
                          >
                            CPF (opcional)
                          </label>
                          <input
                            id="cert-cpf"
                            type="text"
                            inputMode="numeric"
                            value={studentCpf}
                            onChange={(e) =>
                              setStudentCpf(formatCpfInput(e.target.value))
                            }
                            placeholder="000.000.000-00"
                            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#0B1437] mb-1">
                            Carga horária do curso
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={
                              order.courseWorkload ||
                              "Conforme ementa do curso"
                            }
                            className="w-full border border-slate-200 bg-slate-50 text-slate-600 rounded-xl px-3.5 py-2.5 text-sm outline-none cursor-not-allowed"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cert-start-date"
                            className="block text-xs font-bold text-[#0B1437] mb-1"
                          >
                            Data de início do curso *
                          </label>
                          <input
                            id="cert-start-date"
                            type="date"
                            required
                            max={todayIso}
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cert-end-date"
                            className="block text-xs font-bold text-[#0B1437] mb-1"
                          >
                            Data de término do curso *
                          </label>
                          <input
                            id="cert-end-date"
                            type="date"
                            required
                            max={todayIso}
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
                          />
                          <p className="text-[11px] text-[var(--muted)] mt-1">
                            Pode ser anterior à data da compra.
                          </p>
                        </div>
                      </div>

                      {certError && (
                        <p
                          role="alert"
                          className="flex items-start gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5"
                        >
                          <AlertCircle
                            className="w-4 h-4 flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{certError}</span>
                        </p>
                      )}

                      <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-950">
                        Confira seu nome e período antes de emitir: é permitida
                        apenas <strong>1 emissão</strong> por compra (alterações
                        posteriores dependem de liberação da secretaria).
                      </div>

                      <button
                        type="submit"
                        disabled={issuingCert}
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1437] hover:bg-[#132559] disabled:opacity-70 text-white font-bold text-sm px-5 py-3.5 rounded-xl transition-colors"
                      >
                        {issuingCert ? (
                          <Loader2
                            className="w-4 h-4 animate-spin text-[var(--gold)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Award
                            className="w-4 h-4 text-[var(--gold)]"
                            aria-hidden="true"
                          />
                        )}
                        {issuingCert
                          ? "Emitindo certificado..."
                          : "Emitir Certificado Digital"}
                      </button>
                    </form>
                  )}
                </div>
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
