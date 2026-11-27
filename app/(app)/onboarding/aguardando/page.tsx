'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/design-system/buttons/button'
import { Alert } from '@/components/design-system/feedback/alert'
import { Badge } from '@/components/design-system/feedback/badge'
import { logoutApp } from '@/lib/auth'
import {
  fetchRealtorStatus,
  idDocumentTypeLabels,
  statusLabelsPt,
  type RealtorVerification,
} from '@/lib/realtor-verification-data'

export default function AguardandoAprovacaoPage() {
  const router = useRouter()
  const [verification, setVerification] = useState<RealtorVerification | null>(null)
  const [ready, setReady] = useState(false)

  const load = async () => {
    const status = await fetchRealtorStatus()
    const gate = status.accessGate

    if (gate === 'approved') {
      router.replace('/dashboard')
      return
    }
    if (gate === 'needs_onboarding' || gate === 'rejected') {
      router.replace('/onboarding')
      return
    }

    setVerification(status.verification || null)
    setReady(true)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <p className="text-sm text-muted-foreground">Verificando status…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 md:p-8">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg md:p-8">
        <img src="/logo.png" alt="Imovix" className="mx-auto mb-6 h-12 w-auto rounded-xl" />

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-warning/15">
            <span className="text-2xl" aria-hidden>
              ⏳
            </span>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-foreground">Aguardando aprovação</h1>
          <p className="text-sm text-muted-foreground">
            Seus dados foram enviados. Um administrador da Imovix precisa aprovar seu CRECI e
            documento com foto antes de liberar o painel completo.
          </p>
        </div>

        <div className="mb-4 flex justify-center">
          <Badge variant="warning">
            {verification ? statusLabelsPt[verification.status] : 'Aguardando aprovação'}
          </Badge>
        </div>

        {verification ? (
          <dl className="mb-6 space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Nome</dt>
              <dd className="max-w-[65%] break-words text-right font-medium text-foreground">
                {verification.fullName}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">CRECI</dt>
              <dd className="font-medium text-foreground">
                {verification.creciUf}-{verification.creci}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Documento</dt>
              <dd className="font-medium text-foreground">
                {idDocumentTypeLabels[verification.idDocumentType]}
              </dd>
            </div>
          </dl>
        ) : null}

        <Alert
          variant="info"
          description="Você receberá acesso assim que o status mudar para aprovado. Enquanto isso, o painel permanece bloqueado para proteger a carteira isolada da plataforma."
          className="mb-6"
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" className="flex-1" onClick={() => void load()}>
            Atualizar status
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={async () => {
              await logoutApp()
              router.replace('/login')
            }}
          >
            Sair
          </Button>
        </div>
      </div>
    </div>
  )
}
