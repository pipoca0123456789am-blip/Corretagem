/**
 * Pop-ups da plataforma (admin → cliente).
 * CRUD via API → Postgres. Dismissal do cliente permanece local por dispositivo.
 */

export type PopupAudience = 'all_clients' | 'by_realtor'

export interface AdminPopup {
  id: string
  title: string
  message: string
  ctaLabel: string
  ctaUrl: string
  audience: PopupAudience
  /** slug do corretor quando audience = by_realtor */
  realtorSlug: string | null
  active: boolean
  /** ISO date (yyyy-mm-dd) ou null */
  startsAt: string | null
  endsAt: string | null
  createdAt: string
  updatedAt: string
}

export type AdminPopupInput = Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string
}

const DISMISS_KEY = 'ih_client_popup_dismissed_v1'

function canUseStorage() {
  return typeof window !== 'undefined'
}

export async function listAdminPopupsApi(): Promise<AdminPopup[]> {
  try {
    const res = await fetch('/api/admin/popups', { credentials: 'same-origin' })
    const data = await res.json()
    if (!res.ok || !data?.ok) return []
    return (data.items as AdminPopup[]) || []
  } catch {
    return []
  }
}

export async function upsertAdminPopupApi(
  input: AdminPopupInput
): Promise<{ ok: true; item: AdminPopup } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/admin/popups', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Não foi possível salvar o pop-up.' }
    }
    return { ok: true, item: data.item as AdminPopup }
  } catch {
    return { ok: false, error: 'Falha de rede.' }
  }
}

export async function deleteAdminPopupApi(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/popups?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    })
    const data = await res.json()
    return Boolean(res.ok && data?.ok)
  } catch {
    return false
  }
}

export async function fetchActivePopupForClient(
  realtorSlug: string | null | undefined
): Promise<AdminPopup | null> {
  try {
    const q = new URLSearchParams({ for: 'client' })
    if (realtorSlug) q.set('realtorSlug', realtorSlug)
    const res = await fetch(`/api/admin/popups?${q}`, { credentials: 'same-origin' })
    const data = await res.json()
    if (!res.ok || !data?.ok) return null
    return (data.popup as AdminPopup) || null
  } catch {
    return null
  }
}

/** @deprecated sync — use listAdminPopupsApi */
export function listAdminPopups(): AdminPopup[] {
  return []
}

export function getAdminPopup(_id: string): AdminPopup | undefined {
  return undefined
}

export function upsertAdminPopup(input: AdminPopupInput): AdminPopup {
  throw new Error('Use upsertAdminPopupApi')
}

export function setAdminPopupActive(_id: string, _active: boolean): AdminPopup | null {
  return null
}

export function deleteAdminPopup(_id: string): boolean {
  return false
}

function dateOnlyToday() {
  return new Date().toISOString().slice(0, 10)
}

/** Janela de vigência (datas inclusivas, timezone local via ISO date string). */
export function isPopupInSchedule(popup: AdminPopup, today = dateOnlyToday()): boolean {
  if (popup.startsAt && today < popup.startsAt) return false
  if (popup.endsAt && today > popup.endsAt) return false
  return true
}

export function isPopupTargetedToClient(
  popup: AdminPopup,
  realtorSlug: string | null | undefined
): boolean {
  if (popup.audience === 'all_clients') return true
  if (!realtorSlug) return false
  return popup.realtorSlug === realtorSlug
}

/**
 * Pop-up ativo elegível para o cliente (mais recente primeiro).
 * Não considera dismissal — use getDismissedPopupIds.
 */
export function getActivePopupForClient(realtorSlug: string | null | undefined): AdminPopup | null {
  const candidates = listAdminPopups().filter(
    (p) => p.active && isPopupInSchedule(p) && isPopupTargetedToClient(p, realtorSlug)
  )
  return candidates[0] ?? null
}

export function getDismissedPopupIds(): string[] {
  if (!canUseStorage()) return []
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function dismissPopup(id: string) {
  if (!canUseStorage()) return
  const ids = new Set(getDismissedPopupIds())
  ids.add(id)
  localStorage.setItem(DISMISS_KEY, JSON.stringify([...ids]))
}

export function clearPopupDismissal(id: string) {
  if (!canUseStorage()) return
  const next = getDismissedPopupIds().filter((x) => x !== id)
  localStorage.setItem(DISMISS_KEY, JSON.stringify(next))
}

export function emptyPopupDraft(): AdminPopupInput {
  return {
    title: '',
    message: '',
    ctaLabel: '',
    ctaUrl: '',
    audience: 'all_clients',
    realtorSlug: null,
    active: true,
    startsAt: null,
    endsAt: null,
  }
}
