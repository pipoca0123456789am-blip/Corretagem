/**
 * Persistência server-side (Postgres via Supabase service_role ou pg pool).
 * Fonte da verdade para CRECI, termos, tour, popups e planos admin.
 * Sem fallback localStorage.
 */

import type { Pool } from 'pg'
import { getPgPool } from '@/lib/server/store'
import {
  createServiceSupabaseClient,
  resolveSupabaseServiceConfig,
} from '@/lib/server/store/supabase-user-store'
import type {
  IdDocumentType,
  RealtorAccessGate,
  RealtorVerification,
  RealtorVerificationInput,
  RealtorVerificationStatus,
} from '@/lib/realtor-verification-data'
import {
  BRAZIL_UFS,
  isCreciFormatValid,
  normalizeCreci,
  type BrazilUf,
} from '@/lib/realtor-verification-data'
import {
  TERMS_VERSION,
  type RealtorTermsAcceptance,
  type RealtorTermsInput,
} from '@/lib/realtor-terms-data'
import type { AdminPopup, AdminPopupInput, PopupAudience } from '@/lib/admin-popups-data'
import type { RealtorTourProgress, TourProgressStatus } from '@/lib/realtor-tour-data'
import { TOUR_VERSION } from '@/lib/realtor-tour-data'

function nowIso() {
  return new Date().toISOString()
}

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function toIso(v: Date | string | null | undefined): string | null {
  if (v == null) return null
  if (v instanceof Date) return v.toISOString()
  return String(v)
}

export class PersistenceError extends Error {
  status: number
  constructor(message: string, status = 503) {
    super(message)
    this.status = status
  }
}

function requireBackend() {
  const supabase = createServiceSupabaseClient()
  const pool = getPgPool()
  if (!supabase && !pool) {
    throw new PersistenceError(
      'Banco não configurado. Defina SUPABASE_SERVICE_ROLE_KEY+URL ou IMOVELHUB_DATABASE_URL/DATABASE_URL.',
      503
    )
  }
  return { supabase, pool }
}

/* ─── row mappers ─── */

interface VerificationRow {
  id: string
  user_id: string
  realtor_id: number | null
  email: string
  full_name: string
  phone: string
  creci: string
  creci_uf: string
  id_document_type: string
  document_front_url: string
  document_back_url: string | null
  document_front_file_name: string
  document_back_file_name: string | null
  status: string
  admin_note: string | null
  submitted_at: string | Date | null
  reviewed_at: string | Date | null
  reviewed_by: string | null
  created_at: string | Date
  updated_at: string | Date
}

function rowToVerification(row: VerificationRow): RealtorVerification {
  return {
    id: row.id,
    userId: row.user_id,
    realtorId: row.realtor_id == null ? null : Number(row.realtor_id),
    email: row.email,
    fullName: row.full_name,
    phone: row.phone,
    creci: row.creci,
    creciUf: row.creci_uf,
    idDocumentType: row.id_document_type as IdDocumentType,
    documentFrontDataUrl: row.document_front_url || '',
    documentBackDataUrl: row.document_back_url,
    documentFrontFileName: row.document_front_file_name || '',
    documentBackFileName: row.document_back_file_name,
    status: row.status as RealtorVerificationStatus,
    adminNote: row.admin_note,
    submittedAt: toIso(row.submitted_at),
    reviewedAt: toIso(row.reviewed_at),
    reviewedBy: row.reviewed_by,
    createdAt: toIso(row.created_at) || nowIso(),
    updatedAt: toIso(row.updated_at) || nowIso(),
  }
}

function verificationToRow(v: RealtorVerification) {
  return {
    id: v.id,
    user_id: v.userId,
    realtor_id: v.realtorId,
    email: v.email,
    full_name: v.fullName,
    phone: v.phone,
    creci: v.creci,
    creci_uf: v.creciUf,
    id_document_type: v.idDocumentType,
    document_front_url: v.documentFrontDataUrl,
    document_back_url: v.documentBackDataUrl,
    document_front_file_name: v.documentFrontFileName,
    document_back_file_name: v.documentBackFileName,
    status: v.status,
    admin_note: v.adminNote,
    submitted_at: v.submittedAt,
    reviewed_at: v.reviewedAt,
    reviewed_by: v.reviewedBy,
    created_at: v.createdAt,
    updated_at: v.updatedAt,
  }
}

