"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  BookOpen,
  MessageCircle,
  ArrowRight,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type { Course } from "@/lib/courses-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site.config";

interface CourseDirectoryProps {
  categorySlug: string;
  categoryLabel: string;
  initialItems: Course[];
  initialTotal: number;
  initialHasMore: boolean;
  areas: string[];
  durationsOrWorkloads: string[];
  totalCategoryCount: number;
}

const PAGE_SIZE = 24;

export default function CourseDirectory({
  categorySlug,
  categoryLabel,
  initialItems,
  initialTotal,
  initialHasMore,
  areas,
  durationsOrWorkloads,
  totalCategoryCount,
}: CourseDirectoryProps) {
  const [items, setItems] = useState<Course[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);

  const [query, setQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const isFirstRender = useRef(true);

  const hasFilters =
    query.trim() !== "" || selectedArea !== "" || selectedTime !== "";

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          categoria: categorySlug,
          q: query.trim(),
          area: selectedArea,
          time: selectedTime,
          page: "1",
          limit: String(PAGE_SIZE),
        });
        const res = await fetch(`/api/cursos?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setItems(data.items);
        setTotal(data.total);
        setHasMore(data.hasMore);
        setPage(1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [categorySlug, query, selectedArea, selectedTime]);

  async function handleLoadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const qs = new URLSearchParams({
        categoria: categorySlug,
        q: query.trim(),
        area: selectedArea,
        time: selectedTime,
        page: String(nextPage),
        limit: String(PAGE_SIZE),
      });
      const res = await fetch(`/api/cursos?${qs.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      setItems((prev) => [...prev, ...data.items]);
      setTotal(data.total);
      setHasMore(data.hasMore);
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  }

  function clearFilters() {
    setQuery("");
    setSelectedArea("");
    setSelectedTime("");
  }

  const fallbackWhatsappUrl = buildWhatsAppUrl(
    `Olá! Procuro um curso na categoria "${categoryLabel}" da ${siteConfig.name} e gostaria de ajuda.`
  );

  // Category with 0 courses configured in catalog
  if (totalCategoryCount === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
        <BookOpen
          className="w-12 h-12 text-[var(--violet)] mx-auto mb-4 opacity-80"
          aria-hidden="true"
        />
        <h2 className="text-xl font-extrabold text-[var(--text)] mb-2">
          Nenhum curso listado nesta categoria no momento
        </h2>
        <p className="text-sm text-[var(--muted)] max-w-xl mx-auto mb-6">
          Nossa equipe pedagógica realiza atendimento personalizado para verificar
          a disponibilidade e o melhor aproveitamento de estudos para o seu caso.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={fallbackWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold px-6 py-3 rounded-xl transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Consultar no WhatsApp
          </a>
          <Link
            href="/cursos/aperfeicoamento"
            className="inline-flex items-center gap-2 border border-slate-200 hover:border-[var(--violet)] text-[var(--text)] font-semibold px-5 py-3 rounded-xl transition-colors text-sm"
          >
            Ver Aperfeiçoamento e Atualização
          </Link>
          <Link
            href="/cursos/pos-graduacao-e-mba"
            className="inline-flex items-center gap-2 border border-slate-200 hover:border-[var(--violet)] text-[var(--text)] font-semibold px-5 py-3 rounded-xl transition-colors text-sm"
          >
            Ver Pós-Graduação e MBA
          </Link>
        </div>
      </div>
    );
  }

  const showAreaFilter = areas.length > 1;
  const showTimeFilter = durationsOrWorkloads.length > 1;

  return (
    <div className="space-y-6">
      {/* Search and filters bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div
            className={
              showAreaFilter && showTimeFilter
                ? "md:col-span-6"
                : showAreaFilter || showTimeFilter
                ? "md:col-span-8"
                : "md:col-span-12"
            }
          >
            <label htmlFor="curso-busca" className="sr-only">
              Buscar curso pelo nome
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="curso-busca"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar curso pelo nome..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-[var(--violet)] text-sm text-[var(--text)] bg-white outline-none transition-colors"
              />
            </div>
          </div>

          {showAreaFilter && (
            <div className="md:col-span-3">
              <label htmlFor="curso-area" className="sr-only">
                Filtrar por área
              </label>
              <select
                id="curso-area"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[var(--violet)] text-sm text-[var(--text)] bg-white outline-none transition-colors"
              >
                <option value="">Todas as áreas</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showTimeFilter && (
            <div className="md:col-span-3">
              <label htmlFor="curso-carga" className="sr-only">
                Filtrar por duração ou carga horária
              </label>
              <select
                id="curso-carga"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[var(--violet)] text-sm text-[var(--text)] bg-white outline-none transition-colors"
              >
                <option value="">Duração / Carga horária</option>
                {durationsOrWorkloads.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>
            {loading ? (
              "Buscando cursos..."
            ) : (
              <>
                Exibindo <strong className="text-[var(--text)]">{items.length}</strong> de{" "}
                <strong className="text-[var(--text)]">{total}</strong>{" "}
                {total === 1 ? "curso encontrado" : "cursos encontrados"}
              </>
            )}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-[var(--violet)] font-semibold hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* Results grid or empty state */}
      {items.length === 0 && !loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
          <BookOpen
            className="w-11 h-11 text-[var(--muted)] mx-auto mb-3 opacity-60"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-[var(--text)] mb-1">
            Nenhum curso encontrado
          </h2>
          <p className="text-sm text-[var(--muted)] max-w-md mx-auto mb-6">
            Não encontramos cursos com os filtros informados. Você pode limpar a
            busca ou falar diretamente com nossa equipe pelo WhatsApp.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 border border-slate-200 hover:border-[var(--violet)] text-[var(--text)] font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Limpar busca
              </button>
            )}
            <a
              href={fallbackWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((course) => {
              const formHref = `/?categoria=${encodeURIComponent(
                categorySlug
              )}&curso=${encodeURIComponent(course.name)}#inscricao`;
              const courseWaUrl = buildWhatsAppUrl(
                `Olá! Tenho interesse no curso "${course.name}" (${categoryLabel}) da ${siteConfig.name}.`
              );
              const timeInfo = course.duration
                ? `Duração: ${course.duration}`
                : course.workload
                ? `Carga horária: ${course.workload}`
                : null;

              return (
                <article
                  key={`${course.name}-${course.area ?? ""}-${course.workload ?? course.duration ?? ""}`}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                      <span className="text-[11px] font-semibold text-[var(--violet)] bg-violet-50 border border-violet-200/70 px-2.5 py-0.5 rounded-full">
                        {course.area ?? categoryLabel}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[var(--text)] leading-snug mb-3">
                      {course.name}
                    </h2>

                    {timeInfo && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] mb-4">
                        <Clock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        {timeInfo}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                    <Link
                      href={formHref}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors"
                    >
                      Quero este curso
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <a
                      href={courseWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 border border-[#15803D]/30 bg-emerald-50 hover:bg-emerald-100 text-[#166534] font-semibold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 bg-[#0B1437] hover:bg-[#1E293B] disabled:opacity-60 text-white font-bold px-7 py-3 rounded-xl text-sm shadow-sm transition-colors"
              >
                {loadingMore && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                {loadingMore ? "Carregando..." : "Carregar mais cursos"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
