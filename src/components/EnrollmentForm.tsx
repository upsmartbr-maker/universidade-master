"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  MessageCircle,
  Send,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  User,
  Mail,
  Phone,
  Loader2,
  Clock,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { COURSES_CATALOG, type Course } from "@/lib/courses-data";
import { buildWhatsAppUrl, buildLeadMessage } from "@/lib/whatsapp";
import {
  findCategory,
  formatCategoryDisplayName,
  getVisibleCategories,
} from "@/config/categories.config";
import CategoryCard from "@/components/CategoryCard";

type Step = 1 | 2 | 3 | 4;

const MODALITIES = [
  "Tenho pressa / Preciso de aceleração ou aproveitamento",
  "Primeira graduação / Início de carreira",
  "Progressão de carreira / Concurso público",
  "Transferência de outra instituição",
  "Reingresso após interrupção dos estudos",
  "Outro objetivo",
];

function phoneMask(v: string) {
  return v
    .replace(/\D/g, "")
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{4})$/, "$1-$2")
    .slice(0, 15);
}

function CourseBadge({ course }: { course: Course | undefined }) {
  if (!course) return null;

  const info = course.duration
    ? `Duração estimada: ${course.duration}`
    : course.workload
    ? `Carga horária: ${course.workload}`
    : null;

  if (!info) return null;

  return (
    <div className="mt-2 inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full animate-fade-in">
      <Clock className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
      {info}
    </div>
  );
}

interface EnrollmentFormInnerProps {
  initialStep: Step;
  initialCategorySlug: string;
  initialCourse: string;
  initialCustomCourse: string;
}

