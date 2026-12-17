-- ============================================================
-- Schema PostgreSQL (Neon) — Universidade Master Educação
-- Execute este script uma única vez no SQL Editor do Neon.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Cursos e apostilas à venda
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug TEXT NOT NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL DEFAULT '',
  long_description TEXT NOT NULL DEFAULT '',
  duration TEXT,
  workload TEXT,
  area TEXT,
  price_cents INTEGER CHECK (price_cents IS NULL OR price_cents >= 0),
  download_url TEXT,
  is_for_sale BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (category_slug, slug)
);

-- 2. Galeria de imagens por curso (recomendado 4 a 5 imagens)
CREATE TABLE IF NOT EXISTS course_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Pedidos (Pix / WhatsApp com liberação manual no /admin)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  access_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'canceled')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices para consultas rápidas
CREATE INDEX IF NOT EXISTS idx_courses_public_store
  ON courses (category_slug, status, is_for_sale);

CREATE INDEX IF NOT EXISTS idx_courses_name
  ON courses (name);

CREATE INDEX IF NOT EXISTS idx_course_images_course
  ON course_images (course_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_orders_token
  ON orders (access_token);

CREATE INDEX IF NOT EXISTS idx_orders_status_created
  ON orders (status, created_at DESC);

-- 4. Imagens enviadas pelo /admin (armazenadas no Neon PostgreSQL)
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Templates de certificados por segmento (personalizáveis no /admin)
CREATE TABLE IF NOT EXISTS certificate_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment_key TEXT NOT NULL UNIQUE,
  segment_label TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  body_template TEXT NOT NULL,
  signer_name TEXT NOT NULL DEFAULT 'Diretoria Acadêmica',
  signer_role TEXT NOT NULL DEFAULT 'Universidade Master Educação',
  accent_color TEXT NOT NULL DEFAULT '#0B1437',
  background_image_url TEXT,
  signature_image_url TEXT,
  include_back_page BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Certificados emitidos (1 por pedido pago) e validados na Home / QR Code
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  validation_code TEXT NOT NULL UNIQUE,
  order_id UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  category_slug TEXT NOT NULL,
  segment_key TEXT NOT NULL,
  template_id UUID REFERENCES certificate_templates(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_cpf TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  course_name TEXT NOT NULL,
  workload TEXT,
  course_syllabus TEXT NOT NULL DEFAULT '',
  extra_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'valido' CHECK (status IN ('valido', 'revogado')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certificates_code
  ON certificates (validation_code);

CREATE INDEX IF NOT EXISTS idx_certificates_issued_at
  ON certificates (issued_at DESC);

-- 7. Configurações institucionais e redes sociais editáveis no /admin
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  about_us_text TEXT NOT NULL DEFAULT '',
  lgpd_text TEXT NOT NULL DEFAULT '',
  social_instagram TEXT NOT NULL DEFAULT '',
  social_facebook TEXT NOT NULL DEFAULT '',
  social_linkedin TEXT NOT NULL DEFAULT '',
  social_tiktok TEXT NOT NULL DEFAULT '',
  social_kwai TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
