/**
 * Tour guiado do painel do corretor (após aprovação CRECI).
 * Tipos no cliente; progresso via API → Postgres.
 */

export const TOUR_VERSION = '2026-11-26-v1'

export type TourProgressStatus = 'in_progress' | 'completed' | 'skipped'

export interface RealtorTourProgress {
  email: string
  userId: string
  tourVersion: string
  status: TourProgressStatus
  currentStep: number
  completedAt: string | null
  updatedAt: string
}

export type TourStep = {
  id: string
  title: string
  body: string
  href?: string
  tip?: string
}

/** Passos curtos, um propósito cada. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Bem-vindo ao painel Imovix',
    body:
      'Este tour rápido mostra onde fica cada parte do dia a dia do corretor. Leva menos de dois minutos.',
    tip: 'Você pode pular e retomar depois pelo perfil, se preferir.',
  },
  {
    id: 'dashboard',
    title: 'Painel (início)',
    body:
      'O Painel resume oportunidades, agenda e atalhos. Use-o como ponto de partida no início do dia.',
    href: '/dashboard',
  },
  {
    id: 'listings',
    title: 'Imóveis',
    body:
      'Cadastre e atualize sua carteira: fotos, preço, status e detalhes. Só publique o que você tem autorização para anunciar.',
    href: '/imoveis',
  },
  {
    id: 'leads',
    title: 'Clientes e CRM',
    body:
      'Leads e clientes ficam em Clientes e no CRM. Organize o funil, registre contatos e não compartilhe dados fora do atendimento.',
    href: '/clientes',
  },
  {
    id: 'agenda',
    title: 'Agenda e visitas',
    body:
      'Marque visitas e compromissos na Agenda. Assim você evita conflitos de horário e mantém o histórico do atendimento.',
    href: '/agenda',
  },
  {
    id: 'share',
    title: 'Divulgação e Meu Site',
    body:
      'Em Meu Site e Campanhas você gera links e materiais para divulgar imóveis. Confira sempre telefone e dados antes de compartilhar.',
    href: '/meu-site',
  },
  {
    id: 'profile',
    title: 'Perfil e verificação CRECI',
    body:
      'No perfil você ajusta dados da conta. A verificação CRECI e o documento com foto já foram analisados pelo admin para liberar este painel.',
    href: '/profile',
  },
  {
    id: 'done',
    title: 'Pronto para começar',
    body:
      'Explore o menu à esquerda. Em caso de dúvida, use Suporte. Bom trabalho e boas negociações.',
  },
]

async function postTour(body: {
  status?: TourProgressStatus
  currentStep?: number
}): Promise<RealtorTourProgress | null> {
  try {
    const res = await fetch('/api/realtor/tour', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) return null
    return data.progress as RealtorTourProgress
  } catch {
    return null
  }
}

export async function fetchTourProgress(): Promise<RealtorTourProgress | null> {
  try {
    const res = await fetch('/api/realtor/tour', { credentials: 'same-origin' })
    const data = await res.json()
    if (!res.ok || !data?.ok) return null
    return (data.progress as RealtorTourProgress) || null
  } catch {
    return null
  }
}

export async function shouldShowGuidedTourAsync(role?: string): Promise<boolean> {
  if (role === 'assistente') return false
  const progress = await fetchTourProgress()
  if (!progress) return true
  if (progress.tourVersion !== TOUR_VERSION) return true
  return progress.status === 'in_progress'
}

export async function startOrResumeTourAsync(): Promise<RealtorTourProgress | null> {
  const existing = await fetchTourProgress()
  if (existing && existing.tourVersion === TOUR_VERSION && existing.status === 'in_progress') {
    return existing
  }
  return postTour({ status: 'in_progress', currentStep: existing?.currentStep ?? 0 })
}

export async function setTourStepAsync(stepIndex: number): Promise<RealtorTourProgress | null> {
  return postTour({
    status: 'in_progress',
    currentStep: Math.max(0, Math.min(stepIndex, TOUR_STEPS.length - 1)),
  })
}

export async function completeTourAsync(): Promise<RealtorTourProgress | null> {
  return postTour({ status: 'completed', currentStep: TOUR_STEPS.length - 1 })
}

export async function skipTourAsync(): Promise<RealtorTourProgress | null> {
  return postTour({ status: 'skipped' })
}

export async function reopenTourAsync(): Promise<RealtorTourProgress | null> {
  return postTour({ status: 'in_progress', currentStep: 0 })
}

/** Sync stubs — prefer *Async. */
export function getTourProgress(_email: string): RealtorTourProgress | null {
  return null
}

export function shouldShowGuidedTour(_email: string, role?: string): boolean {
  return role !== 'assistente'
}

export function startOrResumeTour(email: string, userId: string): RealtorTourProgress {
  return {
    email,
    userId,
    tourVersion: TOUR_VERSION,
    status: 'in_progress',
    currentStep: 0,
    completedAt: null,
    updatedAt: new Date().toISOString(),
  }
}

export function setTourStep(_email: string, stepIndex: number): RealtorTourProgress | null {
  return null
}

export function completeTour(_email: string): RealtorTourProgress | null {
  return null
}

export function skipTour(_email: string): RealtorTourProgress | null {
  return null
}

export function reopenTour(email: string, userId: string): RealtorTourProgress {
  return startOrResumeTour(email, userId)
}
