'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Select } from '@/components/design-system/forms/select'
import { Alert } from '@/components/design-system/feedback/alert'
import { Badge } from '@/components/design-system/feedback/badge'
import { getAppSession, getUserEmail, getUserName } from '@/lib/auth'
import {
  BRAZIL_UFS,
  fetchRealtorStatus,
  idDocumentTypeLabels,
  isCreciFormatValid,
  MAX_DOCUMENT_BYTES,
  submitRealtorVerificationApi,
  uploadDocumentFile,
  type IdDocumentType,
} from '@/lib/realtor-verification-data'

const steps = [
  { id: 1, title: 'Dados pessoais', description: 'Como você aparece na plataforma' },
  { id: 2, title: 'CRECI', description: 'Registro profissional obrigatório' },
  { id: 3, title: 'Documento com foto', description: 'RG ou CNH para verificação' },
  { id: 4, title: 'Confirmação', description: 'Revise e envie para aprovação' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [rejectionNote, setRejectionNote] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    creci: '',
    creciUf: 'SP',
    idDocumentType: 'cnh' as IdDocumentType,
    documentFrontDataUrl: '',
    documentFrontFileName: '',
    documentBackDataUrl: '',
    documentBackFileName: '',
  })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const session = getAppSession()
      const status = await fetchRealtorStatus()
      if (cancelled) return

      if (!status.ok || !status.termsAccepted) {
        if (session?.role !== 'assistente') {
          router.replace('/onboarding/termos')
          return
        }
      }

      const gate = status.accessGate
      if (gate === 'approved') {
        router.replace('/dashboard')
        return
      }
      if (gate === 'pending_approval') {
        router.replace('/onboarding/aguardando')
        return
      }

      const existing = status.verification
      if (existing?.status === 'rejected') {
        setRejectionNote(
          existing.adminNote || 'Documentação recusada. Corrija e envie novamente.'
        )
      }
      const name = getUserName() || existing?.fullName || ''
      setFormData((prev) => ({
        ...prev,
        fullName: existing?.fullName || name,
        phone: existing?.phone || prev.phone,
        creci: existing?.creci || prev.creci,
        creciUf: existing?.creciUf || prev.creciUf,
        idDocumentType: existing?.idDocumentType || prev.idDocumentType,
        documentFrontDataUrl: existing?.documentFrontDataUrl || '',
        documentFrontFileName: existing?.documentFrontFileName || '',
        documentBackDataUrl: existing?.documentBackDataUrl || '',
        documentBackFileName: existing?.documentBackFileName || '',
      }))
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [router])

  const validateStep = (): boolean => {
    setError('')
    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        setError('Informe seu nome completo.')
        return false
      }
      if (!formData.phone.trim()) {
        setError('Informe um telefone para contato.')
        return false
      }
    }
    if (currentStep === 2) {
      if (!isCreciFormatValid(formData.creci)) {
        setError('CRECI inválido. Use 4–8 dígitos, com F ou J opcional (ex.: 123456-F).')
        return false
      }
      if (!formData.creciUf) {
        setError('Selecione a UF do CRECI.')
        return false
      }
    }
    if (currentStep === 3) {
      if (!formData.documentFrontDataUrl) {
        setError('Envie a foto da frente do documento com foto (obrigatório).')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateStep()) return
    if (currentStep < steps.length) setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    setError('')
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleFrontUpload = async (file: File | undefined) => {
    setError('')
    if (!file) return
    const result = await uploadDocumentFile(file, 'front')
    if (!result.ok) {
      setError(result.error)
      return
    }
    setFormData((prev) => ({
      ...prev,
      documentFrontDataUrl: result.url,
      documentFrontFileName: result.fileName,
    }))
  }

  const handleBackUpload = async (file: File | undefined) => {
    setError('')
    if (!file) {
      setFormData((prev) => ({
        ...prev,
        documentBackDataUrl: '',
        documentBackFileName: '',
      }))
      return
    }
    const result = await uploadDocumentFile(file, 'back')
    if (!result.ok) {
      setError(result.error)
      return
    }
    setFormData((prev) => ({
      ...prev,
      documentBackDataUrl: result.url,
      documentBackFileName: result.fileName,
    }))
  }

  const handleSubmit = async () => {
    if (!validateStep()) return
    setLoading(true)
    setError('')
    try {
      const session = getAppSession()
      const email = session?.email || getUserEmail()
      if (!email || !session) {
        setError('Sessão expirada. Faça login novamente.')
        return
      }
      const result = await submitRealtorVerificationApi({
        fullName: formData.fullName,
        phone: formData.phone,
        creci: formData.creci,
        creciUf: formData.creciUf,
        idDocumentType: formData.idDocumentType,
        documentFrontDataUrl: formData.documentFrontDataUrl,
        documentBackDataUrl: formData.documentBackDataUrl || null,
        documentFrontFileName: formData.documentFrontFileName,
        documentBackFileName: formData.documentBackFileName || null,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      router.push('/onboarding/aguardando')
    } finally {
      setLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <p className="text-sm text-muted-foreground">Carregando onboarding…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <img src="/logo.png" alt="Imovix" className="mb-4 h-12 w-auto rounded-xl" />
          <h1 className="mb-2 text-2xl font-bold text-foreground md:text-3xl">
            Verificação profissional
          </h1>
          <p className="text-muted-foreground">
            Termo aceito. Agora informe o CRECI e um documento com foto. Após o envio, o admin
            precisa aprovar para liberar o painel.
          </p>
        </div>

        <div className="mb-6">
          <div className="mb-4 flex gap-1 sm:gap-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`h-1.5 flex-1 rounded-full ${
                  currentStep >= step.id ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
          <div className="text-center">
            <h2 className="text-lg font-bold text-foreground md:text-xl">
              {steps[currentStep - 1].title}
            </h2>
            <p className="text-sm text-muted-foreground">{steps[currentStep - 1].description}</p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm md:p-8">
          {rejectionNote ? (
            <Alert
              variant="warning"
              title="Verificação recusada"
              description={rejectionNote}
              className="mb-4"
            />
          ) : null}
          {error ? (
            <Alert variant="destructive" title="Atenção" description={error} className="mb-4" />
          ) : null}

          {currentStep === 1 && (
            <div className="space-y-4">
              <Input
                label="Nome completo"
                placeholder="João Silva"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
              <Input
                label="Telefone / WhatsApp"
                placeholder="(11) 99999-9999"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <Alert
                variant="info"
                description="O CRECI é obrigatório para atuar como corretor na Imovix. Validamos apenas o formato (sem consulta ao conselho no modo demo)."
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Input
                    label="Número do CRECI"
                    placeholder="123456-F"
                    value={formData.creci}
                    onChange={(e) => setFormData({ ...formData, creci: e.target.value })}
                  />
                </div>
                <Select
                  label="UF"
                  value={formData.creciUf}
                  onChange={(e) => setFormData({ ...formData, creciUf: e.target.value })}
                  options={BRAZIL_UFS.map((uf) => ({ value: uf, label: uf }))}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Formato: 4 a 8 dígitos, com F (pessoa física) ou J (jurídica) opcional.
              </p>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">Tipo de documento</p>
                <div className="flex flex-wrap gap-3">
                  {(['rg', 'cnh'] as IdDocumentType[]).map((type) => (
                    <label
                      key={type}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
                        formData.idDocumentType === type
                          ? 'border-primary bg-primary/5 text-foreground'
                          : 'border-border text-muted-foreground'
                      }`}
                    >
                      <input
                        type="radio"
                        name="idDocumentType"
                        value={type}
                        checked={formData.idDocumentType === type}
                        onChange={() => setFormData({ ...formData, idDocumentType: type })}
                        className="h-4 w-4"
                      />
                      {idDocumentTypeLabels[type]}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Frente do documento <span className="text-destructive">*</span>
                </label>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFrontUpload(e.target.files?.[0])}
                />
                {formData.documentFrontDataUrl ? (
                  <div className="mt-3 overflow-hidden rounded-lg border border-border">
                    <img
                      src={formData.documentFrontDataUrl}
                      alt="Frente do documento"
                      className="max-h-48 w-full object-contain bg-muted"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                    <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                      {formData.documentFrontFileName}
                    </p>
                  </div>
                ) : null}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Verso do documento <span className="text-muted-foreground">(opcional)</span>
                </label>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleBackUpload(e.target.files?.[0])}
                />
                {formData.documentBackDataUrl ? (
                  <div className="mt-3 overflow-hidden rounded-lg border border-border">
                    <img
                      src={formData.documentBackDataUrl}
                      alt="Verso do documento"
                      className="max-h-48 w-full object-contain bg-muted"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                    <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                      {formData.documentBackFileName}
                    </p>
                  </div>
                ) : null}
              </div>

              <p className="text-xs text-muted-foreground">
                As imagens são enviadas de forma segura para o armazenamento da plataforma. Máx.{' '}
                {Math.round(MAX_DOCUMENT_BYTES / 1_000_000)} MB por arquivo.
              </p>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <Alert
                variant="warning"
                title="Revise com cuidado"
                description="Ao enviar, sua conta ficará aguardando aprovação. Você não terá acesso completo ao painel até o admin aprovar."
              />
              <dl className="space-y-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Nome</dt>
                  <dd className="max-w-full break-words font-medium text-foreground">
                    {formData.fullName}
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Telefone</dt>
                  <dd className="font-medium text-foreground">{formData.phone}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">CRECI</dt>
                  <dd className="font-medium text-foreground">
                    {formData.creciUf}-{formData.creci}
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Documento</dt>
                  <dd>
                    <Badge variant="secondary">
                      {idDocumentTypeLabels[formData.idDocumentType]}
                    </Badge>
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Arquivos</dt>
                  <dd className="max-w-[60%] truncate text-right text-foreground">
                    {formData.documentFrontFileName}
                    {formData.documentBackFileName
                      ? ` · ${formData.documentBackFileName}`
                      : ''}
                  </dd>
                </div>
              </dl>
              {formData.documentFrontDataUrl ? (
                <img
                  src={formData.documentFrontDataUrl}
                  alt="Prévia do documento"
                  className="max-h-40 w-full rounded-lg border border-border object-contain bg-muted"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : null}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-between gap-3">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1 || loading}
          >
            Anterior
          </Button>

          {currentStep < steps.length ? (
            <Button variant="primary" onClick={handleNext} disabled={loading}>
              Próximo
            </Button>
          ) : (
            <Button variant="primary" onClick={() => void handleSubmit()} disabled={loading}>
              {loading ? 'Enviando…' : 'Enviar para aprovação'}
            </Button>
          )}
        </div>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Passo {currentStep} de {steps.length}
        </p>
      </div>
    </div>
  )
}
