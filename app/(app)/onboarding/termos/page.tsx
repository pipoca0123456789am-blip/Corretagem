'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Checkbox } from '@/components/design-system/forms/checkbox'
import { Alert } from '@/components/design-system/feedback/alert'
import { getAppSession, getUserName } from '@/lib/auth'
import {
  RESPONSIBILITY_TERM_SECTIONS,
  TERMS_VERSION,
  acceptRealtorTermsApi,
} from '@/lib/realtor-terms-data'
import { fetchRealtorStatus } from '@/lib/realtor-verification-data'

export default function OnboardingTermsPage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [signedName, setSignedName] = useState('')
  const [acceptedAccuracy, setAcceptedAccuracy] = useState(false)
  const [acceptedCreci, setAcceptedCreci] = useState(false)
  const [acceptedLgpd, setAcceptedLgpd] = useState(false)
  const [acceptedPlatform, setAcceptedPlatform] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const status = await fetchRealtorStatus()
      if (cancelled) return
      if (status.ok && status.termsAccepted) {
        const gate = status.accessGate
        if (gate === 'approved') {
          router.replace('/dashboard')
          return
        }
        if (gate === 'pending_approval') {
          router.replace('/onboarding/aguardando')
          return
        }
        router.replace('/onboarding')
        return
      }
      setSignedName(getUserName() || '')
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [router])

  const handleAccept = async () => {
    setError('')
    setLoading(true)
    try {
      const session = getAppSession()
      if (!session) {
        setError('Sessão expirada. Faça login novamente.')
        return
      }
      const result = await acceptRealtorTermsApi({
        signedName,
        acceptedAccuracy,
        acceptedCreci,
        acceptedLgpd,
        acceptedPlatform,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      const status = await fetchRealtorStatus()
      const gate = status.accessGate
      if (gate === 'approved') {
        router.replace('/dashboard')
        return
      }
      if (gate === 'pending_approval') {
        router.replace('/onboarding/aguardando')
        return
      }
      router.push('/onboarding')
    } finally {
      setLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <p className="text-sm text-muted-foreground">Carregando termo…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <img src="/logo.png" alt="Imovix" className="mb-4 h-12 w-auto rounded-xl" />
          <h1 className="mb-2 text-2xl font-bold text-foreground md:text-3xl">
            Termo de responsabilidade
          </h1>
          <p className="text-muted-foreground">
            Leia e aceite antes de enviar o CRECI. Versão {TERMS_VERSION}.
          </p>
        </div>

        <div className="mb-6 max-h-[42vh] space-y-4 overflow-y-auto rounded-xl border border-border bg-card p-5 md:p-6">
          {RESPONSIBILITY_TERM_SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-1 text-sm font-semibold text-foreground">{section.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mb-6 space-y-4 rounded-xl border border-border bg-card p-5 md:p-6">
          <Checkbox
            checked={acceptedAccuracy}
            onCheckedChange={(v) => setAcceptedAccuracy(Boolean(v))}
            label="Declaro que as informações e anúncios que eu publicar serão verdadeiros e atualizados."
          />
          <Checkbox
            checked={acceptedCreci}
            onCheckedChange={(v) => setAcceptedCreci(Boolean(v))}
            label="Declaro estar habilitado perante o CRECI (quando aplicável) e manter o registro válido."
          />
          <Checkbox
            checked={acceptedLgpd}
            onCheckedChange={(v) => setAcceptedLgpd(Boolean(v))}
            label="Comprometo-me a tratar leads e clientes em conformidade com a LGPD."
          />
          <Checkbox
            checked={acceptedPlatform}
            onCheckedChange={(v) => setAcceptedPlatform(Boolean(v))}
            label="Concordo com as regras de uso da plataforma Imovix."
          />
          <Input
            label="Assinatura (nome completo)"
            value={signedName}
            onChange={(e) => setSignedName(e.target.value)}
            placeholder="Seu nome e sobrenome"
          />
          {error ? <Alert variant="destructive" description={error} /> : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Link href="/termos" className="text-sm text-muted-foreground hover:underline sm:mr-auto">
              Termos gerais
            </Link>
            <Button onClick={() => void handleAccept()} disabled={loading}>
              {loading ? 'Registrando…' : 'Aceitar e continuar'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
