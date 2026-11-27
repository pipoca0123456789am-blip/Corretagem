'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Select } from '@/components/design-system/forms/select'
import { Checkbox } from '@/components/design-system/forms/checkbox'
import { Alert } from '@/components/design-system/feedback/alert'
import { BillingState, ProvisionalBadge, SuccessAlert, useBillingLoad } from '@/components/billing/shared'
import {
  BillingCycle,
  PlanId,
  TRIAL_DAYS,
  applyCoupon,
  formatCurrency,
  getCurrentRealtorId,
  getPlan,
  getRealtorSubscription,
  loadPlans,
  normalizePlanId,
  upsertSubscription,
} from '@/lib/phase14-data'
import { publicRealtorProfiles } from '@/lib/phase9-data'

type CheckoutApiResponse = {
  ok: boolean
  error?: string
  production?: boolean
  plan?: { id: PlanId; name: string; billingCycle: BillingCycle; amount: number; coupon?: string }
  subscription?: { id: string; status: string; nextDueDate: string }
  payment?: { id: string; status: string; invoiceUrl: string | null } | null
  pix?: { encodedImage?: string; payload?: string; expirationDate?: string } | null
}

export default function PlansCheckoutPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Carregando checkout...</div>}>
      <PlansCheckoutInner />
    </Suspense>
  )
}

