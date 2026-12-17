import Image from "next/image";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export default function CtaBannerSection() {
  return (
    <section
      className="relative overflow-hidden bg-[#0B1437] text-white border-t-2 border-[var(--gold)]"
      aria-label="Chamada para matrícula"
    >
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <Image
          src="/images/cta-strip.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0B1437] via-[#0B1437]/90 to-[#0B1437]/80 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="hidden sm:flex w-12 h-12 rounded-xl bg-[#132559] border border-[var(--gold)]/60 items-center justify-center text-[var(--gold)] flex-shrink-0">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-serif-display text-lg sm:text-xl font-bold text-[var(--gold-light)]">
              {siteConfig.name}
            </p>
            <p className="text-sm sm:text-base text-slate-200">
              {siteConfig.tagline}. Acelere sua formação com aproveitamento de
              estudos.
            </p>
          </div>
        </div>

        <Link
          href="/#inscricao"
          className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg transition-colors flex-shrink-0"
        >
          Escolher meu curso
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
