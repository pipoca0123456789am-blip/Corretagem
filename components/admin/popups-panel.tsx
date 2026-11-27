'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Monitor, Smartphone, Pencil, Trash2, Power } from 'lucide-react'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Textarea } from '@/components/design-system/forms/textarea'
import { Select } from '@/components/design-system/forms/select'
import { Toggle } from '@/components/design-system/forms/toggle'
import { Alert } from '@/components/design-system/feedback/alert'
import { Badge } from '@/components/design-system/feedback/badge'
import { EmptyState } from '@/components/design-system/feedback/empty-state'
import { PopupPreviewFrame } from '@/components/client-portal/platform-popup'
import { publicRealtorProfiles } from '@/lib/phase9-data'
import {
  clearPopupDismissal,
  deleteAdminPopupApi,
  emptyPopupDraft,
  isPopupInSchedule,
  listAdminPopupsApi,
  upsertAdminPopupApi,
  type AdminPopup,
  type AdminPopupInput,
  type PopupAudience,
} from '@/lib/admin-popups-data'

type PreviewMode = 'desktop' | 'mobile'

export function AdminPopupsPanel() {
  const [items, setItems] = useState<AdminPopup[]>([])
  const [draft, setDraft] = useState<AdminPopupInput>(emptyPopupDraft())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setItems(await listAdminPopupsApi())
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const realtorOptions = useMemo(
    () =>
      publicRealtorProfiles.map((r) => ({
        value: r.slug,
        label: `${r.name} (${r.slug})`,
      })),
    []
  )

  const resetForm = () => {
    setDraft(emptyPopupDraft())
    setEditingId(null)
    setError(null)
  }

  const startEdit = (popup: AdminPopup) => {
    setEditingId(popup.id)
    setDraft({
      id: popup.id,
      title: popup.title,
      message: popup.message,
      ctaLabel: popup.ctaLabel,
      ctaUrl: popup.ctaUrl,
      audience: popup.audience,
      realtorSlug: popup.realtorSlug,
      active: popup.active,
      startsAt: popup.startsAt,
      endsAt: popup.endsAt,
    })
    setFeedback(null)
    setError(null)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!draft.title.trim() || !draft.message.trim()) {
      setError('Informe título e mensagem.')
      return
    }
    if (draft.audience === 'by_realtor' && !draft.realtorSlug) {
      setError('Selecione o corretor (carteira) alvo.')
      return
    }
    if (draft.startsAt && draft.endsAt && draft.startsAt > draft.endsAt) {
      setError('A data de início não pode ser depois do fim.')
      return
    }
    if (draft.ctaUrl && !draft.ctaLabel.trim()) {
      setError('Informe o texto do botão se houver link.')
      return
    }

    const result = await upsertAdminPopupApi(draft)
    if (!result.ok) {
      setError(result.error)
      return
    }
    if (result.item.active) {
      clearPopupDismissal(result.item.id)
    }
    await refresh()
    setFeedback(editingId ? 'Pop-up atualizado.' : 'Pop-up criado.')
    resetForm()
  }

  const toggleActive = async (popup: AdminPopup) => {
    const result = await upsertAdminPopupApi({ ...popup, active: !popup.active })
    if (!result.ok) {
      setError(result.error)
      return
    }
    if (result.item.active) clearPopupDismissal(result.item.id)
    await refresh()
    setFeedback(result.item.active ? 'Pop-up ativado.' : 'Pop-up desativado.')
  }

  const remove = async (id: string) => {
    if (!window.confirm('Excluir este pop-up?')) return
    await deleteAdminPopupApi(id)
    if (editingId === id) resetForm()
    await refresh()
    setFeedback('Pop-up excluído.')
  }

  return (
    <div className="space-y-6">
      <Alert
        variant="info"
        description="Os pop-ups ativos aparecem no portal do cliente (/cliente/[slug]) enquanto estiverem na vigência. Sem envio de push/e-mail."
      />

      {feedback ? <Alert variant="success" description={feedback} /> : null}
      {error ? <Alert variant="destructive" description={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <form
          onSubmit={onSubmit}
          className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5"
        >
          <div className="min-w-0">
            <h2 className="break-words text-lg font-semibold text-foreground">
              {editingId ? 'Editar pop-up' : 'Novo pop-up'}
            </h2>
            <p className="text-sm text-muted-foreground">
              Visível no desktop e no celular do cliente logado.
            </p>
          </div>

          <Input
            label="Título"
            placeholder="Manutenção programada"
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            required
          />
          <Textarea
            label="Mensagem"
            rows={5}
            placeholder="Escreva o aviso que o cliente verá…"
            value={draft.message}
            onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Texto do botão (opcional)"
              placeholder="Saiba mais"
              value={draft.ctaLabel}
              onChange={(e) => setDraft((d) => ({ ...d, ctaLabel: e.target.value }))}
            />
            <Input
              label="Link do botão (opcional)"
              placeholder="/cliente/... ou https://"
              value={draft.ctaUrl}
              onChange={(e) => setDraft((d) => ({ ...d, ctaUrl: e.target.value }))}
            />
          </div>

          <Select
            label="Público"
            value={draft.audience}
            onChange={(e) => {
              const audience = e.target.value as PopupAudience
              setDraft((d) => ({
                ...d,
                audience,
                realtorSlug: audience === 'all_clients' ? null : d.realtorSlug,
              }))
            }}
            options={[
              { value: 'all_clients', label: 'Todos os clientes' },
              { value: 'by_realtor', label: 'Clientes de um corretor' },
            ]}
          />

          {draft.audience === 'by_realtor' ? (
            <Select
              label="Corretor (carteira)"
              value={draft.realtorSlug || ''}
              onChange={(e) => setDraft((d) => ({ ...d, realtorSlug: e.target.value || null }))}
              options={realtorOptions}
              placeholder="Selecione o corretor"
            />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Início (opcional)"
              type="date"
              value={draft.startsAt || ''}
              onChange={(e) => setDraft((d) => ({ ...d, startsAt: e.target.value || null }))}
            />
            <Input
              label="Fim (opcional)"
              type="date"
              value={draft.endsAt || ''}
              onChange={(e) => setDraft((d) => ({ ...d, endsAt: e.target.value || null }))}
            />
          </div>

          <Toggle
            checked={draft.active}
            onCheckedChange={(active) => setDraft((d) => ({ ...d, active }))}
            label="Ativo"
            description="Se desligado, fica como rascunho e não aparece ao cliente."
          />

          <div className="flex flex-wrap gap-2">
            <Button type="submit">{editingId ? 'Salvar alterações' : 'Criar pop-up'}</Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancelar edição
              </Button>
            ) : null}
          </div>
        </form>

        <div className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">Prévia</h2>
            <div className="flex gap-1 rounded-lg border border-border p-1">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  previewMode === 'desktop'
                    ? 'bg-[color:var(--brand-navy)] text-white'
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  previewMode === 'mobile'
                    ? 'bg-[color:var(--brand-navy)] text-white'
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Celular
              </button>
            </div>
          </div>
          <PopupPreviewFrame
            mode={previewMode}
            title={draft.title}
            message={draft.message}
            ctaLabel={draft.ctaLabel || undefined}
          />
        </div>
      </div>

      <section className="min-w-0 space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Pop-ups cadastrados</h2>
        {items.length === 0 ? (
          <EmptyState
            title="Nenhum pop-up"
            description="Crie o primeiro aviso para clientes no formulário acima."
          />
        ) : (
          <ul className="space-y-3">
            {items.map((popup) => {
              const scheduled = isPopupInSchedule(popup)
              const statusLabel = !popup.active
                ? 'Rascunho'
                : scheduled
                  ? 'Ativo'
                  : 'Fora da vigência'
              const statusVariant = !popup.active
                ? 'default'
                : scheduled
                  ? 'success'
                  : 'warning'

              return (
                <li
                  key={popup.id}
                  className="min-w-0 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-base font-semibold text-foreground">
                          {popup.title}
                        </h3>
                        <Badge variant={statusVariant as 'default' | 'success' | 'warning'}>
                          {statusLabel}
                        </Badge>
                      </div>
                      <p className="line-clamp-2 break-words text-sm text-muted-foreground">
                        {popup.message}
                      </p>
                      <p className="break-words text-xs text-muted-foreground">
                        Público:{' '}
                        {popup.audience === 'all_clients'
                          ? 'Todos os clientes'
                          : `Corretor ${popup.realtorSlug}`}
                        {popup.startsAt || popup.endsAt
                          ? ` · Vigência: ${popup.startsAt || '…'} → ${popup.endsAt || '…'}`
                          : ' · Sem datas'}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActive(popup)}
                      >
                        <Power className="mr-1 h-3.5 w-3.5" />
                        {popup.active ? 'Desativar' : 'Ativar'}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(popup)}
                      >
                        <Pencil className="mr-1 h-3.5 w-3.5" />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => remove(popup.id)}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Excluir
                      </Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
