"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import {
  DEFAULT_ABOUT_US_TEXT,
  DEFAULT_LGPD_TEXT,
  SOCIAL_NETWORKS,
  type SiteSettings,
  type SiteSocialLinks,
  type SocialNetworkKey,
} from "@/lib/site-settings-config";
import { SocialNetworkIcon } from "@/components/SocialNetworkIcon";

export default function AdminSettingsTab() {
  const [aboutUsText, setAboutUsText] = useState(DEFAULT_ABOUT_US_TEXT);
  const [lgpdText, setLgpdText] = useState(DEFAULT_LGPD_TEXT);
  const [socialLinks, setSocialLinks] = useState<SiteSocialLinks>({
    instagram: "",
    facebook: "",
    linkedin: "",
    tiktok: "",
    kwai: "",
  });
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setErrorMsg(
            data.error ?? "Não foi possível carregar as configurações."
          );
          return;
        }
        const settings = data.settings as SiteSettings | undefined;
        if (settings) {
          setAboutUsText(settings.aboutUsText || DEFAULT_ABOUT_US_TEXT);
          setLgpdText(settings.lgpdText || DEFAULT_LGPD_TEXT);
          setSocialLinks({
            instagram: settings.socialLinks?.instagram ?? "",
            facebook: settings.socialLinks?.facebook ?? "",
            linkedin: settings.socialLinks?.linkedin ?? "",
            tiktok: settings.socialLinks?.tiktok ?? "",
            kwai: settings.socialLinks?.kwai ?? "",
          });
          setUpdatedAt(settings.updatedAt ?? null);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg("Erro ao buscar configurações institucionais.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function updateSocialField(key: SocialNetworkKey, value: string) {
    setSocialLinks((prev) => ({ ...prev, [key]: value }));
    setFeedback(null);
    setErrorMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aboutUsText,
          lgpdText,
          socialLinks,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erro ao salvar configurações.");
        return;
      }
      const saved = data.settings as SiteSettings | undefined;
      if (saved) {
        setAboutUsText(saved.aboutUsText);
        setLgpdText(saved.lgpdText);
        setSocialLinks(saved.socialLinks);
        setUpdatedAt(saved.updatedAt);
      }
      setFeedback(
        "Configurações salvas! O rodapé do site já exibe o conteúdo atualizado."
      );
    } catch {
      setErrorMsg("Falha de comunicação ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-[var(--muted)] flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--gold-ink)]" />
        Carregando configurações do rodapé e redes sociais...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-900 rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Quem Somos */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B1437] text-[var(--gold)] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-display text-lg font-bold text-[#0B1437]">
                Quem Somos (Rodapé do Site)
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Texto exibido quando o visitante clica em &ldquo;Quem Somos&rdquo;
                no rodapé.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setAboutUsText(DEFAULT_ABOUT_US_TEXT);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1437] hover:text-[var(--gold-ink)] border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar texto sugerido
          </button>
        </div>

        <div>
          <label
            htmlFor="admin-about-us"
            className="block text-xs font-semibold text-[#0B1437] mb-1.5"
          >
            Texto institucional de Quem Somos
          </label>
          <textarea
            id="admin-about-us"
            rows={6}
            value={aboutUsText}
            onChange={(e) => {
              setAboutUsText(e.target.value);
              setFeedback(null);
            }}
            placeholder="Descreva a história, missão e diferenciais da instituição..."
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-4 py-3 text-sm text-[var(--text)] outline-none leading-relaxed"
          />
          <p className="text-[11px] text-[var(--muted)] mt-1 text-right">
            {aboutUsText.length} caracteres
          </p>
        </div>
      </section>

      {/* LGPD */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B1437] text-[var(--gold)] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-display text-lg font-bold text-[#0B1437]">
                LGPD — Proteção de Dados (Rodapé do Site)
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Conteúdo exibido ao clicar no link &ldquo;LGPD&rdquo; no rodapé.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLgpdText(DEFAULT_LGPD_TEXT);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1437] hover:text-[var(--gold-ink)] border border-slate-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar modelo LGPD
          </button>
        </div>

        <div>
          <label
            htmlFor="admin-lgpd-text"
            className="block text-xs font-semibold text-[#0B1437] mb-1.5"
          >
            Texto da Política de Privacidade e LGPD
          </label>
          <textarea
            id="admin-lgpd-text"
            rows={8}
            value={lgpdText}
            onChange={(e) => {
              setLgpdText(e.target.value);
              setFeedback(null);
            }}
            placeholder="Redija as informações de privacidade, uso de dados e canal do encarregado (DPO)..."
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-4 py-3 text-sm text-[var(--text)] outline-none leading-relaxed"
          />
          <p className="text-[11px] text-[var(--muted)] mt-1 text-right">
            {lgpdText.length} caracteres
          </p>
        </div>
      </section>

      {/* Redes Sociais */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0B1437] text-[var(--gold)] flex items-center justify-center">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#0B1437]">
              Redes Sociais no Rodapé
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Os 5 ícones ficam visíveis no rodapé; redes sem link preenchido
              permanecem inativas até você informar o endereço.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SOCIAL_NETWORKS.map((net) => {
            const value = socialLinks[net.key];
            const isFilled = value.trim().length > 0;
            return (
              <div key={net.key}>
                <label
                  htmlFor={`social-${net.key}`}
                  className="flex items-center justify-between text-xs font-semibold text-[#0B1437] mb-1.5"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-[#0B1437] flex items-center justify-center">
                      <SocialNetworkIcon
                        network={net.key}
                        className="w-3.5 h-3.5"
                      />
                    </span>
                    {net.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isFilled
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isFilled ? "Ativo no rodapé" : "Inativo (sem link)"}
                  </span>
                </label>
                <input
                  id={`social-${net.key}`}
                  type="text"
                  value={value}
                  onChange={(e) => updateSocialField(net.key, e.target.value)}
                  placeholder={net.placeholder}
                  className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text)] outline-none"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
        <p className="text-xs text-[var(--muted)]">
          {updatedAt
            ? `Última atualização: ${new Date(updatedAt).toLocaleString("pt-BR")}`
            : "Utilizando textos padrão iniciais."}
        </p>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] disabled:opacity-60 text-[#0B1437] font-bold text-sm px-6 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "Salvando..." : "Salvar Configurações"}
        </button>
      </div>
    </form>
  );
}
