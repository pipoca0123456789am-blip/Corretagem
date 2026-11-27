/**
 * Cliente Asaas (somente servidor).
 * Nunca importar em Client Components.
 */

export type AsaasBillingType = 'PIX' | 'BOLETO' | 'CREDIT_CARD'
export type AsaasCycle = 'MONTHLY' | 'YEARLY'

const PROD_BASE = 'https://api.asaas.com/v3'
const SANDBOX_BASE = 'https://api-sandbox.asaas.com/v3'

export function getAsaasApiKey(): string | null {
  const key = (process.env.ASAAS_API_KEY || process.env.ASAAS_ACCESS_TOKEN || '').trim()
  return key || null
}

export function getAsaasBaseUrl(): string {
  const explicit = (process.env.ASAAS_API_URL || '').trim().replace(/\/$/, '')
  if (explicit) return explicit
  const key = getAsaasApiKey() || ''
  if (key.includes('_hmlg_') || key.includes('sandbox')) return SANDBOX_BASE
  return PROD_BASE
}

export function assertAsaasConfigured(): string {
  const key = getAsaasApiKey()
  if (!key) {
    throw new Error('ASAAS_API_KEY ausente — configure a variável de ambiente no servidor.')
  }
  return key
}

export function isAsaasProductionKey(key = getAsaasApiKey()): boolean {
  return Boolean(key && key.includes('_prod_'))
}

type AsaasErrorBody = {
  errors?: { code?: string; description?: string }[]
  message?: string
}

export class AsaasApiError extends Error {
  status: number
  body: unknown
  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.status = status
    this.body = body
  }
}

async function asaasFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const key = assertAsaasConfigured()
  const url = `${getAsaasBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      access_token: key,
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  })

  const text = await res.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }

  if (!res.ok) {
    const errBody = body as AsaasErrorBody | null
    const detail =
      errBody?.errors?.map((e) => e.description || e.code).filter(Boolean).join('; ') ||
      errBody?.message ||
      `Asaas HTTP ${res.status}`
    throw new AsaasApiError(detail, res.status, body)
  }

  return body as T
}

export type AsaasCustomer = {
  id: string
  name: string
  email: string
  cpfCnpj?: string
  externalReference?: string
}

export type AsaasPayment = {
  id: string
  status: string
  value: number
  invoiceUrl?: string
  bankSlipUrl?: string
  billingType: string
  dueDate: string
  pixTransaction?: string | null
}

export type AsaasSubscription = {
  id: string
  status: string
  value: number
  cycle: string
  billingType: string
  nextDueDate: string
  invoiceUrl?: string
  paymentLink?: string
}

export type AsaasPixQrCode = {
  encodedImage?: string
  payload?: string
  expirationDate?: string
}

export async function findOrCreateAsaasCustomer(input: {
  name: string
  email: string
  cpfCnpj: string
  externalReference?: string
  mobilePhone?: string
}): Promise<AsaasCustomer> {
  const cpf = input.cpfCnpj.replace(/\D/g, '')
  const listed = await asaasFetch<{ data?: AsaasCustomer[] }>(
    `/customers?cpfCnpj=${encodeURIComponent(cpf)}&limit=1`
  )
  const existing = listed.data?.[0]
  if (existing?.id) return existing

  return asaasFetch<AsaasCustomer>('/customers', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      cpfCnpj: cpf,
      externalReference: input.externalReference,
      mobilePhone: input.mobilePhone?.replace(/\D/g, '') || undefined,
      notificationDisabled: false,
    }),
  })
}

export async function createAsaasSubscription(input: {
  customerId: string
  billingType: AsaasBillingType
  value: number
  cycle: AsaasCycle
  description: string
  externalReference?: string
  nextDueDate?: string
}): Promise<AsaasSubscription> {
  const nextDueDate = input.nextDueDate || new Date().toISOString().slice(0, 10)
  return asaasFetch<AsaasSubscription>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify({
      customer: input.customerId,
      billingType: input.billingType,
      value: Number(input.value.toFixed(2)),
      nextDueDate,
      cycle: input.cycle,
      description: input.description,
      externalReference: input.externalReference,
    }),
  })
}

export async function createAsaasPayment(input: {
  customerId: string
  billingType: AsaasBillingType
  value: number
  description: string
  externalReference?: string
  dueDate?: string
}): Promise<AsaasPayment> {
  const dueDate = input.dueDate || new Date().toISOString().slice(0, 10)
  return asaasFetch<AsaasPayment>('/payments', {
    method: 'POST',
    body: JSON.stringify({
      customer: input.customerId,
      billingType: input.billingType,
      value: Number(input.value.toFixed(2)),
      dueDate,
      description: input.description,
      externalReference: input.externalReference,
    }),
  })
}

export async function getAsaasPixQrCode(paymentId: string): Promise<AsaasPixQrCode> {
  return asaasFetch<AsaasPixQrCode>(`/payments/${paymentId}/pixQrCode`)
}

export async function listSubscriptionPayments(subscriptionId: string): Promise<AsaasPayment[]> {
  const res = await asaasFetch<{ data?: AsaasPayment[] }>(
    `/payments?subscription=${encodeURIComponent(subscriptionId)}&limit=5`
  )
  return res.data || []
}

export function mapUiMethodToAsaas(method: string): AsaasBillingType {
  if (method === 'boleto') return 'BOLETO'
  if (method === 'card') return 'CREDIT_CARD'
  return 'PIX'
}
