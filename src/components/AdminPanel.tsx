"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  ShieldCheck,
  ArrowLeft,
  BookOpen,
  AlertCircle,
  Upload,
  Link as LinkIcon,
  ShoppingBag,
  CheckCircle2,
  Copy,
  MessageCircle,
  LogOut,
  Database,
  Loader2,
  ArrowUp,
  ArrowDown,
  Award,
  RotateCcw,
  Globe,
} from "lucide-react";
import AdminCertificatesTab from "@/components/AdminCertificatesTab";
import AdminSettingsTab from "@/components/AdminSettingsTab";
import { CATEGORIES_CONFIG } from "@/config/categories.config";
import type { AdminCourseRecord, AdminOrderRecord } from "@/lib/courses-repo";
import { formatPriceBRL } from "@/lib/slugify";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface SessionStatus {
  authenticated: boolean;
  databaseConfigured: boolean;
  uploadConfigured: boolean;
  usingDefaultPassword: boolean;
}

function centsToInput(cents: number | null): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

function inputToCents(val: string): number | null {
  const clean = val.replace(/[^\d.,]/g, "").replace(",", ".");
  if (!clean) return null;
  const num = Number.parseFloat(clean);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

// ──────────────────────────────────────────
// Login Gate (Server-Side Cookie Auth)
// ──────────────────────────────────────────
function LoginGate({ onAuth }: { onAuth: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Senha incorreta.");
        setPassword("");
        return;
      }
      onAuth();
    } catch {
      setError("Erro ao validar acesso.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--surface)] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 sm:p-10 w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-[#0B1437] border-2 border-[var(--gold)] rounded-full flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-8 h-8 text-[var(--gold)]" />
          </div>
        </div>
        <h2 className="font-serif-display text-xl font-bold text-[#0B1437] text-center mb-1">
          Área Administrativa
        </h2>
        <p className="text-sm text-[var(--muted)] text-center mb-8">
          Universidade Master Educação
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-[#0B1437] mb-2"
            >
              Senha de Acesso
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              placeholder="Digite a senha..."
              className={`w-full border-2 rounded-xl px-4 py-3 text-sm outline-none transition-colors ${
                error
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200 focus:border-[#0B1437]"
              }`}
              autoFocus
            />
            {error && (
              <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold py-3 rounded-xl transition-colors"
          >
            {loading ? "Validando..." : "Acessar Painel"}
          </button>
          <Link
            href="/"
            className="block text-center text-sm text-[var(--muted)] hover:text-[#0B1437] transition-colors mt-2"
          >
            ← Voltar ao site
          </Link>
        </form>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────
// Course Form (add / edit with up to 5 images)
// ──────────────────────────────────────────
interface CourseFormImage {
  imageUrl: string;
  altText: string;
}

function CourseForm({
  initial,
  uploadConfigured,
  onSave,
  onCancel,
}: {
  initial?: AdminCourseRecord;
  uploadConfigured: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [categorySlug, setCategorySlug] = useState(
    initial?.categorySlug ?? "cursos-tecnicos"
  );
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [workload, setWorkload] = useState(initial?.workload ?? "");
  const [area, setArea] = useState(initial?.area ?? "");
  const [priceText, setPriceText] = useState(
    centsToInput(initial?.priceCents ?? null)
  );
  const [downloadUrl, setDownloadUrl] = useState(initial?.downloadUrl ?? "");
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription ?? ""
  );
  const [longDescription, setLongDescription] = useState(
    initial?.longDescription ?? ""
  );
  const [isForSale, setIsForSale] = useState(initial?.isForSale ?? true);
  const [status, setStatus] = useState<"ativo" | "inativo">(
    initial?.status ?? "ativo"
  );
  const [images, setImages] = useState<CourseFormImage[]>(
    initial?.images.map((i) => ({
      imageUrl: i.imageUrl,
      altText: i.altText,
    })) ?? []
  );
  const [manualUrl, setManualUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);

    const remainingSlots = 5 - images.length;
    if (remainingSlots <= 0) {
      setError("Limite máximo de 5 imagens por curso atingido.");
      return;
    }

    setUploading(true);
    try {
      const toUpload = files.slice(0, remainingSlots);
      const uploaded: CourseFormImage[] = [];
      for (const file of toUpload) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Falha ao enviar imagem.");
          break;
        }
        uploaded.push({
          imageUrl: data.url as string,
          altText: name.trim() || file.name,
        });
      }
      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded].slice(0, 5));
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handleAddManualUrl() {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (images.length >= 5) {
      setError("Limite máximo de 5 imagens por curso.");
      return;
    }
    setImages((prev) => [
      ...prev,
      { imageUrl: trimmed, altText: name.trim() || "Imagem do curso" },
    ]);
    setManualUrl("");
    setError(null);
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Informe o nome do curso.");
      return;
    }

    const priceCents = inputToCents(priceText);
    if (isForSale && priceCents === null) {
      setError("Informe um preço válido para publicar o curso à venda.");
      return;
    }

    setSaving(true);
    try {
      const url = initial
        ? `/api/admin/courses/${initial.id}`
        : "/api/admin/courses";
      const method = initial ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          categorySlug,
          duration: duration.trim() || null,
          workload: workload.trim() || null,
          area: area.trim() || null,
          priceCents,
          downloadUrl: downloadUrl.trim() || null,
          shortDescription: shortDescription.trim(),
          longDescription: longDescription.trim(),
          isForSale,
          status,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao salvar curso.");
        return;
      }
      onSave();
    } catch {
      setError("Erro de conexão ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border-2 border-[#0B1437]/20 rounded-2xl p-6 space-y-5 shadow-md"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-serif-display font-bold text-[#0B1437] text-lg">
          {initial ? `Editando: ${initial.name}` : "Novo Curso / Apostila"}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-[var(--muted)] hover:text-red-600 font-semibold"
        >
          Fechar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Nome do Curso *
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Técnico em Administração"
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Categoria *
          </label>
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
          >
            {CATEGORIES_CONFIG.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Preço (R$) {isForSale ? "*" : ""}
          </label>
          <input
            value={priceText}
            onChange={(e) => setPriceText(e.target.value)}
            placeholder="Ex: 49,90"
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Duração Estimada
          </label>
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Ex: 20 a 45 dias"
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Carga Horária
          </label>
          <input
            value={workload}
            onChange={(e) => setWorkload(e.target.value)}
            placeholder="Ex: 360h"
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Área (opcional)
          </label>
          <input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Ex: Gestão, Saúde, Direito..."
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Link de download pós-compra (Google Drive)
          </label>
          <input
            type="url"
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
          <p className="text-[11px] text-[var(--muted)] mt-1">
            Este link fica oculto ao público e só é liberado na página do pedido
            após você confirmar o pagamento.
          </p>
        </div>

        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Breve descrição (exibida nos cards da vitrine)
          </label>
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Resumo em 1 a 2 linhas sobre a apostila ou formação..."
            maxLength={220}
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-[#0B1437] mb-1">
            Descrição completa do produto (página do curso)
          </label>
          <textarea
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            rows={4}
            placeholder="Detalhe módulos da apostila, público-alvo, formato do arquivo e orientações..."
            className="w-full border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none"
          />
        </div>

        {/* Images uploader (up to 5) */}
        <div className="sm:col-span-3 bg-[var(--surface)] border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#0B1437]">
                Imagens do produto ({images.length}/5)
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                A 1ª imagem aparece como capa no catálogo. Envie arquivos ou
                informe URLs.
              </p>
            </div>
            <label
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition-colors ${
                images.length >= 5 || uploading
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-[#0B1437] hover:bg-[#132559] text-white"
              }`}
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[var(--gold)]" />
              )}
              {uploading ? "Enviando..." : "Enviar imagens"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                disabled={images.length >= 5 || uploading}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          {!uploadConfigured && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Para habilitar o envio direto de arquivos pelo navegador, configure o{" "}
              <strong>Neon PostgreSQL</strong> (<code>DATABASE_URL</code>).
              Enquanto isso, você pode adicionar URLs abaixo.
            </p>
          )}

          {/* Optional manual URL */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                placeholder="Ou cole a URL de uma imagem (https://...)"
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs bg-white outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleAddManualUrl}
              disabled={images.length >= 5}
              className="border border-slate-300 hover:border-[#0B1437] text-[#0B1437] text-xs font-bold px-3 py-2 rounded-lg bg-white"
            >
              Adicionar URL
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
              {images.map((img, idx) => (
                <div
                  key={`${img.imageUrl}-${idx}`}
                  className="bg-white border border-slate-200 rounded-xl p-1.5 space-y-1.5"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                    <Image
                      src={img.imageUrl}
                      alt={img.altText || `Imagem ${idx + 1}`}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold text-[var(--muted)]">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        title="Mover para esquerda"
                        className="p-1 text-slate-500 hover:text-[#0B1437] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        title="Mover para direita"
                        className="p-1 text-slate-500 hover:text-[#0B1437] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="Remover imagem"
                        className="p-1 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visibility toggles */}
        <div className="sm:col-span-3 flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-[#0B1437]">
            <input
              type="checkbox"
              checked={isForSale}
              onChange={(e) => setIsForSale(e.target.checked)}
              className="w-4 h-4 accent-[#0B1437]"
            />
            Exibir na vitrine pública (à venda)
          </label>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--muted)]">
              Status:
            </span>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "ativo" | "inativo")
              }
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving
            ? "Salvando..."
            : initial
            ? "Salvar Alterações"
            : "Cadastrar Curso"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-red-600"
        >
          <X className="w-4 h-4" />
          Cancelar
        </button>
      </div>
    </form>
  );
}

// ──────────────────────────────────────────
// Main Admin Panel
// ──────────────────────────────────────────
export default function AdminPanel() {
  const [session, setSession] = useState<SessionStatus | null>(null);
  const [activeTab, setActiveTab] = useState<
    "courses" | "orders" | "certificates" | "settings"
  >("courses");

  const [courses, setCourses] = useState<AdminCourseRecord[]>([]);
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterSale, setFilterSale] = useState<"all" | "sale" | "draft">("all");
  const [expandedCats, setExpandedCats] = useState<Set<string>>(
    new Set(CATEGORIES_CONFIG.map((c) => c.slug))
  );
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<AdminCourseRecord | null>(
    null
  );
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [seedInfo, setSeedInfo] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  const fetchSession = useCallback(async () => {
    const res = await fetch("/api/admin/session", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as SessionStatus;
      setSession(data);
    }
  }, []);

  const loadData = useCallback(async () => {
    const [cRes, oRes] = await Promise.all([
      fetch("/api/admin/courses", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
    ]);
    if (cRes.ok) {
      const cData = await cRes.json();
      setCourses(cData.courses ?? []);
    }
    if (oRes.ok) {
      const oData = await oRes.json();
      setOrders(oData.orders ?? []);
    }
    setLoadingData(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SessionStatus | null) => {
        if (!active || !data) return;
        setSession(data);
        if (data.authenticated && data.databaseConfigured) {
          Promise.all([
            fetch("/api/admin/courses", { cache: "no-store" }),
            fetch("/api/admin/orders", { cache: "no-store" }),
          ]).then(async ([cRes, oRes]) => {
            if (!active) return;
            if (cRes.ok) {
              const cData = await cRes.json();
              setCourses(cData.courses ?? []);
            }
            if (oRes.ok) {
              const oData = await oRes.json();
              setOrders(oData.orders ?? []);
            }
            setLoadingData(false);
          });
        } else {
          setLoadingData(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setSession((prev) => (prev ? { ...prev, authenticated: false } : null));
  }

  async function handleSeedBaseCatalog() {
    setSeeding(true);
    setSeedInfo(null);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setSeedInfo(
          `Importação concluída: ${data.inserted} cursos inseridos como rascunho e ${data.skipped} já existentes.`
        );
        await loadData();
      } else {
        setSeedInfo(data.error ?? "Erro na importação.");
      }
    } finally {
      setSeeding(false);
    }
  }

  async function handleDeleteCourse(id: string) {
    const res = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteConfirm(null);
      await loadData();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Não foi possível excluir.");
    }
  }

  async function handleOrderStatus(
    id: string,
    status: "pending" | "paid" | "canceled"
  ) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadData();
    }
  }

  async function handleResetOrderCertificate(certificateId: string) {
    const res = await fetch(`/api/admin/certificates/${certificateId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadData();
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--surface)] flex items-center justify-center text-sm text-[var(--muted)]">
        Carregando painel...
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <LoginGate
        onAuth={async () => {
          await fetchSession();
          await loadData();
        }}
      />
    );
  }

  const filtered = courses.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "" || c.categorySlug === filterCat;
    const matchSale =
      filterSale === "all" ||
      (filterSale === "sale" && c.isForSale) ||
      (filterSale === "draft" && !c.isForSale);
    return matchSearch && matchCat && matchSale;
  });

  const grouped = CATEGORIES_CONFIG.reduce<Record<string, AdminCourseRecord[]>>(
    (acc, cat) => {
      acc[cat.slug] = filtered.filter((c) => c.categorySlug === cat.slug);
      return acc;
    },
    {}
  );

  function toggleCat(slug: string) {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-screen bg-[var(--surface)]">
      {/* Header */}
      <div className="bg-[#0B1437] text-white border-b-2 border-[var(--gold)] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#132559] border border-[var(--gold)] rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-[var(--gold)]" />
            </div>
            <div>
              <h1 className="font-serif-display text-base font-bold leading-none">
                Área Administrativa
              </h1>
              <p className="text-xs text-slate-300 leading-none mt-1">
                Universidade Master Educação
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:text-[var(--gold-light)]"
            >
              <ArrowLeft className="w-4 h-4" />
              Ver site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-white/20 px-3 py-1.5 rounded-lg"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Environment warnings */}
        {!session.databaseConfigured && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 text-sm text-amber-950">
            <p className="font-bold flex items-center gap-2 mb-1">
              <Database className="w-4 h-4 text-[var(--gold-ink)]" />
              Banco de dados Neon (DATABASE_URL) ainda não configurado
            </p>
            <p className="text-xs leading-relaxed">
              Execute <code>sql/schema.sql</code> no SQL Editor do Neon e
              adicione <code>DATABASE_URL</code> no arquivo{" "}
              <code>.env.local</code> e nas variáveis de ambiente da Vercel.
            </p>
          </div>
        )}

        {session.usingDefaultPassword && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-900">
            <strong>Dica de segurança:</strong> defina{" "}
            <code>ADMIN_PASSWORD</code> e <code>ADMIN_SESSION_SECRET</code> nas
            variáveis de ambiente da Vercel para substituir a senha padrão.
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Total no Banco",
              value: courses.length,
              color: "text-[#0B1437]",
            },
            {
              label: "À Venda na Vitrine",
              value: courses.filter((c) => c.isForSale && c.status === "ativo")
                .length,
              color: "text-emerald-700",
            },
            {
              label: "Rascunhos / Sem Apostila",
              value: courses.filter((c) => !c.isForSale).length,
              color: "text-[var(--gold-ink)]",
            },
            {
              label: "Pedidos Pendentes",
              value: pendingOrdersCount,
              color: "text-red-700",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-4"
            >
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-[var(--muted)] font-medium">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("courses")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === "courses"
                  ? "bg-[#0B1437] text-[var(--gold)]"
                  : "bg-white border border-slate-200 text-[#0B1437]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Cursos e Apostilas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === "orders"
                  ? "bg-[#0B1437] text-[var(--gold)]"
                  : "bg-white border border-slate-200 text-[#0B1437]"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Pedidos (Pix / Liberação)
              {pendingOrdersCount > 0 && (
                <span className="bg-[var(--gold)] text-[#0B1437] text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("certificates")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === "certificates"
                  ? "bg-[#0B1437] text-[var(--gold)]"
                  : "bg-white border border-slate-200 text-[#0B1437]"
              }`}
            >
              <Award className="w-4 h-4" />
              Certificados & Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === "settings"
                  ? "bg-[#0B1437] text-[var(--gold)]"
                  : "bg-white border border-slate-200 text-[#0B1437]"
              }`}
            >
              <Globe className="w-4 h-4" />
              Rodapé, LGPD &amp; Redes
            </button>
          </div>

          {activeTab === "courses" && session.databaseConfigured && (
            <button
              type="button"
              onClick={handleSeedBaseCatalog}
              disabled={seeding}
              className="inline-flex items-center gap-2 border border-slate-300 hover:border-[#0B1437] bg-white text-[#0B1437] text-xs font-bold px-4 py-2 rounded-xl transition-colors"
            >
              {seeding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
              )}
              {seeding
                ? "Importando..."
                : "Importar 567 nomes base (como rascunhos)"}
            </button>
          )}
        </div>

        {seedInfo && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-medium">
            {seedInfo}
          </div>
        )}

        {/* ── TAB 1: COURSES ────────────────────────────── */}
        {activeTab === "courses" && (
          <>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar cursos..."
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 focus:border-[#0B1437] rounded-xl text-sm outline-none bg-white"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
              >
                <option value="">Todas as categorias</option>
                {CATEGORIES_CONFIG.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
              <select
                value={filterSale}
                onChange={(e) =>
                  setFilterSale(e.target.value as "all" | "sale" | "draft")
                }
                className="border border-slate-200 focus:border-[#0B1437] rounded-xl px-3.5 py-2.5 text-sm outline-none bg-white"
              >
                <option value="all">Todos</option>
                <option value="sale">À venda na vitrine</option>
                <option value="draft">Rascunhos (ocultos)</option>
              </select>
              <button
                type="button"
                disabled={!session.databaseConfigured}
                onClick={() => {
                  setShowForm(true);
                  setEditingCourse(null);
                }}
                className="inline-flex items-center justify-center gap-2 bg-[var(--gold)] hover:bg-[var(--gold-hover)] disabled:opacity-50 text-[#0B1437] font-bold px-5 py-2.5 rounded-xl text-sm whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Novo Curso
              </button>
            </div>

            {showForm && !editingCourse && (
              <CourseForm
                uploadConfigured={session.uploadConfigured}
                onSave={async () => {
                  setShowForm(false);
                  await loadData();
                }}
                onCancel={() => setShowForm(false)}
              />
            )}

            {editingCourse && (
              <CourseForm
                key={editingCourse.id}
                initial={editingCourse}
                uploadConfigured={session.uploadConfigured}
                onSave={async () => {
                  setEditingCourse(null);
                  await loadData();
                }}
                onCancel={() => setEditingCourse(null)}
              />
            )}

            {loadingData ? (
              <p className="text-sm text-[var(--muted)] py-8 text-center">
                Carregando cursos do Neon...
              </p>
            ) : (
              <div className="space-y-4">
                {CATEGORIES_CONFIG.map((cat) => {
                  const catCourses = grouped[cat.slug] ?? [];
                  if (catCourses.length === 0) return null;
                  const isExpanded = expandedCats.has(cat.slug);

                  return (
                    <div
                      key={cat.slug}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCat(cat.slug)}
                        className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <BookOpen className="w-4 h-4 text-[var(--gold-ink)]" />
                          <span className="font-bold text-[#0B1437] text-sm">
                            {cat.label}
                          </span>
                          <span className="bg-amber-50 border border-amber-200 text-[#0B1437] text-xs font-bold px-2.5 py-0.5 rounded-full">
                            {catCourses.length}{" "}
                            {catCourses.length === 1 ? "curso" : "cursos"}
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-100 divide-y divide-slate-100">
                          {catCourses.map((course) => (
                            <div
                              key={course.id}
                              className="flex flex-wrap sm:flex-nowrap items-center gap-4 px-6 py-3.5 hover:bg-slate-50/70"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-bold text-[#0B1437] truncate">
                                    {course.name}
                                  </p>
                                  {course.isForSale ? (
                                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                                      À venda ·{" "}
                                      {formatPriceBRL(course.priceCents) ||
                                        "Sem preço"}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                                      Rascunho (oculto)
                                    </span>
                                  )}
                                  {course.downloadUrl && (
                                    <span className="text-[10px] font-semibold bg-amber-50 text-[var(--gold-ink)] border border-amber-200 px-2 py-0.5 rounded-full">
                                      Drive OK
                                    </span>
                                  )}
                                  <span className="text-[10px] text-[var(--muted)]">
                                    {course.images.length} foto(s)
                                  </span>
                                </div>
                                {course.shortDescription && (
                                  <p className="text-xs text-[var(--muted)] truncate mt-0.5">
                                    {course.shortDescription}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCourse(course);
                                    setShowForm(false);
                                    window.scrollTo({
                                      top: 0,
                                      behavior: "smooth",
                                    });
                                  }}
                                  className="p-2 text-slate-500 hover:text-[#0B1437] hover:bg-slate-100 rounded-lg"
                                  title="Editar"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>

                                {deleteConfirm === course.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteCourse(course.id)
                                      }
                                      className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-lg"
                                    >
                                      Confirmar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirm(null)}
                                      className="text-xs text-slate-500 px-1.5"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirm(course.id)}
                                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                    title="Excluir"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── TAB 2: ORDERS ─────────────────────────────── */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-[var(--muted)]">
                Nenhum pedido registrado ainda.
              </div>
            ) : (
              orders.map((ord) => {
                const orderPath = `/pedido/${ord.accessToken}`;
                const fullOrderUrl =
                  typeof window !== "undefined"
                    ? `${window.location.origin}${orderPath}`
                    : orderPath;
                const sendBuyerWa = buildWhatsAppUrl(
                  `Olá ${ord.buyerName}! Confirmamos o pagamento do seu pedido *${ord.orderCode}* (${ord.courseName}). Acesse o link para baixar sua apostila: ${fullOrderUrl}`
                );

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-[#0B1437] text-[var(--gold)] px-2.5 py-0.5 rounded-full">
                          {ord.orderCode}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            ord.status === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : ord.status === "canceled"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-[#854D0E]"
                          }`}
                        >
                          {ord.status === "paid"
                            ? "Pago / Liberado"
                            : ord.status === "canceled"
                            ? "Cancelado"
                            : "Pendente"}
                        </span>
                        <span className="text-sm font-bold text-[#0B1437]">
                          {ord.courseName}
                        </span>
                        <span className="text-sm font-extrabold text-emerald-700">
                          {formatPriceBRL(ord.amountCents)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--muted)]">
                        <strong>Cliente:</strong> {ord.buyerName} ·{" "}
                        {ord.buyerEmail} · {ord.buyerPhone}
                      </p>
                      {ord.certificate && (
                        <p className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5" />
                          Certificado emitido:{" "}
                          <span className="font-mono">
                            {ord.certificate.validationCode}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {ord.status !== "paid" && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatus(ord.id, "paid")}
                          className="inline-flex items-center gap-1.5 bg-[var(--gold)] hover:bg-[var(--gold-hover)] text-[#0B1437] text-xs font-bold px-4 py-2 rounded-xl"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Liberar Download (Pago)
                        </button>
                      )}

                      {ord.status === "paid" && (
                        <a
                          href={sendBuyerWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold px-4 py-2 rounded-xl"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Enviar link ao aluno
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(fullOrderUrl);
                          setCopiedOrderId(ord.id);
                          window.setTimeout(() => setCopiedOrderId(null), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-[#0B1437] text-xs font-semibold text-[#0B1437] px-3 py-2 rounded-xl"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedOrderId === ord.id ? "Copiado!" : "Copiar link"}
                      </button>

                      {ord.certificate && (
                        <button
                          type="button"
                          onClick={() =>
                            handleResetOrderCertificate(ord.certificate!.id)
                          }
                          title="Apagar certificado atual e liberar nova emissão pelo aluno"
                          className="inline-flex items-center gap-1 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-2 rounded-xl"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Liberar reemissão
                        </button>
                      )}

                      {ord.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleOrderStatus(ord.id, "canceled")}
                          className="text-xs text-red-600 hover:underline px-2 py-1"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ── TAB 3: CERTIFICATES & TEMPLATES ───────────── */}
        {activeTab === "certificates" && session.databaseConfigured && (
          <AdminCertificatesTab onCertificateChange={loadData} />
        )}

        {/* ── TAB 4: FOOTER, LGPD & SOCIAL LINKS ────────── */}
        {activeTab === "settings" && session.databaseConfigured && (
          <AdminSettingsTab />
        )}
      </div>
    </div>
  );
}