interface TermsRow {
  id: string
  user_id: string
  realtor_id: number | null
  email: string
  signed_name: string
  terms_version: string
  accepted_accuracy: boolean
  accepted_creci: boolean
  accepted_lgpd: boolean
  accepted_platform: boolean
  accepted_at: string | Date
  user_agent: string | null
}

function rowToTerms(row: TermsRow): RealtorTermsAcceptance {
  return {
    id: row.id,
    userId: row.user_id,
    realtorId: row.realtor_id == null ? null : Number(row.realtor_id),
    email: row.email,
    signedName: row.signed_name,
    termsVersion: row.terms_version,
    acceptedAccuracy: Boolean(row.accepted_accuracy),
    acceptedCreci: Boolean(row.accepted_creci),
    acceptedLgpd: Boolean(row.accepted_lgpd),
    acceptedPlatform: Boolean(row.accepted_platform),
    acceptedAt: toIso(row.accepted_at) || nowIso(),
    userAgent: row.user_agent,
  }
}

interface PopupRow {
  id: string
  title: string
  message: string
  cta_label: string
  cta_url: string
  audience: string
  realtor_slug: string | null
  active: boolean
  starts_at: string | null
  ends_at: string | null
  created_at: string | Date
  updated_at: string | Date
}

function rowToPopup(row: PopupRow): AdminPopup {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    ctaLabel: row.cta_label || '',
    ctaUrl: row.cta_url || '',
    audience: row.audience as PopupAudience,
    realtorSlug: row.realtor_slug,
    active: Boolean(row.active),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    createdAt: toIso(row.created_at) || nowIso(),
    updatedAt: toIso(row.updated_at) || nowIso(),
  }
}

export interface PlanAssignment {
  realtorId: number
  planId: string
  realtorName: string
  status: string
  paymentStatus: string
  billingCycle: string
  adminAssigned: boolean
  startedAt: string | null
  renewsAt: string | null
  assignedBy: string | null
  updatedAt: string
  createdAt: string
}

interface PlanRow {
  realtor_id: number
  plan_id: string
  realtor_name: string
  status: string
  payment_status: string
  billing_cycle: string
  admin_assigned: boolean
  started_at: string | null
  renews_at: string | null
  assigned_by: string | null
  updated_at: string | Date
  created_at: string | Date
}

function rowToPlan(row: PlanRow): PlanAssignment {
  return {
    realtorId: Number(row.realtor_id),
    planId: row.plan_id,
    realtorName: row.realtor_name || '',
    status: row.status,
    paymentStatus: row.payment_status,
    billingCycle: row.billing_cycle,
    adminAssigned: Boolean(row.admin_assigned),
    startedAt: row.started_at,
    renewsAt: row.renews_at,
    assignedBy: row.assigned_by,
    updatedAt: toIso(row.updated_at) || nowIso(),
    createdAt: toIso(row.created_at) || nowIso(),
  }
}

/* ─── Verifications ─── */

export async function dbListVerifications(): Promise<RealtorVerification[]> {
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_verifications')
      .select('*')
      .order('submitted_at', { ascending: false, nullsFirst: false })
    if (error) throw new PersistenceError(`verifications.list: ${error.message}`)
    return ((data as VerificationRow[]) || []).map(rowToVerification).sort((a, b) => {
      const aPend = a.status === 'pending_approval' ? 0 : 1
      const bPend = b.status === 'pending_approval' ? 0 : 1
      if (aPend !== bPend) return aPend - bPend
      return (b.submittedAt || b.updatedAt).localeCompare(a.submittedAt || a.updatedAt)
    })
  }
  const { rows } = await (pool as Pool).query<VerificationRow>(
    `SELECT * FROM public.ih_realtor_verifications ORDER BY updated_at DESC`
  )
  return rows.map(rowToVerification)
}

