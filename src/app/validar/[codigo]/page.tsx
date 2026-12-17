import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { formatDatePtBr } from "@/lib/certificate-config";
import { validateDiplomaByCode } from "@/lib/diploma-validator";
import { getPublicCategoriesWithCounts } from "@/lib/courses-repo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

export const metadata: Metadata = {
  title: "Validação de Certificado",
  robots: { index: false, follow: false },
};

async function ValidateCertificateContent({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  await connection();
  const { codigo } = await params;
  const decodedCode = decodeURIComponent(codigo).trim();
  const result = await validateDiplomaByCode(decodedCode);

  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Consultei o certificado de código "${decodedCode}" na ${siteConfig.name} e gostaria de falar com a secretaria.`
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Link
        href="/#diferenciais"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--muted)] hover:text-[#0B1437] mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Voltar ao início
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="bg-[#0B1437] border-b-2 border-[var(--gold)] px-6 py-5 text-white flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-light)]">
              Autenticidade Institucional
            </p>
            <h1 className="font-serif-display text-xl sm:text-2xl font-bold mt-0.5">
              Validação de Certificado
            </h1>
          </div>
          <ShieldCheck
            className="w-8 h-8 text-[var(--gold)] flex-shrink-0"
            aria-hidden="true"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div
            className={`rounded-xl border p-4 flex items-start gap-3 ${
              result.status === "valid"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : "bg-red-50 border-red-200 text-red-950"
            }`}
          >
            {result.status === "valid" ? (
              <CheckCircle2
                className="w-6 h-6 text-emerald-700 flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="w-6 h-6 text-red-700 flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <div>
              <h2 className="font-bold text-base">{result.title}</h2>
              <p className="text-xs sm:text-sm opacity-90 mt-1">
                {result.message}
              </p>
            </div>
          </div>

          {result.certificate ? (
            <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[var(--muted)]">Código de Registro</p>
                <p className="font-mono font-bold text-[#0B1437]">
                  {result.certificate.validationCode}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Modalidade</p>
                <p className="font-semibold text-[#0B1437]">
                  {result.certificate.segmentLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Aluno(a)</p>
                <p className="font-bold text-[#0B1437]">
                  {result.certificate.studentName}
                </p>
              </div>
              {result.certificate.studentCpfMasked && (
                <div>
                  <p className="text-xs text-[var(--muted)]">CPF</p>
                  <p className="font-semibold text-[#0B1437]">
                    {result.certificate.studentCpfMasked}
                  </p>
                </div>
              )}
              <div className="sm:col-span-2">
                <p className="text-xs text-[var(--muted)]">Curso Concluído</p>
                <p className="font-bold text-[#0B1437]">
                  {result.certificate.courseName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Período</p>
                <p className="font-semibold text-[#0B1437]">
                  {formatDatePtBr(result.certificate.startDate)} a{" "}
                  {formatDatePtBr(result.certificate.endDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Carga Horária</p>
                <p className="font-semibold text-[#0B1437]">
                  {result.certificate.workload}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Data de Emissão</p>
                <p className="font-semibold text-[#0B1437]">
                  {formatDatePtBr(result.certificate.issuedAt.slice(0, 10))}
                </p>
              </div>
            </div>
          ) : result.record ? (
            <div className="bg-[var(--surface)] border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[var(--muted)]">Código</p>
                <p className="font-mono font-bold text-[#0B1437]">
                  {result.record.codigo}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Diplomado(a)</p>
                <p className="font-bold text-[#0B1437]">
                  {result.record.aluno}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[var(--muted)]">Curso</p>
                <p className="font-bold text-[#0B1437]">
                  {result.record.curso}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Emissão</p>
                <p className="font-semibold text-[#0B1437]">
                  {result.record.dataEmissao}
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm px-5 py-3 rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Confirmar com a Secretaria
            </a>
            <Link
              href="/#diferenciais"
              className="inline-flex items-center justify-center border border-slate-200 hover:border-[#0B1437] text-[#0B1437] font-semibold text-sm px-5 py-3 rounded-xl transition-colors"
            >
              Nova Consulta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function ValidateCertificatePage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const categories = await getPublicCategoriesWithCounts();

  return (
    <>
      <Header categories={categories} />
      <main className="min-h-[70vh] bg-[var(--surface)]">
        <Suspense
          fallback={
            <div className="max-w-2xl mx-auto px-4 py-16 text-center text-sm text-[var(--muted)]">
              Consultando registro do certificado...
            </div>
          }
        >
          <ValidateCertificateContent params={params} />
        </Suspense>
      </main>
      <Footer categories={categories} />
    </>
  );
}
