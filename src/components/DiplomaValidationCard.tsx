"use client";

import { useState, useRef } from "react";
import {
  ShieldCheck,
  FileCode2,
  Upload,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Info,
  X,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { formatDatePtBr } from "@/lib/certificate-config";
import type { DiplomaValidationResult } from "@/lib/diploma-validator";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

type ValidationTab = "code" | "xml";

export default function DiplomaValidationCard() {
  const [tab, setTab] = useState<ValidationTab>("code");
  const [code, setCode] = useState("");
  const [xmlFile, setXmlFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiplomaValidationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (tab === "code") {
      const trimmed = code.trim();
      if (trimmed.length < 4) {
        setError("Digite o código de validação (mín. 4 caracteres).");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/diplomas/validar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: trimmed }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Não foi possível validar o código.");
          return;
        }
        setResult(data as DiplomaValidationResult);
      } catch {
        setError("Erro ao consultar validação. Tente novamente.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // XML upload tab
    if (!xmlFile) {
      setError("Selecione um arquivo .xml antes de validar.");
      return;
    }
    if (!xmlFile.name.toLowerCase().endsWith(".xml")) {
      setError("Envie apenas arquivos no formato .xml.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", xmlFile);
      const res = await fetch("/api/diplomas/validar", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível ler o arquivo XML.");
        return;
      }
      setResult(data as DiplomaValidationResult);
    } catch {
      setError("Erro ao enviar o XML. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const referenceCode =
    result?.mode === "xml"
      ? result.xmlSummary?.codigoValidacao ?? ""
      : code.trim();

  const supportWhatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de confirmar a autenticidade de um diploma na ${siteConfig.name}${
      referenceCode ? ` (código: ${referenceCode})` : ""
    }.`
  );

  return (
    <>
      <article className="bg-[var(--surface)] rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
        <form onSubmit={handleSubmit} className="flex flex-col justify-between h-full">
          <div>
            <div className="xl:min-h-[112px] mb-3">
              <h3 className="font-serif-display text-lg font-bold text-[#0B1437] leading-snug mb-1.5">
                Validar Diploma
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Consulte a autenticidade pelo código do diploma ou pelo arquivo
                XML digital.
              </p>
            </div>

            {/* Interactive validation box aligned with sibling image blocks */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 mb-3">
              {/* Mode selector tabs */}
              <div
                role="tablist"
                aria-label="Modo de validação do diploma"
                className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg mb-3"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "code"}
                  onClick={() => {
                    setTab("code");
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 text-[11px] font-bold py-1.5 rounded-md transition-colors ${
                    tab === "code"
                      ? "bg-[#0B1437] text-[var(--gold)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[#0B1437]"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Código
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "xml"}
                  onClick={() => {
                    setTab("xml");
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 text-[11px] font-bold py-1.5 rounded-md transition-colors ${
                    tab === "xml"
                      ? "bg-[#0B1437] text-[var(--gold)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[#0B1437]"
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Arquivo XML
                </button>
              </div>

              {tab === "code" ? (
                <div>
                  <label
                    htmlFor="diploma-codigo"
                    className="block text-[11px] font-semibold text-[#0B1437] mb-1"
                  >
                    Código de validação
                  </label>
                  <input
                    id="diploma-codigo"
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setError(null);
                    }}
                    placeholder="Ex.: UME-2026-0000"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#0B1437] text-xs text-[#0B1437] outline-none bg-[var(--surface)]"
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="diploma-xml"
                    className="block text-[11px] font-semibold text-[#0B1437] mb-1"
                  >
                    Upload do XML (.xml)
                  </label>
                  <label
                    htmlFor="diploma-xml"
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 hover:border-[#0B1437] bg-[var(--surface)] cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text)] truncate">
                      <Upload
                        className="w-3.5 h-3.5 text-[var(--gold-ink)] flex-shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {xmlFile ? xmlFile.name : "Selecionar arquivo .xml"}
                      </span>
                    </span>
                    {xmlFile && (
                      <span className="text-[10px] font-bold text-[var(--gold-ink)] flex-shrink-0">
                        Trocar
                      </span>
                    )}
                  </label>
                  <input
                    ref={fileInputRef}
                    id="diploma-xml"
                    type="file"
                    accept=".xml,text/xml,application/xml"
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      setXmlFile(picked);
                      setError(null);
                    }}
                    className="sr-only"
                  />
                </div>
              )}
            </div>

            {error ? (
              <p
                role="alert"
                className="flex items-start gap-1.5 text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-2 mb-3"
              >
                <AlertCircle
                  className="w-3.5 h-3.5 flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </p>
            ) : (
              <p className="text-[11px] text-[var(--muted)] leading-relaxed mb-4">
                Consulte certificados emitidos pelo código/QR Code ou valide
                diplomas digitais em XML.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1437] hover:bg-[#132559] disabled:opacity-70 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--gold)]" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--gold)]" aria-hidden="true" />
            )}
            {loading
              ? "Validando..."
              : tab === "code"
              ? "Validar Código"
              : "Validar XML"}
            {!loading && (
              <ArrowRight
                className="w-3.5 h-3.5 text-[var(--gold)]"
                aria-hidden="true"
              />
            )}
          </button>
        </form>
      </article>

      {/* Accessible validation result dialog */}
      {result && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="diploma-resultado-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 relative">
            <button
              type="button"
              onClick={() => setResult(null)}
              aria-label="Fechar resultado"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--muted)] hover:text-[#0B1437] hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3 mb-4 pr-6">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  result.status === "valid"
                    ? "bg-emerald-100 text-emerald-800"
                    : result.status === "invalid_xml" ||
                      result.status === "not_found"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-[#854D0E]"
                }`}
              >
                {result.status === "valid" ? (
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                ) : result.status === "invalid_xml" ||
                  result.status === "not_found" ? (
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Info className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h4
                  id="diploma-resultado-titulo"
                  className="font-serif-display text-lg font-bold text-[#0B1437]"
                >
                  {result.title}
                </h4>
                <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                  {result.message}
                </p>
              </div>
            </div>

            {result.certificate ? (
              <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs mb-4">
                <p>
                  <strong>Código:</strong> {result.certificate.validationCode}
                </p>
                <p>
                  <strong>Modalidade:</strong> {result.certificate.segmentLabel}
                </p>
                <p>
                  <strong>Aluno(a):</strong> {result.certificate.studentName}
                </p>
                {result.certificate.studentCpfMasked && (
                  <p>
                    <strong>CPF:</strong> {result.certificate.studentCpfMasked}
                  </p>
                )}
                <p>
                  <strong>Curso:</strong> {result.certificate.courseName}
                </p>
                <p>
                  <strong>Período:</strong>{" "}
                  {formatDatePtBr(result.certificate.startDate)} a{" "}
                  {formatDatePtBr(result.certificate.endDate)}
                </p>
                <p>
                  <strong>Carga Horária:</strong> {result.certificate.workload}
                </p>
                <p>
                  <strong>Emitido em:</strong>{" "}
                  {formatDatePtBr(result.certificate.issuedAt.slice(0, 10))}
                </p>
              </div>
            ) : result.record ? (
              <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs mb-4">
                <p>
                  <strong>Código:</strong> {result.record.codigo}
                </p>
                <p>
                  <strong>Diplomado(a):</strong> {result.record.aluno}
                </p>
                <p>
                  <strong>Curso:</strong> {result.record.curso}
                </p>
                <p>
                  <strong>Emissão:</strong> {result.record.dataEmissao}
                </p>
              </div>
            ) : null}

            {result.xmlSummary && result.xmlSummary.wellFormed && (
              <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs mb-4">
                <p className="font-bold text-[#0B1437] mb-1">
                  Dados lidos do arquivo XML:
                </p>
                <p>
                  <strong>Tag raiz:</strong>{" "}
                  <code>{result.xmlSummary.rootTag}</code>
                </p>
                <p>
                  <strong>Assinatura digital no XML:</strong>{" "}
                  {result.xmlSummary.hasDigitalSignature
                    ? "Presente (<Signature>)"
                    : "Não identificada"}
                </p>
                {result.xmlSummary.codigoValidacao && (
                  <p>
                    <strong>Código no XML:</strong>{" "}
                    {result.xmlSummary.codigoValidacao}
                  </p>
                )}
                {result.xmlSummary.nomeDiplomado && (
                  <p>
                    <strong>Nome:</strong> {result.xmlSummary.nomeDiplomado}
                  </p>
                )}
                {result.xmlSummary.nomeCurso && (
                  <p>
                    <strong>Curso:</strong> {result.xmlSummary.nomeCurso}
                  </p>
                )}
                {result.xmlSummary.iesEmissora && (
                  <p>
                    <strong>Emissora:</strong> {result.xmlSummary.iesEmissora}
                  </p>
                )}
                {result.xmlSummary.dataEmissao && (
                  <p>
                    <strong>Data:</strong> {result.xmlSummary.dataEmissao}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={supportWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Confirmar com a Secretaria
              </a>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="inline-flex items-center justify-center border border-slate-200 hover:border-[#0B1437] text-[#0B1437] font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
