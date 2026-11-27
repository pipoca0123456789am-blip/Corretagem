'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/design-system/buttons/button'
import { Modal } from '@/components/design-system/feedback/modal'
import { Progress } from '@/components/design-system/feedback/progress'
import { getAppSession } from '@/lib/auth'
import {
  TOUR_STEPS,
  completeTourAsync,
  setTourStepAsync,
  shouldShowGuidedTourAsync,
  skipTourAsync,
  startOrResumeTourAsync,
} from '@/lib/realtor-tour-data'

type GuidedTourProps = {
  /** Força abertura (ex.: botão no perfil). */
  forceOpen?: boolean
  onClosed?: () => void
}

export function GuidedTour({ forceOpen = false, onClosed }: GuidedTourProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const session = getAppSession()
      if (forceOpen) {
        const progress = await startOrResumeTourAsync()
        if (cancelled) return
        setStep(progress?.currentStep ?? 0)
        setOpen(true)
        return
      }
      const show = await shouldShowGuidedTourAsync(session?.role)
      if (cancelled || !show) return
      const progress = await startOrResumeTourAsync()
      if (cancelled) return
      setStep(progress?.currentStep ?? 0)
      setOpen(true)
    })()
    return () => {
      cancelled = true
    }
  }, [forceOpen])

  if (!open) return null

  const total = TOUR_STEPS.length
  const current = TOUR_STEPS[step] || TOUR_STEPS[0]
  const isLast = step >= total - 1
  const pct = ((step + 1) / total) * 100

  const persistStep = (next: number) => {
    setStep(next)
    void setTourStepAsync(next)
  }

  const finish = (mode: 'complete' | 'skip') => {
    if (mode === 'complete') void completeTourAsync()
    else void skipTourAsync()
    setOpen(false)
    onClosed?.()
  }

  const handleClose = () => {
    finish('skip')
  }

  return (
    <Modal
      isOpen={open}
      onClose={handleClose}
      title={current.title}
      description={`Passo ${step + 1} de ${total}`}
      size="lg"
      footer={
        <>
          <Button variant="tertiary" onClick={() => finish('skip')}>
            Pular tour
          </Button>
          {step > 0 ? (
            <Button variant="outline" onClick={() => persistStep(step - 1)}>
              Anterior
            </Button>
          ) : null}
          {isLast ? (
            <Button variant="primary" onClick={() => finish('complete')}>
              Concluir
            </Button>
          ) : (
            <Button variant="primary" onClick={() => persistStep(step + 1)}>
              Próximo
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <Progress value={pct} max={100} size="sm" showPercentage={false} label="Progresso" />
        <p className="text-sm leading-relaxed text-foreground">{current.body}</p>
        {current.tip ? (
          <p className="text-xs text-muted-foreground">{current.tip}</p>
        ) : null}
        {current.href ? (
          <p className="text-sm">
            <Link href={current.href} className="font-medium text-primary hover:underline">
              Abrir {current.href}
            </Link>
          </p>
        ) : null}
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {TOUR_STEPS.map((s, i) => (
            <li
              key={s.id}
              className={`rounded-md px-2 py-1.5 text-xs ${
                i === step
                  ? 'bg-primary/10 font-medium text-foreground'
                  : i < step
                    ? 'text-muted-foreground line-through'
                    : 'text-muted-foreground'
              }`}
            >
              {i + 1}. {s.title}
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  )
}
