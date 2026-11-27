'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/design-system/buttons/button'
import { Input } from '@/components/design-system/forms/input'
import { Checkbox } from '@/components/design-system/forms/checkbox'
import { Alert } from '@/components/design-system/feedback/alert'
import { Eye, EyeOff } from 'lucide-react'

function LoginForm() {
  const params = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hintAdmin, setHintAdmin] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setHintAdmin(false)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          email,
          password,
          next: params.get('next') || undefined,
        }),
      })
      let data: {
        ok?: boolean
        error?: string
        hintAdmin?: boolean
        redirectTo?: string
      } = {}
      try {
        data = (await res.json()) as typeof data
      } catch {
        setError(
          res.status >= 500
            ? 'Servidor indisponível no momento. Tente de novo em instantes.'
            : 'Resposta inválida do servidor. Tente novamente.'
        )
        return
      }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Não foi possível entrar')
        setHintAdmin(!!data.hintAdmin)
        return
      }
      void rememberMe
      // Hard navigation garante cookie aplicado antes do layout validar /api/auth/me
      window.location.assign(data.redirectTo || '/dashboard')
    } catch {
      setError('Falha de rede. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <div className="mb-8 flex justify-center">
        <img src="/logo.png" alt="Imovix" className="h-16 w-auto rounded-xl shadow-lg" />
      </div>

      <div className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-lg sm:p-8">
        <h1 className="mb-2 break-words text-center text-2xl font-bold text-foreground">Acesso à plataforma</h1>
        <p className="mb-8 break-words text-center text-muted-foreground">
          Entre na sua conta de corretor para gerenciar imóveis, clientes e negociações
        </p>

        {error ? (
          <Alert variant="destructive" title="Não foi possível entrar" description={error} className="mb-6" />
        ) : null}

        {hintAdmin ? (
          <Alert
            variant="info"
            className="mb-6"
            title="Ambiente administrativo"
            description="Contas Super Admin devem usar /admin/login."
          />
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">E-mail</label>
            <Input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Senha</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={rememberMe} onCheckedChange={setRememberMe} />
              <label htmlFor="remember" className="cursor-pointer text-sm text-foreground">
                Lembrar-me
              </label>
            </div>
            <Link href="/esqueci-senha" className="text-sm text-primary hover:text-primary/80">
              Esqueceu a senha?
            </Link>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Não tem uma conta? </span>
            <Link href="/cadastro" className="font-medium text-primary hover:text-primary/80">
              Criar conta
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-center text-sm text-muted-foreground">Carregando…</p>}>
      <LoginForm />
    </Suspense>
  )
}