function PlansCheckoutInner() {
  const router = useRouter()
  const params = useSearchParams()
  const { state } = useBillingLoad()
  const realtorId = getCurrentRealtorId() || 1
  const profile = publicRealtorProfiles.find((p) => p.id === realtorId)
  const initialPlan = normalizePlanId(params.get('plano') || 'profissional')
  const isTrial = params.get('trial') === '1'
  const initialCycle = (params.get('ciclo') as BillingCycle) === 'anual' ? 'anual' : 'mensal'

  const [planId, setPlanId] = useState<PlanId>(initialPlan)
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialCycle)
  const [coupon, setCoupon] = useState('')
  const [couponMsg, setCouponMsg] = useState('')
  const [discounted, setDiscounted] = useState<number | null>(null)
  const [method, setMethod] = useState('pix')
  const [cpfCnpj, setCpfCnpj] = useState('')
  const [cardName, setCardName] = useState(profile?.name || '')
  const [accept, setAccept] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [pixPayload, setPixPayload] = useState<string | null>(null)
  const [pixImage, setPixImage] = useState<string | null>(null)
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null)

  useEffect(() => {
    setPlanId(initialPlan)
    setBillingCycle(initialCycle)
  }, [initialPlan, initialCycle])

  const plan = useMemo(() => getPlan(planId, loadPlans()), [planId])
  const baseAmount =
    billingCycle === 'anual' ? plan?.yearlyPrice || 0 : plan?.monthlyPrice || 0
  const amount = discounted ?? baseAmount

  const applyCode = () => {
    const result = applyCoupon(coupon, baseAmount)
    setCouponMsg(result.message)
    setDiscounted(result.ok ? result.amount : null)
  }

  const confirmTrial = () => {
    if (!plan || !accept) {
      setError('Aceite os termos para continuar.')
      return
    }
    setError('')
    setLoading(true)
    const existing = getRealtorSubscription(realtorId)
    const renews = new Date()
    renews.setDate(renews.getDate() + TRIAL_DAYS)
    upsertSubscription({
      id: existing?.id || `sub-${Date.now()}`,
      realtorId,
      realtorName: profile?.name || 'Corretor',
      planId: plan.id,
      status: 'trial',
      paymentStatus: 'pendente',
      billingCycle: 'mensal',
      startedAt: existing?.startedAt || new Date().toISOString().slice(0, 10),
      renewsAt: renews.toISOString().slice(0, 10),
      trialEndsAt: renews.toISOString().slice(0, 10),
      propertiesUsed: existing?.propertiesUsed || 0,
      usersUsed: existing?.usersUsed || 1,
      campaignsUsed: existing?.campaignsUsed || 0,
      addons: existing?.addons || [],
      history: [
        {
          id: `h-${Date.now()}`,
          label: `Teste gratuito iniciado (${TRIAL_DAYS} dias) — ${plan.name}`,
          at: new Date().toLocaleString('pt-BR'),
        },
        ...(existing?.history || []),
      ],
    })
    setSuccess('Teste gratuito confirmado.')
    setLoading(false)
    setTimeout(() => router.push('/plans/confirmacao'), 700)
  }

  const confirmPaid = async () => {
    if (!plan || !accept) {
      setError('Aceite os termos para continuar.')
      return
    }
    if (!cpfCnpj.replace(/\D/g, '').match(/^(\d{11}|\d{14})$/)) {
      setError('Informe CPF (11 dígitos) ou CNPJ (14 dígitos) para cobrar no Asaas.')
      return
    }
    setError('')
    setPixPayload(null)
    setPixImage(null)
    setInvoiceUrl(null)
    setLoading(true)
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          billingCycle,
          method,
          coupon: discounted !== null ? coupon : undefined,
          cpfCnpj,
          customerName: cardName || profile?.name,
        }),
      })
      const data = (await res.json()) as CheckoutApiResponse
      if (!res.ok || !data.ok) {
        setError(data.error || 'Falha ao criar cobrança.')
        setLoading(false)
        return
      }

      const existing = getRealtorSubscription(realtorId)
      const renews = new Date()
      renews.setDate(renews.getDate() + (billingCycle === 'anual' ? 365 : 30))
      const asaasSubId = data.subscription?.id
      const asaasPayId = data.payment?.id
      upsertSubscription({
        id: existing?.id || asaasSubId || `sub-${Date.now()}`,
        realtorId,
        realtorName: profile?.name || 'Corretor',
        planId: plan.id,
        status: 'pendente',
        paymentStatus: 'pendente',
        billingCycle,
        startedAt: existing?.startedAt || new Date().toISOString().slice(0, 10),
        renewsAt: renews.toISOString().slice(0, 10),
        couponCode: data.plan?.coupon,
        propertiesUsed: existing?.propertiesUsed || 0,
        usersUsed: existing?.usersUsed || 1,
        campaignsUsed: existing?.campaignsUsed || 0,
        addons: existing?.addons || [],
        history: [
          {
            id: `h-${Date.now()}`,
            label: `Checkout Asaas — ${plan.name} (${formatCurrency(data.plan?.amount ?? amount)}/${billingCycle === 'anual' ? 'ano' : 'mês'}) · sub ${asaasSubId || '—'} · pay ${asaasPayId || '—'}`,
            at: new Date().toLocaleString('pt-BR'),
          },
          ...(existing?.history || []),
        ],
      })

      const url = data.payment?.invoiceUrl || null
      setInvoiceUrl(url)
      setPixPayload(data.pix?.payload || null)
      setPixImage(data.pix?.encodedImage || null)
      setSuccess(
        data.production
          ? 'Cobrança criada no Asaas (produção). Conclua o pagamento para ativar o plano.'
          : 'Cobrança criada no Asaas. Conclua o pagamento para ativar o plano.'
      )
      setLoading(false)
      if (url && method !== 'pix') {
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    } catch {
      setError('Erro de rede ao falar com o checkout.')
      setLoading(false)
    }
  }

  const confirm = () => {
    if (isTrial) confirmTrial()
    else void confirmPaid()
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Planos', href: '/plans' }, { label: 'Checkout' }]} />
      <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Checkout</h1>
          <p className="text-sm text-muted-foreground">
            {isTrial ? 'Teste gratuito sem cobrança agora' : 'Pagamento via Asaas (servidor)'}
          </p>
        </div>
        {success ? <SuccessAlert message={success} /> : null}
        {error ? <Alert variant="destructive" description={error} /> : null}

        {pixImage || pixPayload || invoiceUrl ? (
          <div className="space-y-3 rounded-xl border border-border bg-card p-5">
            <p className="font-semibold text-foreground">Pagamento</p>
            {pixImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`data:image/png;base64,${pixImage}`}
                alt="QR Code Pix"
                className="mx-auto h-48 w-48 rounded-md border border-border bg-white p-2"
              />
            ) : null}
            {pixPayload ? (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Copia e cola Pix</p>
                <textarea
                  readOnly
                  className="min-h-[88px] w-full rounded-md border border-border bg-background p-2 text-xs text-foreground"
                  value={pixPayload}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(pixPayload)
                  }}
                >
                  Copiar Pix
                </Button>
              </div>
            ) : null}
            {invoiceUrl ? (
              <a
                href={invoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-primary underline"
              >
                Abrir fatura / página de pagamento Asaas
              </a>
            ) : null}
            <Button variant="secondary" onClick={() => router.push('/plans/atual')}>
              Ir para plano atual
            </Button>
          </div>
        ) : null}

        <BillingState state={state}>
          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            {isTrial ? (
              <Alert
                variant="success"
                title="Teste gratuito"
                description={`${TRIAL_DAYS} dias — sem pagamento agora. Acesso ao Profissional.`}
              />
            ) : (
              <Alert
                variant="warning"
                title="Cobrança real"
                description="Este checkout cria assinatura/cobrança na conta Asaas de produção. Use valores reais com cuidado."
              />
            )}

            <Select
              label="Plano"
              value={planId}
              onChange={(e) => {
                setPlanId(normalizePlanId(e.target.value))
                setDiscounted(null)
                setCouponMsg('')
              }}
              options={loadPlans().filter((p) => p.active).map((p) => ({
                value: p.id,
                label: `${p.name} — ${formatCurrency(p.monthlyPrice)}/mês`,
              }))}
            />

            {!isTrial ? (
              <Select
                label="Ciclo de cobrança"
                value={billingCycle}
                onChange={(e) => {
                  setBillingCycle(e.target.value as BillingCycle)
                  setDiscounted(null)
                  setCouponMsg('')
                }}
                options={[
                  { value: 'mensal', label: 'Mensal' },
                  { value: 'anual', label: 'Anual' },
                ]}
              />
            ) : null}

            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-foreground">Resumo</p>
                <ProvisionalBadge />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{plan?.name}</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(amount)}
                <span className="text-sm font-normal text-muted-foreground">
                  /{isTrial || billingCycle === 'mensal' ? 'mês' : 'ano'}
                </span>
              </p>
              {discounted !== null ? (
                <p className="text-xs text-muted-foreground line-through">{formatCurrency(baseAmount)}</p>
              ) : null}
            </div>

            {!isTrial ? (
              <>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input label="Cupom" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
                  <Button className="sm:mt-7" variant="outline" onClick={applyCode}>
                    Aplicar
                  </Button>
                </div>
                {couponMsg ? <p className="text-xs text-muted-foreground">{couponMsg}</p> : null}

                <Input
                  label="CPF ou CNPJ"
                  value={cpfCnpj}
                  onChange={(e) => setCpfCnpj(e.target.value)}
                  placeholder="Somente números"
                />

                <Select
                  label="Forma de pagamento"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  options={[
                    { value: 'pix', label: 'Pix' },
                    { value: 'card', label: 'Cartão (página Asaas)' },
                    { value: 'boleto', label: 'Boleto' },
                  ]}
                />
                {method === 'card' ? (
                  <Input
                    label="Nome no cartão / fatura"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                  />
                ) : null}
              </>
            ) : null}

            <Checkbox
              checked={accept}
              onCheckedChange={setAccept}
              label={
                isTrial
                  ? 'Concordo com os termos de uso do teste'
                  : 'Concordo com os termos de uso e a cobrança recorrente via Asaas'
              }
            />

            <Button className="w-full" isLoading={loading} onClick={confirm}>
              {isTrial ? 'Confirmar teste gratuito' : 'Gerar cobrança Asaas'}
            </Button>
            <Link href="/plans" className="block text-center text-sm text-primary">
              Voltar à comparação
            </Link>
          </div>
        </BillingState>
      </div>
    </div>
  )
}