export async function dbGetVerification(id: string): Promise<RealtorVerification | null> {
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_verifications')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) throw new PersistenceError(`verifications.get: ${error.message}`)
    return data ? rowToVerification(data as VerificationRow) : null
  }
  const { rows } = await (pool as Pool).query<VerificationRow>(
    `SELECT * FROM public.ih_realtor_verifications WHERE id = $1`,
    [id]
  )
  return rows[0] ? rowToVerification(rows[0]) : null
}

export async function dbGetVerificationByEmail(
  email: string
): Promise<RealtorVerification | null> {
  const key = email.trim().toLowerCase()
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_verifications')
      .select('*')
      .ilike('email', key)
      .maybeSingle()
    if (error) throw new PersistenceError(`verifications.byEmail: ${error.message}`)
    return data ? rowToVerification(data as VerificationRow) : null
  }
  const { rows } = await (pool as Pool).query<VerificationRow>(
    `SELECT * FROM public.ih_realtor_verifications WHERE lower(email) = lower($1) LIMIT 1`,
    [key]
  )
  return rows[0] ? rowToVerification(rows[0]) : null
}

async function upsertVerification(v: RealtorVerification): Promise<RealtorVerification> {
  const { supabase, pool } = requireBackend()
  const row = verificationToRow(v)
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_verifications')
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .single()
    if (error) throw new PersistenceError(`verifications.upsert: ${error.message}`)
    return rowToVerification(data as VerificationRow)
  }
  await (pool as Pool).query(
    `INSERT INTO public.ih_realtor_verifications (
       id, user_id, realtor_id, email, full_name, phone, creci, creci_uf,
       id_document_type, document_front_url, document_back_url,
       document_front_file_name, document_back_file_name, status, admin_note,
       submitted_at, reviewed_at, reviewed_by, created_at, updated_at
     ) VALUES (
       $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20
     )
     ON CONFLICT (id) DO UPDATE SET
       user_id = EXCLUDED.user_id,
       realtor_id = EXCLUDED.realtor_id,
       email = EXCLUDED.email,
       full_name = EXCLUDED.full_name,
       phone = EXCLUDED.phone,
       creci = EXCLUDED.creci,
       creci_uf = EXCLUDED.creci_uf,
       id_document_type = EXCLUDED.id_document_type,
       document_front_url = EXCLUDED.document_front_url,
       document_back_url = EXCLUDED.document_back_url,
       document_front_file_name = EXCLUDED.document_front_file_name,
       document_back_file_name = EXCLUDED.document_back_file_name,
       status = EXCLUDED.status,
       admin_note = EXCLUDED.admin_note,
       submitted_at = EXCLUDED.submitted_at,
       reviewed_at = EXCLUDED.reviewed_at,
       reviewed_by = EXCLUDED.reviewed_by,
       updated_at = EXCLUDED.updated_at`,
    [
      row.id,
      row.user_id,
      row.realtor_id,
      row.email,
      row.full_name,
      row.phone,
      row.creci,
      row.creci_uf,
      row.id_document_type,
      row.document_front_url,
      row.document_back_url,
      row.document_front_file_name,
      row.document_back_file_name,
      row.status,
      row.admin_note,
      row.submitted_at,
      row.reviewed_at,
      row.reviewed_by,
      row.created_at,
      row.updated_at,
    ]
  )
  return v
}

