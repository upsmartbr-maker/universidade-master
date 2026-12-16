"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { GraduationCap, Menu, X, MessageCircle, ArrowRight } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

const NAV_LINKS = [
  { label: "Início", href: "/#inicio" },
  { label: "Cursos", href: "/#categorias" },
  { label: "Diferenciais", href: "/#diferenciais" },
  { label: "Como funciona", href: "/#como-funciona" },
  { label: "Contato", href: "/#contato" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de saber mais sobre os cursos da ${siteConfig.name}.`
  );

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-md border-slate-200/80"
            : "bg-white border-slate-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/#inicio" className="flex items-center gap-2.5 group">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B1437] to-[#4C1D95] shadow-sm">
                <GraduationCap className="w-5 h-5 text-[var(--mint)]" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <p className="text-[13px] font-extrabold text-[#0B1437] tracking-tight leading-none font-heading">
                  UNIVERSIDADE
                </p>
                <p className="text-[11px] font-semibold text-[#4C1D95] tracking-widest leading-none uppercase mt-0.5">
                  {siteConfig.shortName}
                </p>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-6">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-sm font-medium text-[var(--text)]/80 hover:text-[#4C1D95] transition-colors relative py-1"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="hidden lg:flex items-center gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#15803D]/30 bg-emerald-50 hover:bg-emerald-100 text-[#166534] text-sm font-semibold px-3.5 py-2 rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp
              </a>
              <Link
                href="/#inscricao"
                className="inline-flex items-center gap-1.5 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] text-sm font-bold px-4 py-2 rounded-xl shadow-sm transition-colors"
              >
                Escolher meu curso
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              className="lg:hidden p-2 text-[var(--text)] rounded-lg hover:bg-slate-100 transition-colors"
              onClick={() => setOpen((prev) => !prev)}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden bg-white border-t border-slate-100 shadow-lg animate-slide-down">
            <nav aria-label="Menu móvel" className="px-4 py-4 space-y-1">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-2.5 px-3 text-sm font-medium text-[var(--text)] hover:bg-slate-50 hover:text-[#4C1D95] rounded-xl transition-colors"
                >
                  {l.label}
                </Link>
              ))}
              <div className="pt-3 space-y-2 border-t border-slate-100">
                <Link
                  href="/#inscricao"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] py-3 rounded-xl font-bold text-sm transition-colors"
                >
                  Escolher meu curso
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 w-full border border-[#15803D]/30 bg-emerald-50 text-[#166534] py-3 rounded-xl font-semibold text-sm"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Fale no WhatsApp
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Floating WhatsApp button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex items-center justify-center w-13 h-13 bg-[#25D366] hover:bg-[#16A34A] text-[#052E16] rounded-full shadow-lg transition-transform hover:scale-105 group"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
        <span className="absolute right-16 bg-[#0B1437] text-white text-xs font-medium rounded-lg px-3 py-1.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
          Fale no WhatsApp
        </span>
      </a>
    </>
  );
}
