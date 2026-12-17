import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DiplomaValidationCard from "@/components/DiplomaValidationCard";
import { getPublicCategoriesWithCounts } from "@/lib/courses-repo";
import { siteConfig } from "@/config/site.config";

export const metadata: Metadata = {
  title: "Validar Diploma e Certificado",
  description: `Consulte a autenticidade de diplomas e certificados emitidos pela ${siteConfig.name} pelo código de registro ou arquivo XML.`,
};

export default async function ValidarDiplomaPage() {
  const categories = await getPublicCategoriesWithCounts();

  return (
    <>
      <Header categories={categories} />
      <main className="min-h-[70vh] bg-[var(--surface)]">
        <section className="bg-gradient-to-br from-[#0B1437] via-[#0F1E4D] to-[#132559] text-white py-10 sm:py-14 border-b-4 border-[var(--gold)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/#inicio"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-[var(--gold-light)] transition-colors mb-5"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar para a página inicial
            </Link>

            <div className="flex items-start gap-4">
              <div className="hidden sm:flex w-13 h-13 rounded-xl bg-white/10 border border-[var(--gold)]/40 items-center justify-center text-[var(--gold)] flex-shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-light)] mb-1">
                  Autenticidade Institucional
                </p>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-serif-display">
                  Validar Diploma ou Certificado
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl">
                  Verifique em segundos a validade do documento acadêmico
                  informando o código de registro / QR Code ou enviando o
                  arquivo XML oficial.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <DiplomaValidationCard />
        </section>
      </main>
      <Footer categories={categories} />
    </>
  );
}
