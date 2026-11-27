-- Combined apply for live project hywxglnkigojjkcscrsy
-- Auth foundations + realtor persistence

CREATE TABLE IF NOT EXISTS public.ih_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (
    role IN (
      'super_admin',
      'admin',
      'suporte',
      'financeiro',
      'corretor',
      'assistente',
      'cliente'
    )
  ),
  status TEXT NOT NULL CHECK (status IN ('ativo', 'inativo', 'pending_verification')),
  realtor_id BIGINT NULL,
  email_verified_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  totp_secret_enc TEXT NULL,
  totp_enabled BOOLEAN DEFAULT false,
  totp_recovery_hashes TEXT[] NULL
);

CREATE INDEX IF NOT EXISTS ih_users_email_lower_idx ON public.ih_users (lower(email));
CREATE INDEX IF NOT EXISTS ih_users_realtor_id_idx ON public.ih_users (realtor_id);

CREATE TABLE IF NOT EXISTS public.ih_realtor_verifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  realtor_id BIGINT NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  creci TEXT NOT NULL,
  creci_uf TEXT NOT NULL,
  id_document_type TEXT NOT NULL CHECK (id_document_type IN ('rg', 'cnh')),
  document_front_url TEXT NOT NULL DEFAULT '',
  document_back_url TEXT NULL,
  document_front_file_name TEXT NOT NULL DEFAULT '',
  document_back_file_name TEXT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'pending_approval', 'approved', 'rejected')),
  admin_note TEXT NULL,
  submitted_at TIMESTAMPTZ NULL,
  reviewed_at TIMESTAMPTZ NULL,
  reviewed_by TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ih_realtor_verifications_email_uidx
  ON public.ih_realtor_verifications (lower(email));
CREATE INDEX IF NOT EXISTS ih_realtor_verifications_status_idx
  ON public.ih_realtor_verifications (status);
CREATE INDEX IF NOT EXISTS ih_realtor_verifications_user_id_idx
  ON public.ih_realtor_verifications (user_id);

CREATE TABLE IF NOT EXISTS public.ih_realtor_terms_acceptances (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  realtor_id BIGINT NULL,
  email TEXT NOT NULL,
  signed_name TEXT NOT NULL,
  terms_version TEXT NOT NULL,
  accepted_accuracy BOOLEAN NOT NULL DEFAULT false,
  accepted_creci BOOLEAN NOT NULL DEFAULT false,
  accepted_lgpd BOOLEAN NOT NULL DEFAULT false,
  accepted_platform BOOLEAN NOT NULL DEFAULT false,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS ih_realtor_terms_email_uidx
  ON public.ih_realtor_terms_acceptances (lower(email));
CREATE INDEX IF NOT EXISTS ih_realtor_terms_version_idx
  ON public.ih_realtor_terms_acceptances (terms_version);

CREATE TABLE IF NOT EXISTS public.ih_realtor_tour_progress (
  email TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tour_version TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed', 'skipped')),
  current_step INT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ih_admin_popups (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  cta_label TEXT NOT NULL DEFAULT '',
  cta_url TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL CHECK (audience IN ('all_clients', 'by_realtor')),
  realtor_slug TEXT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  starts_at DATE NULL,
  ends_at DATE NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ih_admin_popups_active_idx
  ON public.ih_admin_popups (active, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.ih_realtor_plan_assignments (
  realtor_id BIGINT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  realtor_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ativa',
  payment_status TEXT NOT NULL DEFAULT 'aprovado',
  billing_cycle TEXT NOT NULL DEFAULT 'mensal',
  admin_assigned BOOLEAN NOT NULL DEFAULT true,
  started_at DATE NULL,
  renews_at DATE NULL,
  assigned_by TEXT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'realtor-documents',
  'realtor-documents',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

ALTER TABLE public.ih_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ih_realtor_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ih_realtor_terms_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ih_realtor_tour_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ih_admin_popups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ih_realtor_plan_assignments ENABLE ROW LEVEL SECURITY;