export async function dbSubmitVerification(
  input: RealtorVerificationInput & { id?: string }
): Promise<{ ok: true; verification: RealtorVerification } | { ok: false; error: string }> {
  if (!input.fullName.trim()) return { ok: false, error: 'Informe o nome completo.' }
  if (!isCreciFormatValid(input.creci)) {
    return {
      ok: false,
      error: 'CRECI inválido. Use 4–8 dígitos, com F ou J opcional (ex.: 123456-F).',
    }
  }
  if (!input.creciUf || !BRAZIL_UFS.includes(input.creciUf.toUpperCase() as BrazilUf)) {
    return { ok: false, error: 'Selecione a UF do CRECI.' }
  }
  if (!input.documentFrontDataUrl) {
    return { ok: false, error: 'Envie a foto da frente do documento com foto (RG ou CNH).' }
  }

  const email = input.email.trim().toLowerCase()
  const existing =
    (input.id ? await dbGetVerification(input.id) : null) ||
    (await dbGetVerificationByEmail(email))
  const ts = nowIso()

  const next: RealtorVerification = {
    id: existing?.id || uid('rv'),
    userId: input.userId,
    realtorId: input.realtorId ?? null,
    email,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    creci: normalizeCreci(input.creci),
    creciUf: input.creciUf.trim().toUpperCase(),
    idDocumentType: input.idDocumentType,
    documentFrontDataUrl: input.documentFrontDataUrl,
    documentBackDataUrl: input.documentBackDataUrl || null,
    documentFrontFileName: input.documentFrontFileName,
    documentBackFileName: input.documentBackFileName || null,
    status: 'pending_approval',
    adminNote: null,
    submittedAt: ts,
    reviewedAt: null,
    reviewedBy: null,
    createdAt: existing?.createdAt || ts,
    updatedAt: ts,
  }

  const saved = await upsertVerification(next)
  return { ok: true, verification: saved }
}

export async function dbApproveVerification(
  id: string,
  opts?: { note?: string; reviewedBy?: string }
): Promise<RealtorVerification | null> {
  const existing = await dbGetVerification(id)
  if (!existing) return null
  const ts = nowIso()
  return upsertVerification({
    ...existing,
    status: 'approved',
    adminNote: opts?.note?.trim() || existing.adminNote,
    reviewedAt: ts,
    reviewedBy: opts?.reviewedBy || 'admin',
    updatedAt: ts,
  })
}

export async function dbRejectVerification(
  id: string,
  opts?: { note?: string; reviewedBy?: string }
): Promise<RealtorVerification | null> {
  const existing = await dbGetVerification(id)
  if (!existing) return null
  const ts = nowIso()
  return upsertVerification({
    ...existing,
    status: 'rejected',
    adminNote: opts?.note?.trim() || 'Documentação incompleta ou CRECI inválido',
    reviewedAt: ts,
    reviewedBy: opts?.reviewedBy || 'admin',
    updatedAt: ts,
  })
}

export async function dbCountPendingVerifications(): Promise<number> {
  const list = await dbListVerifications()
  return list.filter((v) => v.status === 'pending_approval').length
}

export async function dbGetAccessGate(
  email: string,
  role?: string
): Promise<RealtorAccessGate> {
  if (role === 'assistente') return 'approved'
  const v = await dbGetVerificationByEmail(email)
  if (!v) return 'needs_onboarding'
  if (v.status === 'approved') return 'approved'
  if (v.status === 'pending_approval') return 'pending_approval'
  if (v.status === 'rejected') return 'rejected'
  return 'needs_onboarding'
}

/* ─── Terms ─── */

export async function dbGetTermsByEmail(email: string): Promise<RealtorTermsAcceptance | null> {
  const key = email.trim().toLowerCase()
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_terms_acceptances')
      .select('*')
      .ilike('email', key)
      .maybeSingle()
    if (error) throw new PersistenceError(`terms.byEmail: ${error.message}`)
    return data ? rowToTerms(data as TermsRow) : null
  }
  const { rows } = await (pool as Pool).query<TermsRow>(
    `SELECT * FROM public.ih_realtor_terms_acceptances WHERE lower(email) = lower($1) LIMIT 1`,
    [key]
  )
  return rows[0] ? rowToTerms(rows[0]) : null
}

export async function dbHasAcceptedCurrentTerms(email: string, role?: string): Promise<boolean> {
  if (role === 'assistente') return true
  const acceptance = await dbGetTermsByEmail(email)
  return !!acceptance && acceptance.termsVersion === TERMS_VERSION
}

