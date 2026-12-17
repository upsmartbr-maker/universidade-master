"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  formatDatePtBr,
  TEMPLATE_PLACEHOLDERS,
  type AdminCertificateRecord,
  type CertificateSegmentKey,
  type CertificateTemplateRecord,
} from "@/lib/certificate-config";

export default function AdminCertificatesTab({
  onCertificateChange,
}: {
  onCertificateChange?: () => void;
}) {
  const [templates, setTemplates] = useState<CertificateTemplateRecord[]>([]);
  const [certificates, setCertificates] = useState<AdminCertificateRecord[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [selectedSegment, setSelectedSegment] =
    useState<CertificateSegmentKey>("aperfeicoamento");

  // Template form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bodyTemplate, setBodyTemplate] = useState("");
  const [signerName, setSignerName] = useState("");
  const [signerRole, setSignerRole] = useState("");
  const [accentColor, setAccentColor] = useState("#0B1437");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(
    null
  );
  const [signatureImageUrl, setSignatureImageUrl] = useState<string | null>(
    null
  );
  const [includeBackPage, setIncludeBackPage] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const [uploadingField, setUploadingField] = useState<
    "background" | "signature" | null
  >(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [certSearch, setCertSearch] = useState("");
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);

  const applyTemplateToForm = useCallback((tpl: CertificateTemplateRecord) => {
    setTitle(tpl.title);
    setSubtitle(tpl.subtitle);
    setBodyTemplate(tpl.bodyTemplate);
    setSignerName(tpl.signerName);
    setSignerRole(tpl.signerRole);
    setAccentColor(tpl.accentColor || "#0B1437");
    setBackgroundImageUrl(tpl.backgroundImageUrl);
    setSignatureImageUrl(tpl.signatureImageUrl);
    setIncludeBackPage(tpl.includeBackPage);
    setIsActive(tpl.isActive);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/certificates/templates", { cache: "no-store" }),
      fetch("/api/admin/certificates", { cache: "no-store" }),
    ]).then(async ([tplRes, certRes]) => {
      if (!active) return;
      if (tplRes.ok) {
        const tplData = await tplRes.json();
        const list = (tplData.templates ?? []) as CertificateTemplateRecord[];
        setTemplates(list);
        const initialTpl = list[0];
        if (initialTpl) {
          setSelectedSegment(initialTpl.segmentKey);
          applyTemplateToForm(initialTpl);
        }
      }
      if (certRes.ok) {
        const certData = await certRes.json();
        setCertificates(
          (certData.certificates ?? []) as AdminCertificateRecord[]
        );
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [applyTemplateToForm]);

  function handleSelectSegment(segmentKey: CertificateSegmentKey) {
    setSelectedSegment(segmentKey);
    setFeedback(null);
    setErrorMsg(null);
    const tpl = templates.find((t) => t.segmentKey === segmentKey);
    if (tpl) applyTemplateToForm(tpl);
  }

  async function handleImageUpload(
    field: "background" | "signature",
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setFeedback(null);

    if (file.type !== "image/png" && file.type !== "image/jpeg") {
      setErrorMsg(
        "Para templates de certificado em PDF, envie imagens no formato PNG ou JPG."
      );
      e.target.value = "";
      return;
    }

    setUploadingField(field);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erro ao enviar imagem.");
        return;
      }
      if (field === "background") {
        setBackgroundImageUrl(data.url as string);
      } else {
        setSignatureImageUrl(data.url as string);
      }
      setFeedback(
        "Imagem enviada para o Neon. Clique em 'Salvar Template' para aplicar."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  }

  async function handleSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    setSavingTemplate(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/certificates/templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segmentKey: selectedSegment,
          title,
          subtitle,
          bodyTemplate,
          signerName,
          signerRole,
          accentColor,
          backgroundImageUrl,
          signatureImageUrl,
          includeBackPage,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erro ao salvar template.");
        return;
      }
      const saved = data.template as CertificateTemplateRecord;
      setTemplates((prev) =>
        prev.map((t) => (t.segmentKey === saved.segmentKey ? saved : t))
      );
      setFeedback("Template salvo com sucesso! Você já pode visualizar o PDF.");
    } catch {
      setErrorMsg("Erro de conexão ao salvar template.");
    } finally {
      setSavingTemplate(false);
    }
  }

  async function handleToggleCertStatus(
    id: string,
    nextStatus: "valido" | "revogado"
  ) {
    const res = await fetch(`/api/admin/certificates/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setCertificates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
      );
      onCertificateChange?.();
    }
  }

  async function handleResetCertificate(id: string) {
    const res = await fetch(`/api/admin/certificates/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setConfirmResetId(null);
      setCertificates((prev) => prev.filter((c) => c.id !== id));
      onCertificateChange?.();
    }
  }

  const filteredCertificates = certificates.filter((c) => {
    const q = certSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.validationCode.toLowerCase().includes(q) ||
      c.studentName.toLowerCase().includes(q) ||
      c.courseName.toLowerCase().includes(q) ||
      c.orderCode.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-[var(--muted)]">
        Carregando templates e certificados...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Templates editor per segment */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#0B1437] flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--gold-ink)]" />
              Templates de Certificado por Segmento
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Personalize o modelo padrão do sistema ou envie uma imagem A4
              paisagem (PNG/JPG) para substituir o layout. Segmentos Técnico e
              Superior serão habilitados em fase futura.
            </p>
          </div>

          <a
            href={`/api/admin/certificates/templates/${selectedSegment}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#0B1437] text-[#0B1437] hover:bg-[#0B1437] hover:text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            <Eye className="w-4 h-4" />
            Visualizar PDF de Teste
          </a>
        </div>

        {/* Segment selector */}
        <div className="flex flex-wrap gap-2">
          {templates.map((tpl) => (
            <button
              key={tpl.segmentKey}
              type="button"
              onClick={() => handleSelectSegment(tpl.segmentKey)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                selectedSegment === tpl.segmentKey
                  ? "bg-[#0B1437] text-[var(--gold)]"
                  : "bg-slate-100 text-[#0B1437] hover:bg-slate-200"
              }`}
            >
              {tpl.segmentLabel}
            </button>
          ))}
        </div>

        <form onSubmit={handleSaveTemplate} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1437] mb-1">
                Título principal do certificado
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1437] mb-1">
                Subtítulo
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0B1437] mb-1">
                Texto do certificado (use os marcadores dinâmicos abaixo)
              </label>
              <textarea
                rows={4}
                value={bodyTemplate}
                onChange={(e) => setBodyTemplate(e.target.value)}
                required
                className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {TEMPLATE_PLACEHOLDERS.map((p) => (
                  <button
                    key={p.token}
                    type="button"
                    title={p.description}
                    onClick={() =>
                      setBodyTemplate((prev) =>
                        prev.endsWith(" ") || prev === ""
                          ? `${prev}${p.token}`
                          : `${prev} ${p.token}`
                      )
                    }
                    className="text-[11px] font-mono bg-amber-50 hover:bg-amber-100 text-[#0B1437] border border-amber-200 px-2 py-0.5 rounded-md"
                  >
                    {p.token}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1437] mb-1">
                Nome na assinatura
              </label>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1437] mb-1">
                Cargo / Instituição na assinatura
              </label>
              <input
                type="text"
                value={signerRole}
                onChange={(e) => setSignerRole(e.target.value)}
                className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            {/* Custom A4 Background Image */}
            <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#0B1437]">
                    Arte de Fundo A4 Paisagem (Opcional)
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">
                    PNG ou JPG. Se vazio, usa a moldura padrão do sistema.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 bg-[#0B1437] hover:bg-[#132559] text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer">
                  {uploadingField === "background" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[var(--gold)]" />
                  )}
                  Enviar fundo
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload("background", e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {backgroundImageUrl && (
                <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-2">
                  <div className="relative w-24 h-16 rounded overflow-hidden bg-slate-100 flex-shrink-0">
                    <Image
                      src={backgroundImageUrl}
                      alt="Fundo do certificado"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setBackgroundImageUrl(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Usar padrão do sistema
                  </button>
                </div>
              )}
            </div>

            {/* Signature Image + Color */}
            <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#0B1437]">
                    Imagem da Assinatura (Opcional)
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">
                    PNG transparente ou JPG para exibir acima do nome.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 bg-[#0B1437] hover:bg-[#132559] text-white text-xs font-bold px-3 py-2 rounded-lg cursor-pointer">
                  {uploadingField === "signature" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[var(--gold)]" />
                  )}
                  Enviar assinatura
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload("signature", e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {signatureImageUrl && (
                <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-2">
                  <div className="relative w-28 h-12 rounded overflow-hidden bg-slate-50 flex-shrink-0">
                    <Image
                      src={signatureImageUrl}
                      alt="Assinatura do certificado"
                      fill
                      sizes="112px"
                      className="object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSignatureImageUrl(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remover
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <label className="text-xs font-semibold text-[#0B1437]">
                  Cor principal do texto/borda:
                </label>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs text-[var(--muted)]">
                  {accentColor}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1437] cursor-pointer">
              <input
                type="checkbox"
                checked={includeBackPage}
                onChange={(e) => setIncludeBackPage(e.target.checked)}
                className="w-4 h-4 accent-[#0B1437]"
              />
              Gerar verso (página 2) com ementa/descrição do curso
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1437] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#0B1437]"
              />
              Emissão habilitada para este segmento
            </label>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}
          {feedback && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              {feedback}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={savingTemplate}
              className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-sm px-6 py-2.5 rounded-xl transition-colors"
            >
              {savingTemplate ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {savingTemplate ? "Salvando..." : "Salvar Template"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. Issued certificates registry */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#0B1437]">
              Certificados Emitidos ({certificates.length})
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Consulte códigos, baixe segundas vias, revogue ou libere reemissão
              para correção de dados pelo aluno.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={certSearch}
              onChange={(e) => setCertSearch(e.target.value)}
              placeholder="Buscar por código, aluno ou pedido..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 focus:border-[#0B1437] rounded-xl text-xs outline-none"
            />
          </div>
        </div>

        {filteredCertificates.length === 0 ? (
          <p className="text-sm text-[var(--muted)] py-6 text-center">
            Nenhum certificado emitido encontrado.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCertificates.map((cert) => (
              <div
                key={cert.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-[#0B1437] text-[var(--gold)] px-2.5 py-0.5 rounded-full">
                      {cert.validationCode}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        cert.status === "valido"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {cert.status === "valido" ? "Válido" : "Revogado"}
                    </span>
                    <span className="text-xs font-semibold text-[#0B1437]">
                      {cert.segmentLabel}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      Pedido {cert.orderCode}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-[#0B1437]">
                    {cert.studentName}{" "}
                    {cert.studentCpf && (
                      <span className="font-normal text-xs text-[var(--muted)]">
                        · CPF {cert.studentCpf}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {cert.courseName} · {cert.workload} · Período:{" "}
                    {formatDatePtBr(cert.startDate)} a{" "}
                    {formatDatePtBr(cert.endDate)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/api/admin/certificates/${cert.id}`}
                    className="inline-flex items-center gap-1.5 bg-[#0B1437] hover:bg-[#132559] text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--gold)]" />
                    PDF
                  </a>

                  <Link
                    href={`/validar/${cert.validationCode}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 border border-slate-200 hover:border-[#0B1437] text-[#0B1437] text-xs font-semibold px-3 py-1.5 rounded-lg"
                  >
                    Validar
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      handleToggleCertStatus(
                        cert.id,
                        cert.status === "valido" ? "revogado" : "valido"
                      )
                    }
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border ${
                      cert.status === "valido"
                        ? "border-amber-200 text-amber-800 hover:bg-amber-50"
                        : "border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                    }`}
                  >
                    {cert.status === "valido" ? (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Revogar
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Reativar
                      </>
                    )}
                  </button>

                  {confirmResetId === cert.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleResetCertificate(cert.id)}
                        className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-lg"
                      >
                        Confirmar reemissão
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetId(null)}
                        className="text-xs text-slate-500 px-1.5"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetId(cert.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Liberar reemissão
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
