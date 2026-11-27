import { NextResponse } from 'next/server'
import { requireBroker, requireTenantRealtorId, AuthError } from '@/lib/server/guards'
import { jsonAuthError } from '@/lib/server/api-error'
import { assertSameOrigin, csrfDeniedResponse } from '@/lib/server/csrf'
import { findUserById } from '@/lib/server/users'
import {
  AsaasApiError,
  createAsaasPayment,
  createAsaasSubscription,
  findOrCreateAsaasCustomer,
  getAsaasApiKey,
  getAsaasBaseUrl,
  getAsaasPixQrCode,
  isAsaasProductionKey,
  listSubscriptionPayments,
  mapUiMethodToAsaas,
} from '@/lib/server/asaas'
import {
  applyCoupon,
  getPlan,
  loadPlans,
  normalizePlanId,
  type BillingCycle,
  type PlanId,
} from '@/lib/phase14-data'

type CheckoutBody = {
  planId?: string
  billingCycle?: BillingCycle
  method?: string
  coupon?: string
  cpfCnpj?: string
  customerName?: string
  mobilePhone?: string
}

function isValidCpfCnpj(raw: string): boolean {
  const digits = raw.replace(/\D/g, '')
  return digits.length === 11 || digits.length === 14
}

/** Dry-run: confirma env Asaas sem criar cobrança (não exige sessão). */
export async function GET() {
  const configured = Boolean(getAsaasApiKey())
  return NextResponse.json({
    ok: true,
    configured,
    production: configured ? isAsaasProductionKey() : false,
    apiBase: getAsaasBaseUrl(),
  })
}

export async function POST(request: Request) {
  try {
    const csrf = assertSameOrigin(request)
    if (!csrf.ok) return csrfDeniedResponse()

    const session = await requireBroker()
    const realtorId = requireTenantRealtorId(session)
    const user = await findUserById(session.sub!)
    if (!user || user.status !== 'ativo') throw new AuthError('Sessão inválida', 401)

    if (!getAsaasApiKey()) {
      return NextResponse.json(
        { ok: false, error: 'ASAAS_API_KEY ausente — configure a variável de ambiente no servidor.' },
        { status: 503 }
      )
    }

    let body: CheckoutBody
    try {
      const text = await request.text()
      if (!text || !text.trim()) {
        return NextResponse.json(
          { ok: false, error: 'Body obrigatório: planId, billingCycle, method, cpfCnpj.' },
          { status: 400 }
        )
      }
      body = JSON.parse(text) as CheckoutBody
    } catch {
      return NextResponse.json({ ok: false, error: 'JSON inválido' }, { status: 400 })
    }

    if (!body.planId) {
      return NextResponse.json({ ok: false, error: 'planId é obrigatório.' }, { status: 400 })
    }

    const planId = normalizePlanId(body.planId) as PlanId
    const billingCycle: BillingCycle = body.billingCycle === 'anual' ? 'anual' : 'mensal'
    const method = (body.method || 'pix').toLowerCase()
    const cpfCnpj = (body.cpfCnpj || '').trim()

    if (!isValidCpfCnpj(cpfCnpj)) {
      return NextResponse.json(
        { ok: false, error: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.' },
        { status: 400 }
      )
    }

    const plan = getPlan(planId, loadPlans())
    if (!plan || !plan.active) {
      return NextResponse.json({ ok: false, error: 'Plano inválido ou inativo.' }, { status: 400 })
    }

    const baseAmount = billingCycle === 'anual' ? plan.yearlyPrice : plan.monthlyPrice
    const couponCode = (body.coupon || '').trim()
    let amount = baseAmount
    let couponApplied: string | undefined
    if (couponCode) {
      const result = applyCoupon(couponCode, baseAmount)
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.message }, { status: 400 })
      }
      amount = result.amount
      couponApplied = couponCode.toUpperCase()
    }

    if (amount <= 0) {
      return NextResponse.json({ ok: false, error: 'Valor de cobrança inválido.' }, { status: 400 })
    }

    const billingType = mapUiMethodToAsaas(method)
    const cycle = billingCycle === 'anual' ? 'YEARLY' : 'MONTHLY'
    const name = (body.customerName || user.name || session.name || 'Corretor').trim()
    const email = user.email || session.email
    const externalRef = `realtor-${realtorId}-plan-${plan.id}-${billingCycle}`

    const customer = await findOrCreateAsaasCustomer({
      name,
      email,
      cpfCnpj,
      externalReference: `realtor-${realtorId}`,
      mobilePhone: body.mobilePhone,
    })

    const description = `Imovix — ${plan.name} (${billingCycle === 'anual' ? 'anual' : 'mensal'})`

    const subscription = await createAsaasSubscription({
      customerId: customer.id,
      billingType,
      value: amount,
      cycle,
      description,
      externalReference: externalRef,
    })

    const payments = await listSubscriptionPayments(subscription.id)
    const firstPayment = payments[0]
    let payment = firstPayment

    // Fallback: cobrança avulsa se a assinatura ainda não gerou a 1ª fatura
    if (!payment) {
      payment = await createAsaasPayment({
        customerId: customer.id,
        billingType,
        value: amount,
        description,
        externalReference: `${externalRef}-first`,
      })
    }

    let pix: { encodedImage?: string; payload?: string; expirationDate?: string } | null = null
    if (billingType === 'PIX' && payment?.id) {
      try {
        pix = await getAsaasPixQrCode(payment.id)
      } catch {
        pix = null
      }
    }

    const invoiceUrl =
      payment?.invoiceUrl ||
      payment?.bankSlipUrl ||
      subscription.invoiceUrl ||
      subscription.paymentLink ||
      null

    return NextResponse.json({
      ok: true,
      production: isAsaasProductionKey(),
      apiBase: getAsaasBaseUrl(),
      plan: {
        id: plan.id,
        name: plan.name,
        billingCycle,
        amount,
        coupon: couponApplied,
      },
      customer: { id: customer.id },
      subscription: {
        id: subscription.id,
        status: subscription.status,
        nextDueDate: subscription.nextDueDate,
      },
      payment: payment
        ? {
            id: payment.id,
            status: payment.status,
            billingType: payment.billingType,
            dueDate: payment.dueDate,
            invoiceUrl,
          }
        : null,
      pix,
      realtorId,
    })
  } catch (err) {
    if (err instanceof AsaasApiError) {
      console.error('[billing/checkout] asaas', err.status, err.message)
      return NextResponse.json(
        { ok: false, error: err.message || 'Falha ao criar cobrança no Asaas' },
        { status: err.status >= 400 && err.status < 500 ? 400 : 502 }
      )
    }
    if (err instanceof Error && err.message.includes('ASAAS_API_KEY')) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 503 })
    }
    return jsonAuthError(err)
  }
}