export async function dbAcceptTerms(
  input: RealtorTermsInput & { userAgent?: string | null }
): Promise<{ ok: true; acceptance: RealtorTermsAcceptance } | { ok: false; error: string }> {
  const name = input.signedName.trim()
  if (name.length < 5 || !name.includes(' ')) {
    return { ok: false, error: 'Digite seu nome completo (nome e sobrenome).' }
  }
  if (!input.acceptedAccuracy || !input.acceptedCreci || !input.acceptedLgpd || !input.acceptedPlatform) {
    return { ok: false, error: 'Marque todas as declarações para continuar.' }
  }
  if (!input.email.trim()) {
    return { ok: false, error: 'Sessão inválida. Faça login novamente.' }
  }

  const email = input.email.trim().toLowerCase()
  const existing = await dbGetTermsByEmail(email)
  const ts = nowIso()
  const next: RealtorTermsAcceptance = {
    id: existing?.id || uid('rt'),
    userId: input.userId,
    realtorId: input.realtorId ?? null,
    email,
    signedName: name,
    termsVersion: TERMS_VERSION,
    acceptedAccuracy: true,
    acceptedCreci: true,
    acceptedLgpd: true,
    acceptedPlatform: true,
    acceptedAt: ts,
    userAgent: input.userAgent?.slice(0, 180) || null,
  }

  const { supabase, pool } = requireBackend()
  const row = {
    id: next.id,
    user_id: next.userId,
    realtor_id: next.realtorId,
    email: next.email,
    signed_name: next.signedName,
    terms_version: next.termsVersion,
    accepted_accuracy: next.acceptedAccuracy,
    accepted_creci: next.acceptedCreci,
    accepted_lgpd: next.acceptedLgpd,
    accepted_platform: next.acceptedPlatform,
    accepted_at: next.acceptedAt,
    user_agent: next.userAgent,
  }

  if (supabase) {
    const { error } = await supabase.from('ih_realtor_terms_acceptances').upsert(row, {
      onConflict: 'id',
    })
    if (error) throw new PersistenceError(`terms.accept: ${error.message}`)
  } else {
    await (pool as Pool).query(
      `INSERT INTO public.ih_realtor_terms_acceptances (
         id, user_id, realtor_id, email, signed_name, terms_version,
         accepted_accuracy, accepted_creci, accepted_lgpd, accepted_platform,
         accepted_at, user_agent
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (id) DO UPDATE SET
         signed_name = EXCLUDED.signed_name,
         terms_version = EXCLUDED.terms_version,
         accepted_accuracy = EXCLUDED.accepted_accuracy,
         accepted_creci = EXCLUDED.accepted_creci,
         accepted_lgpd = EXCLUDED.accepted_lgpd,
         accepted_platform = EXCLUDED.accepted_platform,
         accepted_at = EXCLUDED.accepted_at,
         user_agent = EXCLUDED.user_agent`,
      [
        row.id,
        row.user_id,
        row.realtor_id,
        row.email,
        row.signed_name,
        row.terms_version,
        row.accepted_accuracy,
        row.accepted_creci,
        row.accepted_lgpd,
        row.accepted_platform,
        row.accepted_at,
        row.user_agent,
      ]
    )
  }

  return { ok: true, acceptance: next }
}

/* ─── Tour ─── */

export async function dbGetTourProgress(email: string): Promise<RealtorTourProgress | null> {
  const key = email.trim().toLowerCase()
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_tour_progress')
      .select('*')
      .eq('email', key)
      .maybeSingle()
    if (error) throw new PersistenceError(`tour.get: ${error.message}`)
    if (!data) return null
    return {
      email: data.email,
      userId: data.user_id,
      tourVersion: data.tour_version,
      status: data.status as TourProgressStatus,
      currentStep: data.current_step,
      completedAt: toIso(data.completed_at),
      updatedAt: toIso(data.updated_at) || nowIso(),
    }
  }
  const { rows } = await (pool as Pool).query(
    `SELECT * FROM public.ih_realtor_tour_progress WHERE email = $1`,
    [key]
  )
  const data = rows[0]
  if (!data) return null
  return {
    email: data.email,
    userId: data.user_id,
    tourVersion: data.tour_version,
    status: data.status as TourProgressStatus,
    currentStep: data.current_step,
    completedAt: toIso(data.completed_at),
    updatedAt: toIso(data.updated_at) || nowIso(),
  }
}

