"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq";

export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  if (FAQ_ITEMS.length === 0) {
    return null;
  }

  return (
    <section
      id="faq"
      className="py-14 sm:py-16 bg-white border-t border-slate-200/70"
      aria-labelledby="faq-titulo"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--gold-ink)] mb-2">
            Dúvidas frequentes
          </p>
          <h2
            id="faq-titulo"
            className="font-serif-display text-2xl sm:text-3xl font-bold text-[#0B1437] tracking-tight mb-3"
          >
            Perguntas Frequentes
          </h2>
          <p className="text-sm sm:text-base text-[var(--muted)]">
            Esclareça as principais dúvidas sobre aproveitamento de estudos,
            modalidades e documentação.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-[var(--surface)] overflow-hidden"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-bold text-sm sm:text-base text-[#0B1437] hover:bg-white transition-colors"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 flex-shrink-0 text-[var(--gold-ink)] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-5 pb-4 text-sm text-[var(--muted)] leading-relaxed bg-white border-t border-slate-100 pt-3"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
