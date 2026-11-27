/**
 * Acesso liberado da conta seed de demonstração (CRECI/termos).
 * Só ativo em DEMO_MODE — não substitui verificação real em produção.
 */

import { isDemoMode } from '@/lib/server/env'
import type { RealtorAccessGate } from '@/lib/realtor-verification-data'
import { TERMS_VERSION } from '@/lib/realtor-terms-data'

export const DEMO_SEED_REALTOR_EMAIL = 'corretor@plataforma.com.br'
export const DEMO_SEED_CLIENT_EMAIL = 'cliente@plataforma.com.br'
export const DEMO_SEED_ADMIN_EMAIL = 'admin@plataforma.com.br'

export function isDemoSeedRealtorEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_SEED_REALTOR_EMAIL
}

/** Liberação automática do painel do corretor seed quando DEMO_MODE está ativo. */
export function getDemoSeedRealtorStatus(email: string, role?: string): {
  ok: true
  termsVersion: string
  termsAccepted: true
  accessGate: RealtorAccessGate
  verification: null
  terms: null
} | null {
  if (!isDemoMode()) return null
  if (role === 'assistente') {
    return {
      ok: true,
      termsVersion: TERMS_VERSION,
      termsAccepted: true,
      accessGate: 'approved',
      verification: null,
      terms: null,
    }
  }
  if (!isDemoSeedRealtorEmail(email)) return null
  return {
    ok: true,
    termsVersion: TERMS_VERSION,
    termsAccepted: true,
    accessGate: 'approved',
    verification: null,
    terms: null,
  }
}