export async function dbUpsertTourProgress(
  progress: RealtorTourProgress
): Promise<RealtorTourProgress> {
  const { supabase, pool } = requireBackend()
  const row = {
    email: progress.email.trim().toLowerCase(),
    user_id: progress.userId,
    tour_version: progress.tourVersion || TOUR_VERSION,
    status: progress.status,
    current_step: progress.currentStep,
    completed_at: progress.completedAt,
    updated_at: progress.updatedAt || nowIso(),
  }
  if (supabase) {
    const { error } = await supabase.from('ih_realtor_tour_progress').upsert(row, {
      onConflict: 'email',
    })
    if (error) throw new PersistenceError(`tour.upsert: ${error.message}`)
  } else {
    await (pool as Pool).query(
      `INSERT INTO public.ih_realtor_tour_progress (
         email, user_id, tour_version, status, current_step, completed_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (email) DO UPDATE SET
         user_id = EXCLUDED.user_id,
         tour_version = EXCLUDED.tour_version,
         status = EXCLUDED.status,
         current_step = EXCLUDED.current_step,
         completed_at = EXCLUDED.completed_at,
         updated_at = EXCLUDED.updated_at`,
      [
        row.email,
        row.user_id,
        row.tour_version,
        row.status,
        row.current_step,
        row.completed_at,
        row.updated_at,
      ]
    )
  }
  return { ...progress, email: row.email, updatedAt: row.updated_at }
}

/* ─── Popups ─── */

export async function dbListPopups(): Promise<AdminPopup[]> {
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_admin_popups')
      .select('*')
      .order('updated_at', { ascending: false })
    if (error) throw new PersistenceError(`popups.list: ${error.message}`)
    return ((data as PopupRow[]) || []).map(rowToPopup)
  }
  const { rows } = await (pool as Pool).query<PopupRow>(
    `SELECT * FROM public.ih_admin_popups ORDER BY updated_at DESC`
  )
  return rows.map(rowToPopup)
}

export async function dbUpsertPopup(input: AdminPopupInput): Promise<AdminPopup> {
  const ts = nowIso()
  const existing = input.id ? (await dbListPopups()).find((p) => p.id === input.id) : null
  const next: AdminPopup = {
    id: existing?.id || uid('popup'),
    title: input.title.trim(),
    message: input.message.trim(),
    ctaLabel: (input.ctaLabel || '').trim(),
    ctaUrl: (input.ctaUrl || '').trim(),
    audience: input.audience,
    realtorSlug: input.audience === 'by_realtor' ? input.realtorSlug || null : null,
    active: Boolean(input.active),
    startsAt: input.startsAt || null,
    endsAt: input.endsAt || null,
    createdAt: existing?.createdAt || ts,
    updatedAt: ts,
  }
  const row = {
    id: next.id,
    title: next.title,
    message: next.message,
    cta_label: next.ctaLabel,
    cta_url: next.ctaUrl,
    audience: next.audience,
    realtor_slug: next.realtorSlug,
    active: next.active,
    starts_at: next.startsAt,
    ends_at: next.endsAt,
    created_at: next.createdAt,
    updated_at: next.updatedAt,
  }
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { error } = await supabase.from('ih_admin_popups').upsert(row, { onConflict: 'id' })
    if (error) throw new PersistenceError(`popups.upsert: ${error.message}`)
  } else {
    await (pool as Pool).query(
      `INSERT INTO public.ih_admin_popups (
         id, title, message, cta_label, cta_url, audience, realtor_slug,
         active, starts_at, ends_at, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         message = EXCLUDED.message,
         cta_label = EXCLUDED.cta_label,
         cta_url = EXCLUDED.cta_url,
         audience = EXCLUDED.audience,
         realtor_slug = EXCLUDED.realtor_slug,
         active = EXCLUDED.active,
         starts_at = EXCLUDED.starts_at,
         ends_at = EXCLUDED.ends_at,
         updated_at = EXCLUDED.updated_at`,
      [
        row.id,
        row.title,
        row.message,
        row.cta_label,
        row.cta_url,
        row.audience,
        row.realtor_slug,
        row.active,
        row.starts_at,
        row.ends_at,
        row.created_at,
        row.updated_at,
      ]
    )
  }
  return next
}

