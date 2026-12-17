"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Menu,
  X,
  MessageCircle,
  Mail,
  Clock,
  Phone,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";
import type { CategoryWithCount } from "@/config/categories.config";
import { CategoryIcon } from "@/components/CategoryIcon";

const NAV_LINKS = [
  { label: "Início", href: "/#inicio" },
  { label: "Trilhas", href: "/#trilhas" },
  { label: "Diferenciais", href: "/#diferenciais" },
  { label: "Dúvidas", href: "/#faq" },
  { label: "Contato", href: "/#contato" },
];

export default function Header({
  categories = [],
}: {
  categories?: CategoryWithCount[];
}) {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de saber mais sobre os cursos da ${siteConfig.name}.`
  );

  return (
    <>
      {/* Institutional top utility bar */}
      <div className="bg-[#0B1437] text-slate-200 border-b border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 overflow-hidden">
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[var(--gold-light)] transition-colors truncate"
            >
              <Mail
                className="w-3.5 h-3.5 text-[var(--gold)] flex-shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{siteConfig.email}</span>
            </a>

            {siteConfig.landlinePhone && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
                <Phone
                  className="w-3.5 h-3.5 text-[var(--gold)]"
                  aria-hidden="true"
                />
                {siteConfig.landlinePhone}
              </span>
            )}

            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 border-l border-white/15 pl-4">
              <Clock
                className="w-3.5 h-3.5 text-[var(--gold)]"
                aria-hidden="true"
              />
              {siteConfig.hours}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[var(--gold-light)] transition-colors font-medium"
            >
              <MessageCircle
                className="w-3.5 h-3.5 text-[var(--gold)]"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">WhatsApp:</span>{" "}
              {siteConfig.whatsappDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-md border-slate-200/80"
            : "bg-white border-slate-200/70"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[68px]">
            {/* Institutional Crest Logo */}
            <Link href="/#inicio" className="flex items-center gap-3 group">
              <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#0B1437] border-2 border-[var(--gold)] shadow-sm group-hover:scale-105 transition-transform">
                <GraduationCap
                  className="w-5 h-5 text-[var(--gold)]"
                  aria-hidden="true"
                />
              </div>
              <div className="leading-tight">
                <p className="text-[13px] sm:text-sm font-bold text-[#0B1437] tracking-tight leading-none font-serif-display">
                  UNIVERSIDADE
                </p>
                <p className="text-[11px] font-bold text-[var(--gold-ink)] tracking-widest leading-none uppercase mt-0.5">
                  {siteConfig.shortName}
                </p>
                <p className="hidden sm:block text-[10px] text-[var(--muted)] leading-none mt-1">
                  {siteConfig.tagline}
                </p>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav
              aria-label="Navegação principal"
              className="hidden lg:flex items-center gap-1"
            >
              <Link
                href="/#inicio"
                className="px-3 py-1.5 rounded-lg text-sm font-semibold text-[#0B1437] bg-amber-50/90 border border-amber-200/60"
              >
                Início
              </Link>

              {/* Formações Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  aria-expanded={dropdownOpen}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text)]/85 hover:text-[#0B1437] hover:bg-slate-50 transition-colors"
                >
                  Formações
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-slide-down">
                    {categories.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-[var(--muted)]">
                        Novos cursos com apostilas em preparação. Fale conosco
                        pelo WhatsApp!
                      </p>
                    ) : (
                      categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/cursos/${cat.slug}`}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-amber-50/70 transition-colors group"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[#0B1437] text-[var(--gold)] flex items-center justify-center flex-shrink-0">
                              <CategoryIcon
                                icon={cat.icon}
                                className="w-3.5 h-3.5"
                              />
                            </span>
                            <span className="text-xs font-semibold text-[var(--text)] truncate group-hover:text-[#0B1437]">
                              {cat.shortLabel}
                            </span>
                          </span>
                          <span className="text-[11px] font-bold text-[var(--gold-ink)] bg-amber-50 px-2 py-0.5 rounded-full flex-shrink-0">
                            {cat.courseCount}
                          </span>
                        </Link>
                      ))
                    )}
                    <div className="mt-1 pt-1 border-t border-slate-100">
                      <Link
                        href="/#categorias"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-[#0B1437] hover:text-[var(--gold-ink)]"
                      >
                        Ver todas as categorias
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {NAV_LINKS.slice(1).map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--text)]/80 hover:text-[#0B1437] hover:bg-slate-50 transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Right CTA */}
            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                href="/validar"
                className="inline-flex items-center gap-1.5 border border-[#0B1437]/20 bg-slate-50 hover:bg-amber-50 hover:border-[var(--gold)] text-[#0B1437] text-sm font-semibold px-3.5 py-2 rounded-xl transition-colors"
              >
                <ShieldCheck
                  className="w-4 h-4 text-[var(--gold-ink)]"
                  aria-hidden="true"
                />
                Validar Diploma
              </Link>
              <Link
                href="/#inscricao"
                className="inline-flex items-center gap-1.5 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] text-sm font-bold px-4 py-2 rounded-xl shadow-sm transition-colors"
              >
                Escolher meu curso
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              className="lg:hidden p-2 text-[#0B1437] rounded-lg hover:bg-slate-100 transition-colors"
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
          <div className="lg:hidden bg-white border-t border-slate-100 shadow-lg animate-slide-down max-h-[80vh] overflow-y-auto">
            <nav aria-label="Menu móvel" className="px-4 py-4 space-y-1">
              <Link
                href="/#inicio"
                onClick={() => setOpen(false)}
                className="block py-2.5 px-3 text-sm font-bold text-[#0B1437] bg-amber-50/70 rounded-xl"
              >
                Início
              </Link>

              <div className="py-2 px-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)] mb-2">
                  Formações
                </p>
                <div className="grid grid-cols-1 gap-1 pl-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/cursos/${cat.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between py-1.5 px-2 text-xs font-semibold text-[var(--text)] hover:bg-slate-50 rounded-lg"
                    >
                      <span>{cat.shortLabel}</span>
                      <span className="text-[11px] text-[var(--muted)]">
                        {cat.courseCount} cursos
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {NAV_LINKS.slice(1).map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-2.5 px-3 text-sm font-medium text-[var(--text)] hover:bg-slate-50 rounded-xl transition-colors"
                >
                  {l.label}
                </Link>
              ))}

              <div className="pt-3 space-y-2 border-t border-slate-100">
                <Link
                  href="/#inscricao"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] py-3 rounded-xl font-bold text-sm transition-colors"
                >
                  Escolher meu curso
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/validar"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 w-full border border-[#0B1437]/20 bg-slate-50 hover:bg-amber-50 text-[#0B1437] py-3 rounded-xl font-semibold text-sm transition-colors"
                >
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--gold-ink)]"
                    aria-hidden="true"
                  />
                  Validar Diploma
                </Link>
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
