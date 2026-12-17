"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { HERO_SLIDES } from "@/data/hero-slides";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

const AUTOPLAY_INTERVAL_MS = 6000;

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = HERO_SLIDES.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      setCurrent((index + total) % total);
    },
    [total]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (paused || reducedMotion || total <= 1) return;
    const id = window.setInterval(() => {
      setCurrent((prevIndex) => (prevIndex + 1) % total);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, total]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  }

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) next();
      else prev();
    }
  }

  const whatsappUrl = buildWhatsAppUrl(
    `Olá! Gostaria de orientação sobre os cursos da ${siteConfig.name}.`
  );

  return (
    <section
      id="inicio"
      aria-roledescription="carousel"
      aria-label="Destaques da Universidade Master Educação"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[45vh] min-h-[340px] max-h-[420px] sm:h-[50vh] sm:min-h-[380px] sm:max-h-[460px] lg:h-[54vh] lg:min-h-[400px] lg:max-h-[490px] overflow-hidden bg-[#0B1437] text-white"
    >
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === current;
        const HeadingTag = isActive ? "h1" : "h2";

        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${index + 1} de ${total}: ${slide.titulo}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-500 ${
              isActive
                ? "opacity-100 z-10 pointer-events-auto"
                : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Right-side photographic panel on desktop, full-bleed on mobile */}
            <div className="absolute inset-0 md:left-[38%] lg:left-[42%]">
              <Image
                src={slide.imagem}
                alt={slide.alt}
                fill
                sizes="(min-width: 768px) 60vw, 100vw"
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                className="object-cover object-center"
              />
              {/* Mobile legibility overlay */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#0B1437]/95 via-[#0B1437]/85 to-[#0B1437]/55 md:from-[#0B1437]/85 md:via-[#0B1437]/30 md:to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Curved Navy + Gold Sweep on Desktop/Tablet */}
            <div
              className="hidden md:block absolute inset-y-0 left-0 w-[56%] lg:w-[54%] bg-[#0B1437]"
              aria-hidden="true"
            />
            <svg
              viewBox="0 0 180 500"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="hidden md:block absolute inset-y-0 left-[44%] lg:left-[43%] h-full w-32 lg:w-44 pointer-events-none"
            >
              <path
                d="M0,0 L120,0 C40,165 35,345 110,500 L0,500 Z"
                fill="#0B1437"
              />
              <path
                d="M120,0 C40,165 35,345 110,500"
                fill="none"
                stroke="#E0A326"
                strokeWidth="7"
              />
            </svg>

            {/* Subtle Crest Watermark Badge on right corner (desktop) */}
            <div
              className="hidden lg:flex absolute right-8 bottom-14 z-10 flex-col items-center justify-center w-28 h-28 rounded-full bg-[#0B1437]/80 border-2 border-[var(--gold)]/80 backdrop-blur-sm shadow-2xl"
              aria-hidden="true"
            >
              <GraduationCap className="w-9 h-9 text-[var(--gold)] mb-1" />
              <span className="text-[10px] font-bold tracking-widest text-white uppercase font-serif-display">
                Master
              </span>
            </div>

            {/* Foreground Text Content */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-14 lg:px-16 flex items-center pb-8 sm:pb-10">
              <div className="max-w-lg lg:max-w-xl">
                <HeadingTag className="font-serif-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.15] tracking-tight text-white">
                  {slide.tituloPrefixo}{" "}
                  <span className="text-[var(--gold-light)]">
                    {slide.tituloDestaque}
                  </span>
                </HeadingTag>

                <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-lg">
                  {slide.subtitulo}
                </p>

                <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.linkBotao}
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-lg transition-colors"
                  >
                    <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    {slide.textoBotao}
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex items-center gap-2 bg-[#0B1437]/85 hover:bg-[#132559] border border-white/30 text-white font-semibold text-xs sm:text-sm px-4 sm:px-5 py-3 rounded-xl transition-colors"
                  >
                    <MessageCircle
                      className="w-4 h-4 text-[var(--gold)]"
                      aria-hidden="true"
                    />
                    Falar no WhatsApp
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Prev / Next arrows */}
      <button
        type="button"
        onClick={prev}
        aria-label="Slide anterior"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0B1437]/80 hover:bg-[#0B1437] border border-[var(--gold)]/40 text-white items-center justify-center transition-colors"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={next}
        aria-label="Próximo slide"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0B1437]/80 hover:bg-[#0B1437] border border-[var(--gold)]/40 text-white items-center justify-center transition-colors"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Indicators */}
      <div
        className="absolute bottom-10 sm:bottom-11 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
        role="group"
        aria-label="Selecionar slide"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === current;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Ir para o slide ${index + 1}: ${slide.titulo}`}
              aria-current={isActive ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                isActive
                  ? "w-7 bg-[var(--gold)]"
                  : "w-2.5 bg-white/45 hover:bg-white/75"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
