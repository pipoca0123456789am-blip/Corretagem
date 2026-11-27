'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { Button } from '@/components/design-system/buttons/button'
import {
  dismissPopup,
  fetchActivePopupForClient,
  getDismissedPopupIds,
  type AdminPopup,
} from '@/lib/admin-popups-data'

/**
 * Exibe pop-up ativo criado no admin (Postgres).
 * Mobile: quase tela cheia. Desktop: modal centralizado.
 * Dismissal por id fica no dispositivo (localStorage).
 */
export function ClientPlatformPopup({ realtorSlug }: { realtorSlug: string }) {
  const [popup, setPopup] = useState<AdminPopup | null>(null)
  const [open, setOpen] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const active = await fetchActivePopupForClient(realtorSlug)
      if (cancelled) return
      if (!active) {
        setPopup(null)
        setOpen(false)
        return
      }
      const dismissed = getDismissedPopupIds()
      if (dismissed.includes(active.id)) {
        setPopup(null)
        setOpen(false)
        return
      }
      setPopup(active)
      setOpen(true)
    })()
    return () => {
      cancelled = true
    }
  }, [realtorSlug])

  if (!popup || !open) return null

  const close = () => {
    dismissPopup(popup.id)
    setOpen(false)
  }

  const hasCta = Boolean(popup.ctaLabel && popup.ctaUrl)
  const motionClass = reduceMotion ? '' : 'animate-in fade-in zoom-in-95 duration-200'

  return (
    <div
      className="fixed inset-0 z-[60] flex items-stretch justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ih-platform-popup-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label="Fechar aviso"
        onClick={close}
      />
      <div
        className={`relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden border border-border bg-card shadow-xl sm:h-auto sm:max-h-[min(90vh,640px)] sm:rounded-2xl ${motionClass}`}
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-border bg-[color:var(--brand-navy)] px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--brand-cyan)]">
              Aviso da plataforma
            </p>
            <h2
              id="ih-platform-popup-title"
              className="mt-1 break-words text-lg font-semibold leading-snug text-white sm:text-xl"
            >
              {popup.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
            {popup.message}
          </p>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={close}>
            Entendi
          </Button>
          {hasCta ? (
            <Link
              href={popup.ctaUrl}
              target={popup.ctaUrl.startsWith('http') ? '_blank' : undefined}
              rel={popup.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="w-full sm:w-auto"
              onClick={close}
            >
              <Button type="button" className="w-full bg-[color:var(--brand-cyan-deep)] hover:bg-[color:var(--brand-cyan)]">
                {popup.ctaLabel}
              </Button>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Preview estático para o painel admin (desktop ou mobile). */
export function PopupPreviewFrame({
  title,
  message,
  ctaLabel,
  mode,
}: {
  title: string
  message: string
  ctaLabel?: string
  mode: 'desktop' | 'mobile'
}) {
  const frame =
    mode === 'mobile'
      ? 'mx-auto w-full max-w-[280px] rounded-[1.5rem] border-4 border-slate-700 p-2'
      : 'w-full rounded-xl border border-border p-3'

  return (
    <div className={frame}>
      <div
        className={`overflow-hidden rounded-xl border border-border bg-card shadow-sm ${
          mode === 'mobile' ? 'min-h-[360px]' : 'min-h-[200px]'
        }`}
      >
        <div className="border-b border-border bg-[color:var(--brand-navy)] px-3 py-3">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-[color:var(--brand-cyan)]">
            Aviso da plataforma
          </p>
          <p className="mt-1 break-words text-sm font-semibold leading-snug text-white">
            {title || 'Título do pop-up'}
          </p>
        </div>
        <div className="px-3 py-3">
          <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground">
            {message || 'Mensagem que o cliente verá…'}
          </p>
        </div>
        <div className="flex flex-col gap-2 border-t border-border px-3 py-3">
          <div className="rounded-md border border-border px-3 py-2 text-center text-xs text-muted-foreground">
            Entendi
          </div>
          {ctaLabel ? (
            <div className="rounded-md bg-[color:var(--brand-cyan-deep)] px-3 py-2 text-center text-xs font-medium text-white">
              {ctaLabel}
            </div>
          ) : null}
        </div>
      </div>
      <p className="mt-2 text-center text-[10px] uppercase tracking-wide text-muted-foreground">
        Prévia {mode === 'mobile' ? 'celular' : 'desktop'}
      </p>
    </div>
  )
}
