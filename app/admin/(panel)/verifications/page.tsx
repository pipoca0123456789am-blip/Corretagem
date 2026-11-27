'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Select } from '@/components/design-system/forms/select'
import { Badge } from '@/components/design-system/feedback/badge'
import { Alert } from '@/components/design-system/feedback/alert'
import { isSuperAdmin, isSupportAgent } from '@/lib/auth'
import {
  fetchAdminVerifications,
  statusLabelsPt,
  type RealtorVerification,
  type RealtorVerificationStatus,
} from '@/lib/realtor-verification-data'

function statusBadgeVariant(
  status: RealtorVerificationStatus
): 'warning' | 'success' | 'destructive' | 'secondary' {
  if (status === 'pending_approval') return 'warning'
  if (status === 'approved') return 'success'
  if (status === 'rejected') return 'destructive'
  return 'secondary'
}

export default function AdminVerificationsPage() {
  const router = useRouter()
  const [allowed, setAllowed] = useState(false)
  const [items, setItems] = useState<RealtorVerification[]>([])
  const [status, setStatus] = useState('pending_approval')
  const [search, setSearch] = useState('')
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    setLoadError('')
    try {
      const list = await fetchAdminVerifications()
      setItems(list)
    } catch {
      setLoadError('Não foi possível carregar as verificações do banco.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isSuperAdmin() && !isSupportAgent()) {
      router.replace('/admin/acesso-negado')
      return
    }
    setAllowed(true)
    void load()
  }, [router])

  const filtered = useMemo(() => {
    return items.filter((v) => {
      const matchStatus = status === 'all' || v.status === status
      const q = search.toLowerCase().trim()
      const matchQ =
        !q ||
        v.fullName.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.creci.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q)
      return matchStatus && matchQ
    })
  }, [items, status, search])

  const pendingCount = items.filter((v) => v.status === 'pending_approval').length

  if (!allowed) return null

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Admin', href: '/paineladmin' },
          { label: 'Verificações CRECI' },
        ]}
      />
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">
              Verificação de corretores
            </h1>
            <p className="text-sm text-muted-foreground">
              Aprove ou recuse CRECI e documento com foto antes de liberar o painel.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pendingCount > 0 ? (
              <Badge variant="warning">{pendingCount} aguardando</Badge>
            ) : null}
            <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
              {loading ? 'Atualizando…' : 'Atualizar'}
            </Button>
          </div>
        </div>

        {loadError ? <Alert variant="destructive" description={loadError} /> : null}

        <div className="grid gap-3 md:grid-cols-2">
          <Input
            placeholder="Buscar nome, e-mail, CRECI ou ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: 'all', label: 'Todos os status' },
              { value: 'pending_approval', label: 'Aguardando aprovação' },
              { value: 'approved', label: 'Aprovados' },
              { value: 'rejected', label: 'Recusados' },
              { value: 'draft', label: 'Rascunhos' },
            ]}
          />
        </div>

        {loading && items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Carregando verificações…</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="font-medium text-foreground">Nenhuma verificação</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajuste os filtros ou aguarde novos envios do onboarding.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((v) => (
              <div
                key={v.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-foreground">{v.fullName}</p>
                    <Badge variant={statusBadgeVariant(v.status)}>
                      {statusLabelsPt[v.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {v.email} · CRECI {v.creciUf}-{v.creci}
                    {v.submittedAt
                      ? ` · enviado ${new Date(v.submittedAt).toLocaleString('pt-BR')}`
                      : ''}
                  </p>
                </div>
                <Link href={`/admin/verifications/${v.id}`}>
                  <Button size="sm">
                    {v.status === 'pending_approval' ? 'Analisar' : 'Detalhes'}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
