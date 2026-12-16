"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  MessageCircle,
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
      className="relative w-full h-[46vh] min-h-[340px] max-h-[430px] sm:h-[54vh] sm:min-h-[390px] sm:max-h-[500px] lg:h-[56vh] lg:min-h-[410px] lg:max-h-[520px] overflow-hidden bg-[#0B1437] text-white"
    >
      {/* Slides */}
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
            className={`absolute inset-0 transition-opacity duration-700 ${
              isActive
                ? "opacity-100 z-10 pointer-events-auto"
                : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Image
              src={slide.imagem}
              alt={slide.alt}
              fill
              sizes="100vw"
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover object-center"
            />

            {/* Dark gradient overlay for WCAG AA contrast */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0B1437]/95 via-[#0B1437]/80 to-[#4C1D95]/55"
              aria-hidden="true"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B1437]/90 to-transparent"
              aria-hidden="true"
            />

            {/* Content */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center pb-8 sm:pb-10">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[var(--mint)] mb-2.5">
                  {siteConfig.tagline}
                </p>

                <HeadingTag className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-white max-w-xl">
                  {slide.titulo}
                </HeadingTag>

                <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-200 leading-relaxed line-clamp-2 sm:line-clamp-1 max-w-xl">
                  {slide.subtitulo}
                </p>

                <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.linkBotao}
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex items-center gap-2 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold text-sm sm:text-base px-5 sm:px-6 py-3 rounded-xl shadow-lg transition-colors"
                  >
                    {slide.textoBotao}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base px-4 sm:px-5 py-3 rounded-xl backdrop-blur-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[var(--mint)]" aria-hidden="true" />
                    Falar no WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Prev / Next arrows (desktop & tablet) */}
      <button
        type="button"
        onClick={prev}
        aria-label="Slide anterior"
        className="hidden sm:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0B1437]/70 hover:bg-[#0B1437] border border-white/20 text-white items-center justify-center transition-colors"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={next}
        aria-label="Próximo slide"
        className="hidden sm:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#0B1437]/70 hover:bg-[#0B1437] border border-white/20 text-white items-center justify-center transition-colors"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Indicators */}
      <div
        className="absolute bottom-10 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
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
                  ? "w-7 bg-[var(--mint)]"
                  : "w-2.5 bg-white/45 hover:bg-white/75"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