function EnrollmentFormInner({
  initialStep,
  initialCategorySlug,
  initialCourse,
  initialCustomCourse,
}: EnrollmentFormInnerProps) {
  const visibleCategories = useMemo(() => getVisibleCategories(), []);

  const [step, setStep] = useState<Step>(initialStep);
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug);
  const [course, setCourse] = useState(initialCourse);
  const [customCourse, setCustomCourse] = useState(initialCustomCourse);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [modality, setModality] = useState("");
  const [stepError, setStepError] = useState<string | null>(null);
  const [success, setSuccess] = useState<"whatsapp" | "lead" | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedCategoryObj = useMemo(
    () => visibleCategories.find((c) => c.slug === categorySlug),
    [visibleCategories, categorySlug]
  );

  const categoryLabel = selectedCategoryObj
    ? selectedCategoryObj.label
    : formatCategoryDisplayName(categorySlug);

  const availableCourses: Course[] = useMemo(() => {
    if (!selectedCategoryObj) return [];
    const list = COURSES_CATALOG[selectedCategoryObj.catalogKey] ?? [];
    return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [selectedCategoryObj]);

  const selectedCourseObj: Course | undefined = useMemo(
    () =>
      course && course !== "__custom__"
        ? availableCourses.find((c) => c.name === course)
        : undefined,
    [course, availableCourses]
  );

  const isOtherCourse = course === "__custom__";
  const effectiveCourse = isOtherCourse ? customCourse.trim() : course;

  const canGoStep2 = categorySlug !== "";
  const canGoStep3 =
    course !== "" && (!isOtherCourse || customCourse.trim() !== "");
  const canGoStep4 =
    name.trim() !== "" &&
    email.trim() !== "" &&
    phone.trim() !== "" &&
    modality !== "";

  function reset() {
    setStep(1);
    setCategorySlug("");
    setCourse("");
    setCustomCourse("");
    setName("");
    setEmail("");
    setPhone("");
    setModality("");
    setStepError(null);
    setSuccess(null);
  }

  function handleNext() {
    if (step === 1 && !canGoStep2) {
      setStepError("Selecione uma categoria para continuar.");
      return;
    }
    if (step === 2 && !canGoStep3) {
      setStepError("Selecione um curso ou digite o nome do curso desejado.");
      return;
    }
    if (step === 3 && !canGoStep4) {
      setStepError(
        "Preencha nome, e-mail, telefone e modalidade para prosseguir."
      );
      return;
    }
    setStepError(null);
    setStep((s) => (s + 1) as Step);
  }

  function handleWhatsApp() {
    const msg = buildLeadMessage({
      category: categoryLabel,
      course: effectiveCourse,
      name,
      email,
      phone,
      modality,
    });
    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    setSuccess("whatsapp");
  }

  async function handleLead() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSuccess("lead");
  }

  const STEP_LABELS = ["Categoria", "Curso", "Seus Dados", "Envio"];

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 sm:p-10">
          <div className="flex justify-center mb-5">
            <div className="w-18 h-18 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle
                className="w-9 h-9 text-emerald-700"
                aria-hidden="true"
              />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold text-[var(--text)] mb-3">
            {success === "whatsapp"
              ? "Conversa Iniciada!"
              : "Solicitação Recebida!"}
          </h3>
          <p className="text-[var(--muted)] text-sm sm:text-base mb-8">
            {success === "whatsapp"
              ? "Seu WhatsApp foi aberto com a mensagem pré-preenchida. Um consultor retornará em breve."
              : `Olá, ${name}! Recebemos seu interesse no curso "${effectiveCourse}". Nossa equipe entrará em contato pelo número ${phone} em até 24h.`}
          </p>
          <button
            type="button"
            onClick={reset}
            className="bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold px-8 py-3 rounded-xl transition-colors"
          >
            Nova Simulação
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6">
      {/* Section header */}
      <div className="text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
          Simulação &amp; Matrícula
        </p>
        <h2
          id="inscricao-titulo"
          className="text-2xl sm:text-4xl font-extrabold text-[var(--text)] tracking-tight mb-3"
        >
          Escolha Seu Curso e Inicie Agora
        </h2>
        <p className="text-[var(--muted)] text-sm sm:text-base">
          Preencha em menos de 2 minutos e receba orientação personalizada.
        </p>
      </div>

      {/* Progress stepper */}
      <div className="flex items-center justify-center mb-8">
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const active = step === n;
          const done = step > n;
          return (
            <div key={label} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                    done
                      ? "bg-[#0B1437] border-[#0B1437] text-[var(--mint)]"
                      : active
                      ? "bg-white border-[var(--violet)] text-[var(--violet)]"
                      : "bg-white border-slate-200 text-slate-400"
                  }`}
                >
                  {done ? (
                    <CheckCircle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    n
                  )}
                </div>
                <span
                  className={`text-xs mt-1 font-medium ${
                    active
                      ? "text-[var(--violet)] font-bold"
                      : done
                      ? "text-[var(--text)]"
                      : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div
                  className={`h-0.5 w-10 sm:w-20 mx-1.5 mb-5 transition-colors ${
                    step > n ? "bg-[#0B1437]" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
        <div className="bg-gradient-to-r from-[#0B1437] to-[#4C1D95] px-6 py-4">
          <p className="text-white font-bold text-sm">
            Passo {step} de 4 —{" "}
            {step === 1 && "Selecione a Categoria de Ensino"}
            {step === 2 && "Selecione o Curso Desejado"}
            {step === 3 && "Informe seus Dados Pessoais"}
            {step === 4 && "Escolha como deseja prosseguir"}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* ── STEP 1: Categoria em cards selecionáveis ──────── */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[var(--text)] mb-3">
                Categoria de Ensino *
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleCategories.map((cat) => (
                  <CategoryCard
                    key={cat.slug}
                    category={cat}
                    variant="select"
                    selected={categorySlug === cat.slug}
                    onSelect={() => {
                      setCategorySlug(cat.slug);
                      setCourse("");
                      setCustomCourse("");
                      setStepError(null);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── STEP 2: Curso ─────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-4">
              <label
                htmlFor="form-curso-select"
                className="block text-sm font-semibold text-[var(--text)] mb-2"
              >
                Curso Desejado *
              </label>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--violet)] bg-violet-50 border border-violet-200/70 rounded-xl px-3.5 py-2.5">
                <BookOpen
                  className="w-3.5 h-3.5 flex-shrink-0"
                  aria-hidden="true"
                />
                <span className="font-bold">{categoryLabel}</span>
                <span className="text-[var(--muted)]">
                  — {availableCourses.length} opções disponíveis
                </span>
              </div>

              <select
                id="form-curso-select"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  if (e.target.value !== "__custom__") setCustomCourse("");
                  setStepError(null);
                }}
                className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm text-[var(--text)] outline-none transition-colors bg-white"
              >
                <option value="">— Selecione um curso —</option>
                {availableCourses.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="__custom__">
                  [ + Outro curso não listado (Digitar manualmente) ]
                </option>
              </select>

              {!isOtherCourse && <CourseBadge course={selectedCourseObj} />}

              {isOtherCourse && (
                <div className="animate-fade-in">
                  <label
                    htmlFor="form-curso-custom"
                    className="block text-sm font-semibold text-[var(--text)] mb-2"
                  >
                    Qual curso você deseja cursar? *
                  </label>
                  <input
                    id="form-curso-custom"
                    type="text"
                    value={customCourse}
                    onChange={(e) => {
                      setCustomCourse(e.target.value);
                      setStepError(null);
                    }}
                    placeholder="Digite o nome do curso..."
                    className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                    autoFocus
                  />
                </div>
              )}

              {availableCourses.length === 0 && !isOtherCourse && (
                <p className="text-sm text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
                  Nenhum curso listado nesta categoria no momento. Escolha a
                  opção manual acima para digitar o curso desejado.
                </p>
              )}
            </div>
          )}

          {/* ── STEP 3: Dados pessoais ────────────────────── */}
          {step === 3 && (
            <div className="space-y-4">
              {effectiveCourse && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-emerald-900">
                  <span>
                    <strong>Curso selecionado:</strong> {effectiveCourse} (
                    {categoryLabel})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(2);
                      setStepError(null);
                    }}
                    className="font-bold text-[var(--violet)] hover:underline"
                  >
                    Alterar curso
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="form-nome"
                  className="block text-sm font-semibold text-[var(--text)] mb-2"
                >
                  <User className="w-4 h-4 inline mr-1" aria-hidden="true" />
                  Nome Completo *
                </label>
                <input
                  id="form-nome"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setStepError(null);
                  }}
                  placeholder="Seu nome completo"
                  className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="form-email"
                  className="block text-sm font-semibold text-[var(--text)] mb-2"
                >
                  <Mail className="w-4 h-4 inline mr-1" aria-hidden="true" />
                  E-mail *
                </label>
                <input
                  id="form-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStepError(null);
                  }}
                  placeholder="seuemail@exemplo.com"
                  className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="form-telefone"
                  className="block text-sm font-semibold text-[var(--text)] mb-2"
                >
                  <Phone className="w-4 h-4 inline mr-1" aria-hidden="true" />
                  Telefone / WhatsApp *
                </label>
                <input
                  id="form-telefone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(phoneMask(e.target.value));
                    setStepError(null);
                  }}
                  placeholder="(11) 99999-9999"
                  className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm outline-none transition-colors"
                  maxLength={15}
                />
              </div>

              <div>
                <label
                  htmlFor="form-modalidade"
                  className="block text-sm font-semibold text-[var(--text)] mb-2"
                >
                  Modalidade de Interesse *
                </label>
                <select
                  id="form-modalidade"
                  value={modality}
                  onChange={(e) => {
                    setModality(e.target.value);
                    setStepError(null);
                  }}
                  className="w-full border-2 border-slate-200 focus:border-[var(--violet)] rounded-xl px-4 py-3 text-sm outline-none transition-colors bg-white"
                >
                  <option value="">— Selecione —</option>
                  {MODALITIES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* ── STEP 4: Envio ─────────────────────────────── */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="bg-[var(--surface)] border border-slate-200 rounded-2xl p-5 space-y-2">
                <h3 className="font-bold text-[var(--text)] text-sm mb-3">
                  Resumo da sua solicitação:
                </h3>
                {[
                  ["Categoria", categoryLabel],
                  ["Curso", effectiveCourse],
                  ["Nome", name],
                  ["E-mail", email],
                  ["Telefone", phone],
                  ["Modalidade", modality],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 text-sm">
                    <span className="text-[var(--muted)]">{k}:</span>
                    <span className="text-[var(--text)] font-medium text-right max-w-[65%] break-words">
                      {v}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleLead}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 bg-[var(--mint)] hover:bg-[var(--mint-hover)] disabled:opacity-70 text-[#0B1437] font-bold py-4 rounded-2xl shadow-sm transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-5 h-5" aria-hidden="true" />
                )}
                {loading
                  ? "Enviando..."
                  : "Solicitar Contato de um Consultor"}
              </button>

              <button
                type="button"
                onClick={handleWhatsApp}
                className="w-full flex items-center justify-center gap-2.5 bg-[#15803D] hover:bg-[#166534] text-white font-bold py-4 rounded-2xl shadow-sm transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                Enviar e Iniciar Conversa no WhatsApp
              </button>
            </div>
          )}

          {/* Inline validation error */}
          {stepError && (
            <p
              role="alert"
              className="mt-4 flex items-center gap-2 text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              <AlertCircle
                className="w-4 h-4 flex-shrink-0"
                aria-hidden="true"
              />
              {stepError}
            </p>
          )}

          {/* ── Navigation ────────────────────────────────── */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  setStep((s) => (s - 1) as Step);
                }}
                className="flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Voltar
              </button>
            ) : (
              <div />
            )}

            {step < 4 && (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 bg-[var(--mint)] hover:bg-[var(--mint-hover)] text-[#0B1437] font-bold px-6 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
              >
                Próximo
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EnrollmentFormWithParams() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get("categoria") ?? "";
  const courseParam = searchParams.get("curso") ?? "";

  const matchedCategory = catParam ? findCategory(catParam) : undefined;

  let initialStep: Step = 1;
  let initialCategorySlug = "";
  let initialCourse = "";
  let initialCustomCourse = "";

  if (matchedCategory) {
    initialCategorySlug = matchedCategory.slug;
    const catCourses = COURSES_CATALOG[matchedCategory.catalogKey] ?? [];
    if (courseParam.trim()) {
      const exact = catCourses.find(
        (c) =>
          c.name.toLocaleLowerCase("pt-BR") ===
          courseParam.trim().toLocaleLowerCase("pt-BR")
      );
      if (exact) {
        initialCourse = exact.name;
      } else {
        initialCourse = "__custom__";
        initialCustomCourse = courseParam.trim();
      }
      initialStep = 3;
    } else {
      initialStep = 2;
    }
  }

  return (
    <EnrollmentFormInner
      key={`${initialCategorySlug}|${courseParam}`}
      initialStep={initialStep}
      initialCategorySlug={initialCategorySlug}
      initialCourse={initialCourse}
      initialCustomCourse={initialCustomCourse}
    />
  );
}

export default function EnrollmentForm() {
  return (
    <section
      id="inscricao"
      aria-labelledby="inscricao-titulo"
      className="py-16 sm:py-20 bg-[var(--surface)]"
    >
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center py-12 text-sm text-[var(--muted)]">
            Carregando formulário de simulação...
          </div>
        }
      >
        <EnrollmentFormWithParams />
      </Suspense>
    </section>
  );
}
