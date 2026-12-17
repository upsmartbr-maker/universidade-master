"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Building2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site.config";
import type { CategoryWithCount } from "@/config/categories.config";
import {
  SOCIAL_NETWORKS,
  type SiteSettings,
} from "@/lib/site-settings-config";
import { SocialNetworkIcon } from "@/components/SocialNetworkIcon";

const QUICK_LINKS = [
  { label: "Início", href: "/#inicio" },
  { label: "Categorias de Cursos", href: "/#categorias" },
  { label: "Trilhas de Formação", href: "/#trilhas" },
  { label: "Diferenciais", href: "/#diferenciais" },
  { label: "Validar Diploma", href: "/validar" },
  { label: "Perguntas Frequentes", href: "/#faq" },
  { label: "Simulação e Matrícula", href: "/#inscricao" },
];

type FooterModalKind = "about" | "lgpd" | null;

export default function FooterClient({
  categories,
  settings,
  whatsappUrl,
  currentYearSlot,
}: {
  categories: CategoryWithCount[];
  settings: SiteSettings;
  whatsappUrl: string;
  currentYearSlot: ReactNode;
}) {
  const [openModal, setOpenModal] = useState<FooterModalKind>(null);

  useEffect(() => {
    if (!openModal) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenModal(null);
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openModal]);

  const contactItems = [
    siteConfig.landlinePhone
      ? { icon: Phone, label: "Telefone", value: siteConfig.landlinePhone }
      : null,
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: siteConfig.whatsappDisplay,
      href: whatsappUrl,
    },
    {
      icon: Mail,
      label: "E-mail",
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    },
    siteConfig.address
      ? { icon: MapPin, label: "Endereço", value: siteConfig.address }
      : null,
    { icon: Clock, label: "Atendimento", value: siteConfig.hours },
  ].filter(Boolean) as Array<{
    icon: React.ElementType;
    label: string;
    value: string;
    href?: string;
  }>;

  const modalContent =
    openModal === "about"
      ? {
          title: "Quem Somos",
          subtitle: siteConfig.name,
          icon: Building2,
          body: settings.aboutUsText,
        }
      : openModal === "lgpd"
        ? {
            title: "LGPD — Política de Privacidade e Proteção de Dados",
            subtitle: "Lei nº 13.709/2018",
            icon: ShieldCheck,
            body: settings.lgpdText,
          }
        : null;

  return (
    <>
      <footer
        id="contato"
        className="bg-[#0B1437] text-slate-300 border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Column 1: Brand + Social */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#132559] border-2 border-[var(--gold)] shadow-md">
                  <GraduationCap
                    className="w-5 h-5 text-[var(--gold)]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-none font-serif-display">
                    UNIVERSIDADE
                  </p>
                  <p className="text-xs font-bold text-[var(--gold-light)] tracking-widest uppercase leading-none mt-1">
                    {siteConfig.shortName}
                  </p>
                </div>
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-light)] mb-2">
                {siteConfig.tagline}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                {siteConfig.footerSummary}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Fale no WhatsApp
              </a>

              {/* Social Media Icons (all 5 always visible; unlinked stay inactive) */}
              <div className="mt-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Redes Sociais
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {SOCIAL_NETWORKS.map((net) => {
                    const url = settings.socialLinks[net.key]?.trim();
                    if (url) {
                      return (
                        <a
                          key={net.key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={net.label}
                          title={net.label}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 border border-white/15 text-slate-100 hover:bg-[var(--gold)] hover:text-[#0B1437] hover:border-[var(--gold)] transition-colors"
                        >
                          <SocialNetworkIcon
                            network={net.key}
                            className="w-4 h-4"
                          />
                        </a>
                      );
                    }
                    return (
                      <button
                        key={net.key}
                        type="button"
                        disabled
                        aria-label={`${net.label} (em breve)`}
                        title={`${net.label} — Em breve`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-slate-400 opacity-40 cursor-not-allowed"
                      >
                        <SocialNetworkIcon
                          network={net.key}
                          className="w-4 h-4"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 2: Quick links + Quem Somos & LGPD */}
            <div>
              <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
                Links Rápidos
              </h3>
              <ul className="space-y-2.5">
                {QUICK_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-slate-300 hover:text-[var(--gold-light)] transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] group-hover:scale-125 transition-transform" />
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setOpenModal("about")}
                    className="text-sm text-slate-300 hover:text-[var(--gold-light)] transition-colors flex items-center gap-2 group text-left"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] group-hover:scale-125 transition-transform" />
                    Quem Somos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setOpenModal("lgpd")}
                    className="text-sm text-slate-300 hover:text-[var(--gold-light)] transition-colors flex items-center gap-2 group text-left"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] group-hover:scale-125 transition-transform" />
                    LGPD — Proteção de Dados
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Academic Formations */}
            <div>
              <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
                Formações
              </h3>
              <ul className="space-y-2.5">
                {categories.length === 0 ? (
                  <li className="text-sm text-slate-400">
                    Catálogo em atualização
                  </li>
                ) : (
                  categories.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/cursos/${cat.slug}`}
                        className="text-sm text-slate-300 hover:text-[var(--gold-light)] transition-colors flex items-center gap-2 group"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] group-hover:scale-125 transition-transform" />
                        {cat.shortLabel}
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Column 4: Contact & Compliance */}
            <div>
              <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
                Contato &amp; Conformidade
              </h3>
              <ul className="space-y-3 mb-5">
                {contactItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label} className="flex items-start gap-2.5">
                      <Icon
                        className="w-4 h-4 text-[var(--gold)] mt-0.5 flex-shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          {item.label}
                        </p>
                        {item.href ? (
                          <a
                            href={item.href}
                            target={
                              item.href.startsWith("http")
                                ? "_blank"
                                : undefined
                            }
                            rel={
                              item.href.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            className="text-sm text-slate-200 hover:text-[var(--gold-light)] transition-colors"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-sm text-slate-200">{item.value}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="bg-white/5 rounded-xl p-3.5 border border-white/10">
                <div className="flex items-center gap-2 mb-1.5">
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--gold)]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold text-white">
                    Aviso Institucional
                  </p>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {siteConfig.institutionalNotice}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-slate-400 text-center sm:text-left">
              © {currentYearSlot} {siteConfig.name} — Todos os direitos
              reservados.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
              <button
                type="button"
                onClick={() => setOpenModal("about")}
                className="hover:text-[var(--gold-light)] transition-colors underline-offset-4 hover:underline"
              >
                Quem Somos
              </button>
              <span aria-hidden="true" className="text-white/20">
                •
              </span>
              <button
                type="button"
                onClick={() => setOpenModal("lgpd")}
                className="hover:text-[var(--gold-light)] transition-colors underline-offset-4 hover:underline"
              >
                LGPD
              </button>
              <span aria-hidden="true" className="text-white/20 hidden sm:inline">
                •
              </span>
              <span className="hidden sm:inline">{siteConfig.tagline}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Quick-reading Modal for Quem Somos / LGPD */}
      {modalContent && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1437]/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-policy-modal-title"
          onClick={() => setOpenModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B1437] border-b-2 border-[var(--gold)] px-6 py-4 flex items-center justify-between gap-4 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-[var(--gold)]/40 flex items-center justify-center text-[var(--gold)] flex-shrink-0">
                  <modalContent.icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--gold-light)] truncate">
                    {modalContent.subtitle}
                  </p>
                  <h2
                    id="footer-policy-modal-title"
                    className="font-serif-display text-lg font-bold leading-snug truncate"
                  >
                    {modalContent.title}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="Fechar janela"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto text-sm text-[var(--text)] leading-relaxed whitespace-pre-line">
              {modalContent.body}
            </div>

            <div className="px-6 py-4 bg-[var(--surface)] border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                className="bg-[#0B1437] hover:bg-[#132559] text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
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
