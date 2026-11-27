'use client'

import { useState } from 'react'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Textarea } from '@/components/design-system/forms/textarea'
import { Select } from '@/components/design-system/forms/select'
import { Alert } from '@/components/design-system/feedback/alert'
import { AdminPopupsPanel } from '@/components/admin/popups-panel'

type Tab = 'popups' | 'avisos'

export default function CommunicationPage() {
  const [tab, setTab] = useState<Tab>('popups')
  const [sent, setSent] = useState(false)

  return (
    <div className="min-w-0">
      <Breadcrumbs items={[{ label: 'Admin', href: '/paineladmin' }, { label: 'Comunicação' }]} />
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-foreground md:text-3xl">Comunicação</h1>
          <p className="mt-1 break-words text-sm text-muted-foreground">
            Pop-ups para clientes (desktop e celular) e avisos simulados para corretores.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Seções de comunicação"
          className="flex min-w-0 flex-wrap gap-1 rounded-xl border border-border bg-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'popups'}
            onClick={() => setTab('popups')}
            className={`min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:px-4 ${
              tab === 'popups'
                ? 'bg-[color:var(--brand-navy)] text-white'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            Pop-ups (clientes)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'avisos'}
            onClick={() => setTab('avisos')}
            className={`min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:px-4 ${
              tab === 'avisos'
                ? 'bg-[color:var(--brand-navy)] text-white'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            Avisos (corretores)
          </button>
        </div>

        {tab === 'popups' ? (
          <AdminPopupsPanel />
        ) : (
          <div className="mx-auto max-w-2xl space-y-4">
            {sent ? (
              <Alert
                variant="success"
                description="Comunicado registrado visualmente. Sem envio real de e-mail/push."
              />
            ) : null}
            <form
              className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5"
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
            >
              <Select
                label="Público"
                options={[
                  { value: 'todos', label: 'Todos os corretores' },
                  { value: 'profissional', label: 'Plano Profissional' },
                  { value: 'premium', label: 'Plano Premium' },
                ]}
                defaultValue="todos"
              />
              <Input label="Assunto" placeholder="Manutenção programada" required />
              <Textarea label="Mensagem" rows={5} placeholder="Escreva o aviso..." required />
              <Button type="submit">Publicar aviso (simulado)</Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