export async function dbDeletePopup(id: string): Promise<boolean> {
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { error, count } = await supabase
      .from('ih_admin_popups')
      .delete({ count: 'exact' })
      .eq('id', id)
    if (error) throw new PersistenceError(`popups.delete: ${error.message}`)
    return (count || 0) > 0
  }
  const res = await (pool as Pool).query(`DELETE FROM public.ih_admin_popups WHERE id = $1`, [id])
  return (res.rowCount || 0) > 0
}

/* ─── Plan assignments ─── */

export async function dbGetPlanAssignment(realtorId: number): Promise<PlanAssignment | null> {
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { data, error } = await supabase
      .from('ih_realtor_plan_assignments')
      .select('*')
      .eq('realtor_id', realtorId)
      .maybeSingle()
    if (error) throw new PersistenceError(`plans.get: ${error.message}`)
    return data ? rowToPlan(data as PlanRow) : null
  }
  const { rows } = await (pool as Pool).query<PlanRow>(
    `SELECT * FROM public.ih_realtor_plan_assignments WHERE realtor_id = $1`,
    [realtorId]
  )
  return rows[0] ? rowToPlan(rows[0]) : null
}

export async function dbAssignPlan(input: {
  realtorId: number
  planId: string
  realtorName?: string
  assignedBy?: string
  activate?: boolean
}): Promise<PlanAssignment> {
  const existing = await dbGetPlanAssignment(input.realtorId)
  const now = new Date()
  const renews = new Date(now)
  renews.setMonth(renews.getMonth() + 1)
  const activate = input.activate !== false
  const next: PlanAssignment = {
    realtorId: input.realtorId,
    planId: input.planId,
    realtorName: input.realtorName || existing?.realtorName || 'Corretor',
    status: activate ? 'ativa' : existing?.status || 'ativa',
    paymentStatus: 'aprovado',
    billingCycle: existing?.billingCycle || 'mensal',
    adminAssigned: true,
    startedAt: existing?.startedAt || now.toISOString().slice(0, 10),
    renewsAt: existing?.renewsAt || renews.toISOString().slice(0, 10),
    assignedBy: input.assignedBy || null,
    updatedAt: nowIso(),
    createdAt: existing?.createdAt || nowIso(),
  }
  const row = {
    realtor_id: next.realtorId,
    plan_id: next.planId,
    realtor_name: next.realtorName,
    status: next.status,
    payment_status: next.paymentStatus,
    billing_cycle: next.billingCycle,
    admin_assigned: next.adminAssigned,
    started_at: next.startedAt,
    renews_at: next.renewsAt,
    assigned_by: next.assignedBy,
    updated_at: next.updatedAt,
    created_at: next.createdAt,
  }
  const { supabase, pool } = requireBackend()
  if (supabase) {
    const { error } = await supabase
      .from('ih_realtor_plan_assignments')
      .upsert(row, { onConflict: 'realtor_id' })
    if (error) throw new PersistenceError(`plans.assign: ${error.message}`)
  } else {
    await (pool as Pool).query(
      `INSERT INTO public.ih_realtor_plan_assignments (
         realtor_id, plan_id, realtor_name, status, payment_status, billing_cycle,
         admin_assigned, started_at, renews_at, assigned_by, updated_at, created_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (realtor_id) DO UPDATE SET
         plan_id = EXCLUDED.plan_id,
         realtor_name = EXCLUDED.realtor_name,
         status = EXCLUDED.status,
         payment_status = EXCLUDED.payment_status,
         billing_cycle = EXCLUDED.billing_cycle,
         admin_assigned = EXCLUDED.admin_assigned,
         started_at = EXCLUDED.started_at,
         renews_at = EXCLUDED.renews_at,
         assigned_by = EXCLUDED.assigned_by,
         updated_at = EXCLUDED.updated_at`,
      [
        row.realtor_id,
        row.plan_id,
        row.realtor_name,
        row.status,
        row.payment_status,
        row.billing_cycle,
        row.admin_assigned,
        row.started_at,
        row.renews_at,
        row.assigned_by,
        row.updated_at,
        row.created_at,
      ]
    )
  }
  return next
}

export function hasPersistenceBackend(): boolean {
  return Boolean(resolveSupabaseServiceConfig() || getPgPool())
}
