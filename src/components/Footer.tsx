import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  GraduationCap,
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

const QUICK_LINKS = [
  { label: "Início", href: "/#inicio" },
  { label: "Categorias de Cursos", href: "/#categorias" },
  { label: "Diferenciais", href: "/#diferenciais" },
  { label: "Como funciona", href: "/#como-funciona" },
  { label: "Perguntas Frequentes", href: "/#faq" },
  { label: "Simulação e Matrícula", href: "/#inscricao" },
];

async function CurrentYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de mais informações sobre os cursos da ${siteConfig.name}.`
  );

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

  return (
    <footer id="contato" className="bg-[#0B1437] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#4C1D95] to-[#6D28D9] shadow-md">
                <GraduationCap
                  className="w-5 h-5 text-[var(--mint)]"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-sm font-extrabold text-white leading-none font-heading">
                  UNIVERSIDADE
                </p>
                <p className="text-xs font-semibold text-[var(--mint)] tracking-widest uppercase leading-none mt-1">
                  {siteConfig.shortName}
                </p>
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-[var(--mint)] mb-2">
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
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
              Links Rápidos
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-slate-300 hover:text-[var(--mint)] transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--mint)] group-hover:scale-125 transition-transform" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
              Contato &amp; Atendimento
            </h3>
            <ul className="space-y-3.5">
              {contactItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="flex items-start gap-3">
                    <Icon
                      className="w-4 h-4 text-[var(--mint)] mt-0.5 flex-shrink-0"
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
                            item.href.startsWith("http") ? "_blank" : undefined
                          }
                          rel={
                            item.href.startsWith("http")
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className="text-sm text-slate-200 hover:text-[var(--mint)] transition-colors"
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
          </div>

          {/* Compliance */}
          <div>
            <h3 className="text-white font-bold text-sm mb-5 uppercase tracking-wider">
              Conformidade Acadêmica
            </h3>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="flex items-center gap-2 mb-2.5">
                <ShieldCheck
                  className="w-4 h-4 text-[var(--mint)]"
                  aria-hidden="true"
                />
                <p className="text-xs font-bold text-white">
                  Aviso Institucional
                </p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {siteConfig.institutionalNotice}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              {[
                "Aproveitamento de estudos conforme análise",
                "Validade conforme a legislação aplicável",
                "Suporte pedagógico dedicado",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs text-slate-300"
                >
                  <span className="w-1.5 h-1.5 bg-[var(--mint)] rounded-full flex-shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            ©{" "}
            <Suspense fallback={<span>2026</span>}>
              <CurrentYear />
            </Suspense>{" "}
            {siteConfig.name} — Todos os direitos reservados.
          </p>
          <p className="text-xs text-slate-400">{siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
