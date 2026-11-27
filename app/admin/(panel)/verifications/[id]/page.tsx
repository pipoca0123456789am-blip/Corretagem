'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Button } from '@/components/design-system/buttons/button'
import { Textarea } from '@/components/design-system/forms/textarea'
import { Badge } from '@/components/design-system/feedback/badge'
import { Alert } from '@/components/design-system/feedback/alert'
import { isSuperAdmin, isSupportAgent } from '@/lib/auth'
import {
  fetchAdminVerification,
  idDocumentTypeLabels,
  reviewRealtorVerificationApi,
  statusLabelsPt,
  type RealtorVerification,
  type RealtorVerificationStatus,
} from '@/lib/realtor-verification-data'
import type { RealtorTermsAcceptance } from '@/lib/realtor-terms-data'

function statusBadgeVariant(
  status: RealtorVerificationStatus
): 'warning' | 'success' | 'destructive' | 'secondary' {
  if (status === 'pending_approval') return 'warning'
  if (status === 'approved') return 'success'
  if (status === 'rejected') return 'destructive'
  return 'secondary'
}

export default function AdminVerificationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = String(params.id || '')
  const [allowed, setAllowed] = useState(false)
  const [item, setItem] = useState<RealtorVerification | null>(null)
  const [terms, setTerms] = useState<RealtorTermsAcceptance | null>(null)
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const reload = async () => {
    setLoading(true)
    const { item: found, terms: t } = await fetchAdminVerification(id)
    setItem(found)
    setNote(found?.adminNote || '')
    setTerms((t as RealtorTermsAcceptance) || null)
    setLoading(false)
  }

  useEffect(() => {
    if (!isSuperAdmin() && !isSupportAgent()) {
      router.replace('/admin/acesso-negado')
      return
    }
    setAllowed(true)
    void reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, router])

  const handleApprove = async () => {
    setError('')
    setMessage('')
    const result = await reviewRealtorVerificationApi(
      id,
      'approve',
      note || 'Documentação e CRECI aprovados'
    )
    if (!result.ok) {
      setError(result.error)
      return
    }
    setMessage('Corretor aprovado. O painel será liberado no próximo acesso.')
    await reload()
  }

  const handleReject = async () => {
    setError('')
    setMessage('')
    if (!note.trim()) {
      setError('Informe um motivo na observação ao recusar.')
      return
    }
    const result = await reviewRealtorVerificationApi(id, 'reject', note.trim())
    if (!result.ok) {
      setError(result.error)
      return
    }
    setMessage('Verificação recusada. O corretor poderá reenviar no onboarding.')
    await reload()
  }

  if (!allowed) return null

  if (loading && !item) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">Carregando verificação…</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="p-6">
        <Alert
          variant="destructive"
          title="Não encontrado"
          description="Esta verificação não existe ou foi removida."
        />
        <Link href="/admin/verifications" className="mt-4 inline-block">
          <Button variant="outline">Voltar</Button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Admin', href: '/paineladmin' },
          { label: 'Verificações', href: '/admin/verifications' },
          { label: item.fullName },
        ]}
      />
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-foreground md:text-3xl">
              {item.fullName}
            </h1>
            <p className="truncate text-sm text-muted-foreground">{item.email}</p>
          </div>
          <Badge variant={statusBadgeVariant(item.status)}>
            {statusLabelsPt[item.status]}
          </Badge>
        </div>

        {message ? <Alert variant="success" description={message} /> : null}
        {error ? <Alert variant="destructive" description={error} /> : null}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-4 rounded-xl border border-border bg-card p-5">
            <h2 className="font-semibold text-foreground">Dados profissionais</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Telefone</dt>
                <dd className="font-medium text-foreground">{item.phone || '—'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">CRECI</dt>
                <dd className="font-medium text-foreground">
                  {item.creciUf}-{item.creci}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Documento</dt>
                <dd className="font-medium text-foreground">
                  {idDocumentTypeLabels[item.idDocumentType]}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Enviado em</dt>
                <dd className="font-medium text-foreground">
                  {item.submittedAt
                    ? new Date(item.submittedAt).toLocaleString('pt-BR')
                    : '—'}
                </dd>
              </div>
              {item.reviewedAt ? (
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Revisado em</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(item.reviewedAt).toLocaleString('pt-BR')}
                    {item.reviewedBy ? ` · ${item.reviewedBy}` : ''}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="space-y-4 rounded-xl border border-border bg-card p-5">
            <h2 className="font-semibold text-foreground">Documento com foto</h2>
            {item.documentFrontDataUrl ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <img
                  src={item.documentFrontDataUrl}
                  alt="Frente do documento"
                  className="max-h-72 w-full object-contain bg-muted"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                  Frente: {item.documentFrontFileName}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Sem imagem de documento.</p>
            )}
            {item.documentBackDataUrl ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <img
                  src={item.documentBackDataUrl}
                  alt="Verso do documento"
                  className="max-h-72 w-full object-contain bg-muted"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                  Verso: {item.documentBackFileName}
                </p>
              </div>
            ) : null}
          </section>
        </div>

        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Termo de responsabilidade</h2>
          {terms ? (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <Badge variant="success">Aceito</Badge>
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Versão</dt>
                <dd className="font-medium text-foreground">{terms.termsVersion}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Assinado como</dt>
                <dd className="max-w-[65%] break-words text-right font-medium text-foreground">
                  {terms.signedName}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Aceito em</dt>
                <dd className="font-medium text-foreground">
                  {new Date(terms.acceptedAt).toLocaleString('pt-BR')}
                </dd>
              </div>
            </dl>
          ) : (
            <Alert
              variant="warning"
              description="Este corretor ainda não registrou o aceite do termo nesta conta."
            />
          )}
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Decisão do admin</h2>
          <Textarea
            label="Observação (visível na análise; obrigatória ao recusar)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex.: CRECI conferido. Documento legível."
            rows={3}
          />
          {item.status === 'pending_approval' ? (
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={() => void handleApprove()}>
                Aprovar corretor
              </Button>
              <Button variant="danger" onClick={() => void handleReject()}>
                Recusar
              </Button>
              <Link href="/admin/verifications">
                <Button variant="outline">Voltar à lista</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {item.adminNote ? (
                <Alert variant="info" description={`Observação: ${item.adminNote}`} />
              ) : null}
              <Link href="/admin/verifications">
                <Button variant="outline">Voltar à lista</Button>
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
