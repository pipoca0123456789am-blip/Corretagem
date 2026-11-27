/**
 * Verificação profissional do corretor (CRECI + documento com foto).
 * Tipos + validação no cliente; persistência via API → Postgres.
 */

export type RealtorVerificationStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'

/** Alias PT usado na UI */
export const statusLabelsPt: Record<RealtorVerificationStatus, string> = {
  draft: 'Rascunho',
  pending_approval: 'Aguardando aprovação',
  approved: 'Aprovado',
  rejected: 'Recusado',
}

export type IdDocumentType = 'rg' | 'cnh'

export const idDocumentTypeLabels: Record<IdDocumentType, string> = {
  rg: 'RG',
  cnh: 'CNH',
}

export const BRAZIL_UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const

export type BrazilUf = (typeof BRAZIL_UFS)[number]

export interface RealtorVerification {
  id: string
  userId: string
  realtorId: number | null
  email: string
  fullName: string
  phone: string
  creci: string
  creciUf: string
  idDocumentType: IdDocumentType
  /** URL (storage/signed) ou data URL legada da frente do documento. */
  documentFrontDataUrl: string
  documentBackDataUrl: string | null
  documentFrontFileName: string
  documentBackFileName: string | null
  status: RealtorVerificationStatus
  adminNote: string | null
  submittedAt: string | null
  reviewedAt: string | null
  reviewedBy: string | null
  createdAt: string
  updatedAt: string
}

export type RealtorVerificationInput = {
  userId: string
  realtorId?: number | null
  email: string
  fullName: string
  phone: string
  creci: string
  creciUf: string
  idDocumentType: IdDocumentType
  documentFrontDataUrl: string
  documentBackDataUrl?: string | null
  documentFrontFileName: string
  documentBackFileName?: string | null
}

export type RealtorAccessGate =
  | 'needs_onboarding'
  | 'pending_approval'
  | 'rejected'
  | 'approved'

/** Limite de upload no cliente (alinhar com server). */
export const MAX_DOCUMENT_BYTES = 5_242_880

/** Formato básico CRECI: 4–8 dígitos, hífen opcional, letra F/J opcional. */
export function isCreciFormatValid(creci: string): boolean {
  const cleaned = creci.trim().toUpperCase().replace(/\s+/g, '')
  return /^\d{4,8}(-?[FJ])?$/.test(cleaned)
}

export function normalizeCreci(creci: string): string {
  return creci.trim().toUpperCase().replace(/\s+/g, '')
}

/**
 * Valida arquivo de imagem (upload real via API; não grava no localStorage).
 */
export function validateImageFile(
  file: File
): { ok: true; fileName: string } | { ok: false; error: string } {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Envie uma imagem (JPG, PNG ou WEBP).' }
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    return {
      ok: false,
      error: `Imagem muito grande (máx. ${Math.round(MAX_DOCUMENT_BYTES / 1_000_000)} MB).`,
    }
  }
  return { ok: true, fileName: file.name }
}

/** @deprecated Prefer validateImageFile + uploadDocumentFile */
export function readImageAsDataUrl(
  file: File
): Promise<{ ok: true; dataUrl: string; fileName: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    const check = validateImageFile(file)
    if (!check.ok) {
      resolve(check)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!dataUrl.startsWith('data:image/')) {
        resolve({ ok: false, error: 'Não foi possível ler a imagem.' })
        return
      }
      resolve({ ok: true, dataUrl, fileName: file.name })
    }
    reader.onerror = () => resolve({ ok: false, error: 'Falha ao ler o arquivo.' })
    reader.readAsDataURL(file)
  })
}

export async function uploadDocumentFile(
  file: File,
  side: 'front' | 'back'
): Promise<{ ok: true; url: string; fileName: string } | { ok: false; error: string }> {
  const check = validateImageFile(file)
  if (!check.ok) return check
  const form = new FormData()
  form.set('file', file)
  form.set('side', side)
  try {
    const res = await fetch('/api/realtor/documents/upload', {
      method: 'POST',
      credentials: 'same-origin',
      body: form,
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Falha no upload do documento.' }
    }
    return { ok: true, url: data.url as string, fileName: (data.fileName as string) || file.name }
  } catch {
    return { ok: false, error: 'Falha de rede no upload.' }
  }
}

export async function fetchRealtorStatus(): Promise<{
  ok: boolean
  termsAccepted?: boolean
  accessGate?: RealtorAccessGate
  verification?: RealtorVerification | null
  terms?: unknown
  error?: string
}> {
  const res = await fetch('/api/realtor/status', { credentials: 'same-origin' })
  return res.json()
}

export async function fetchAdminVerifications(): Promise<RealtorVerification[]> {
  const res = await fetch('/api/realtor/verifications', { credentials: 'same-origin' })
  const data = await res.json()
  if (!res.ok || !data?.ok) return []
  return (data.items as RealtorVerification[]) || []
}

export async function fetchAdminVerification(
  id: string
): Promise<{ item: RealtorVerification | null; terms: unknown }> {
  const res = await fetch(`/api/realtor/verifications/${encodeURIComponent(id)}`, {
    credentials: 'same-origin',
  })
  const data = await res.json()
  if (!res.ok || !data?.ok) return { item: null, terms: null }
  return { item: data.item as RealtorVerification, terms: data.terms }
}

export async function submitRealtorVerificationApi(
  input: Omit<RealtorVerificationInput, 'userId' | 'email'> & { id?: string }
): Promise<{ ok: true; verification: RealtorVerification } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/realtor/verifications', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Não foi possível enviar a verificação.' }
    }
    return { ok: true, verification: data.verification as RealtorVerification }
  } catch {
    return { ok: false, error: 'Falha de rede ao enviar verificação.' }
  }
}

export async function reviewRealtorVerificationApi(
  id: string,
  action: 'approve' | 'reject',
  note?: string
): Promise<{ ok: true; item: RealtorVerification } | { ok: false; error: string }> {
  try {
    const res = await fetch(`/api/realtor/verifications/${encodeURIComponent(id)}/review`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, note }),
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Não foi possível atualizar.' }
    }
    return { ok: true, item: data.item as RealtorVerification }
  } catch {
    return { ok: false, error: 'Falha de rede.' }
  }
}

export async function countPendingVerifications(): Promise<number> {
  const items = await fetchAdminVerifications()
  return items.filter((v) => v.status === 'pending_approval').length
}

/**
 * Helpers síncronos removidos — use fetchRealtorStatus / APIs.
 * Mantidos como stubs que falham de forma segura (gate fechado) para não
 * liberar painel com dados locais forjados.
 */
export function getRealtorAccessGate(_email?: string, role?: string): RealtorAccessGate {
  if (role === 'assistente') return 'approved'
  return 'needs_onboarding'
}

export function getRealtorVerificationByEmail(_email: string): RealtorVerification | undefined {
  return undefined
}

export function getRealtorVerification(_id: string): RealtorVerification | undefined {
  return undefined
}

export function listRealtorVerifications(): RealtorVerification[] {
  return []
}

export function ensureDemoVerificationSeed(): void {
  // no-op — seeds demo removidos
}
