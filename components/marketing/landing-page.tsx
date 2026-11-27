'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Globe2,
  Lock,
  Menu,
  Sparkles,
  X,
} from 'lucide-react'
import { Button } from '@/components/design-system/buttons/button'
import { Badge } from '@/components/design-system/feedback/badge'
import { PLAN_PRICES_PROVISIONAL, formatCurrency, loadPlans } from '@/lib/phase14-data'
import { PROFESSIONAL_PAGE_PRICE } from '@/lib/phase12-data'
import { AI_INTEGRATION_PRICE } from '@/lib/phase13-data'
import {
  AiConversationPreview,
  ClientPortalPreview,
  CrmPreview,
  HeroComposition,
  IMG,
  IsolationPreview,
  JourneyTimeline,
  PropertiesPreview,
  TemplatePreviewCard,
  WebsitePreview,
} from '@/components/marketing/landing-mockups'

const faqs = [
  {
    q: 'Para quem é o Imovix?',
    a: 'Para corretores autônomos, equipes e pequenas imobiliárias que querem centralizar imóveis, clientes e presença digital, sem misturar carteira com outro corretor.',
  },
  {
    q: 'O Meu Site está incluído?',
    a: 'Sim. Todo corretor com plano ativo recebe automaticamente uma vitrine própria com imóveis, captação e integração ao CRM.',
  },
  {
    q: 'Posso usar meu próprio domínio?',
    a: 'Sim. Conecte um domínio existente ou pesquise um novo. Valores variam por extensão, a partir de R$ 69,90/ano.',
  },
  {
    q: 'Minha carteira fica isolada?',
    a: 'Sim. Imóveis, clientes, leads, conversas e IA ficam separados por corretor. Sem vitrine compartilhada.',
  },
  {
    q: 'Existe aplicativo?',
    a: 'Sim. A plataforma é responsiva e há PWA exclusiva para corretores no celular.',
  },
  {
    q: 'Posso ter equipe?',
    a: 'Sim. Profissional e Premium permitem mais usuários. Premium inclui cargos e permissões.',
  },
  {
    q: 'Como funciona a IA?',
    a: 'Cada corretor pode ter um agente vinculado só à própria carteira: qualificação, sugestão de imóveis, agendamento e transferência humana.',
  },
  {
    q: 'Qual diferença entre Meu Site e Template?',
    a: 'Meu Site é o modelo padrão incluso. Template Profissional (R$ 97 / 2 meses) oferece layouts da galeria. Página Premium (R$ 497) é produção sob medida.',
  },
  {
    q: 'Posso mudar de plano?',
    a: 'Sim. Upgrade ou downgrade conforme a operação. Em downgrade há período de adequação para limites.',
  },
  {
    q: 'Meus dados são apagados se eu cancelar?',
    a: 'Não apagamos automaticamente sua operação. Em downgrade ou cancelamento, dados permanecem sujeitos às regras de retenção e adequação do plano.',
  },
]

const planCopy: Record<string, { pitch: string; cta: string; bullets: string[] }> = {
  essencial: {
    pitch: 'Para sair da planilha e ter operação limpa.',
    cta: 'Começar com o Essencial',
    bullets: [
      'Até 30 imóveis',
      '1 usuário',
      'Meu Site incluído',
      'CRM básico',
      'Agenda e área do cliente',
      'Acesso pelo celular',
    ],
  },
  profissional: {
    pitch: 'Para quem já vende e precisa de ritmo comercial.',
    cta: 'Escolher Profissional',
    bullets: [
      'Até 150 imóveis',
      '3 usuários',
      'CRM completo',
      'Propostas e negociações',
      'Financeiro e comissões',
      'IA disponível como add-on',
    ],
  },
  premium: {
    pitch: 'Para equipes que precisam de controle sem misturar carteiras.',
    cta: 'Escolher Premium',
    bullets: [
      'Até 500 imóveis',
      '10 usuários',
      'Gestão de equipe',
      'Relatórios avançados',
      'Domínio elegível',
      'Suporte dedicado',
    ],
  },
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [compareOpen, setCompareOpen] = useState(false)
  const plans = loadPlans().filter((p) => p.active)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const nav = [
    { href: '#produto', label: 'Produto' },
    { href: '/demonstracao', label: 'Demonstração' },
    { href: '#meu-site', label: 'Meu Site' },
    { href: '#planos', label: 'Planos' },
    { href: '#equipes', label: 'Equipes' },
  ]

  return (
    <div className="landing-page min-h-screen overflow-x-hidden antialiased">
      <header
        className={`sticky top-0 z-50 border-b transition-all ${
          scrolled
            ? 'border-stone-200/90 bg-white/95 shadow-sm backdrop-blur'
            : 'border-transparent bg-[#F0F4F9]/88 backdrop-blur'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Imovix. Sua imobiliária em movimento."
              className="h-10 w-auto rounded-lg shadow-sm"
            />
          </Link>
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-stone-600 transition hover:text-stone-900"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link href="/login">
              <Button variant="outline" size="sm" className="border-stone-300 bg-white text-stone-800">
                Entrar
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-[#3B82F6] hover:bg-[#1D4ED8]">
                Começar grátis
              </Button>
            </Link>
          </div>
          <button
            type="button"
            className="rounded-lg border border-stone-200 bg-white p-2 lg:hidden"
            aria-label="Menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen ? (
          <div className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-3">
              {nav.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="text-sm text-stone-700">
                  {item.label}
                </a>
              ))}
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full border-stone-300">
                  Entrar
                </Button>
              </Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)}>
                <Button className="w-full bg-[#3B82F6]">Começar grátis</Button>
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-stone-200/50">
        <div className="landing-atmosphere" aria-hidden>
          <div className="landing-atmosphere-wash" />
          <div className="landing-atmosphere-lines" />
          <div className="landing-atmosphere-grid" />
          <div className="landing-atmosphere-photo" />
        </div>
        <div className="relative mx-auto grid max-w-6xl min-w-0 items-center gap-10 px-4 py-14 md:grid-cols-2 md:gap-12 md:px-6 md:py-20 lg:py-24">
          <div className="landing-fade-up min-w-0">
            <p className="landing-hero-brand break-words font-display text-4xl font-bold tracking-tight text-[#0B1B32] sm:text-6xl md:text-7xl">
              Imovi<span className="text-[#06B6D4]">x</span>
            </p>
            <h1 className="mt-4 max-w-lg break-words font-display text-xl font-semibold leading-snug tracking-tight text-[#0B1B32] sm:text-2xl md:text-3xl lg:text-[2.15rem]">
              Sua imobiliária em movimento.
            </h1>
            <p className="mt-5 max-w-md break-words text-base leading-relaxed text-stone-600 md:text-lg">
              Imóveis, leads, visitas e Meu Site na mesma operação, feita para o dia a dia do corretor,
              com carteira isolada.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#0B1B32]">
              Seus clientes não ficam na vitrine de ninguém.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup">
                <Button size="lg" className="w-full bg-[#3B82F6] hover:bg-[#1D4ED8] sm:w-auto">
                  Começar grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/demonstracao">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-stone-300 bg-white/80 text-stone-800 sm:w-auto"
                >
                  Ver demonstração
                </Button>
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
              {['Meu Site incluso', 'CRM do corretor', 'Carteira isolada'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#3B82F6]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="landing-fade-up-delay pb-10 sm:pb-8">
            <HeroComposition />
          </div>
        </div>
      </section>

      {/* TRANSFORMAÇÃO */}
      <section id="produto" className="relative border-b border-stone-200/60 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="font-display max-w-2xl break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
            WhatsApp, planilha e portal. E o lead some no meio.
          </h2>
          <p className="mt-4 max-w-xl text-stone-600">
            O Imovix junta a operação numa só rotina, do cadastro do imóvel ao fechamento.
          </p>
          <div className="mt-10 grid items-stretch gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-6">
            <div className="bg-[#F3F6FB] px-5 py-6 md:px-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Hoje</p>
              <div className="flex flex-wrap gap-2">
                {['WhatsApp', 'Planilha', 'Agenda', 'Arquivos', 'Portais'].map((item) => (
                  <span key={item} className="bg-white px-3 py-2 text-sm text-stone-600 shadow-sm">
                    {item}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-sm text-stone-500">Ferramentas soltas. Follow-up esquecido.</p>
            </div>
            <div className="flex items-center justify-center">
              <ArrowRight className="h-5 w-5 text-[#3B82F6]" />
            </div>
            <div className="bg-[#0B1B32] px-5 py-6 text-white md:px-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#06B6D4]">Com Imovix</p>
              <div className="flex flex-wrap gap-2">
                {['Imóveis', 'Clientes', 'CRM', 'Agenda', 'Meu Site'].map((item) => (
                  <span key={item} className="bg-white/10 px-3 py-2 text-sm font-medium text-white">
                    {item}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-sm text-stone-300">Uma operação. Uma carteira. Seu nome.</p>
            </div>
          </div>
        </div>
      </section>

      {/* IMÓVEIS */}
      <section id="recursos" className="border-b border-stone-200/70 bg-[#F3F6FB] py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">Imóveis</p>
            <h2 className="font-display mt-2 break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
              Cadastre uma vez. Apresente onde precisar.
            </h2>
            <p className="mt-4 text-stone-600">
              Fotos, valores e status ficam na mesma ficha e alimentam o Meu Site sem retrabalho.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-stone-700">
              {['Ficha completa com fotos reais', 'Publicação sob o seu controle', 'Link pronto para compartilhar'].map(
                (i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                    {i}
                  </li>
                )
              )}
            </ul>
          </div>
          <PropertiesPreview />
        </div>
      </section>

      {/* CRM + JORNADA */}
      <section className="border-b border-stone-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="md:order-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">CRM</p>
              <h2 className="font-display mt-2 break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
                Você sabe a próxima ação de cada cliente.
              </h2>
              <p className="mt-4 text-stone-600">
                Do primeiro contato ao fechamento, com etapa clara e carteira só sua, sem disputa
                por lead dentro da plataforma.
              </p>
            </div>
            <div className="md:order-1">
              <CrmPreview />
            </div>
          </div>
          <div className="mt-14">
            <p className="mb-6 text-center text-sm font-semibold text-stone-500">A jornada na prática</p>
            <JourneyTimeline />
          </div>
        </div>
      </section>

      {/* MEU SITE */}
      <section id="meu-site" className="relative overflow-hidden border-b border-stone-200/70 bg-[#0B1B32] py-16 text-white md:py-20">
        <div className="landing-atmosphere landing-atmosphere--dark" aria-hidden>
          <div className="landing-atmosphere-lines opacity-50" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#06B6D4]">Meu Site</p>
            <h2 className="font-display mt-2 break-words text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              Sua vitrine. Seu link. Seus imóveis.
            </h2>
            <p className="mt-4 text-stone-300">
              Todo corretor no Imovix ganha um site próprio para captar e atender, já ligado ao CRM.
            </p>
          </div>
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <WebsitePreview />
            <div className="space-y-5">
              <ul className="space-y-3 text-sm text-stone-200">
                {[
                  'Link exclusivo com o seu nome',
                  'Imóveis publicados automaticamente',
                  'Formulário de captação no CRM',
                  'WhatsApp na vitrine',
                  'Área do cliente vinculada a você',
                ].map((i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#06B6D4]" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 font-mono text-sm text-[#06B6D4]">
                imovix.com.br/joao-silva
              </p>
              <Link href="/signup">
                <Button className="bg-[#3B82F6] hover:bg-[#1D4ED8]">
                  Ativar Meu Site
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ÁREA DO CLIENTE */}
      <section className="border-b border-stone-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
          <div>
            <h2 className="font-display break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
              O cliente acompanha e continua sendo seu.
            </h2>
            <p className="mt-4 text-stone-600">
              Portal privado com imóveis recomendados, favoritos, visitas, propostas e documentos.
              Sempre com o corretor responsável.
            </p>
          </div>
          <ClientPortalPreview />
        </div>
      </section>

      {/* IA */}
      <section className="border-b border-stone-200/70 bg-[#F3F6FB] py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">IA + WhatsApp</p>
            <h2 className="font-display mt-2 break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
              Em visita? O atendimento não para.
            </h2>
            <p className="mt-4 text-stone-600">
              Qualificação, sugestão de imóveis, agendamento e passagem humana, sempre na sua
              carteira, nunca na de outro corretor.
            </p>
            <ul className="mt-6 grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
              {['Qualificação', 'Recomendação', 'Agendamento', 'Follow-up', 'Transferência humana'].map((i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#3B82F6]" />
                  {i}
                </li>
              ))}
            </ul>
            <a href="#servicos" className="mt-7 inline-block">
              <Button className="bg-[#3B82F6] hover:bg-[#1D4ED8]">Ver add-on de IA</Button>
            </a>
          </div>
          <AiConversationPreview />
        </div>
      </section>

      {/* ISOLAMENTO */}
      <section className="border-b border-stone-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-xl text-center">
            <Lock className="mx-auto h-6 w-6 text-[#3B82F6]" />
            <h2 className="font-display mt-3 break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
              Carteira isolada. Ponto.
            </h2>
            <p className="mt-3 text-stone-600">
              Imóveis, leads, conversas e IA ficam separados por corretor. Sem marketplace interno
              disputando o seu cliente.
            </p>
          </div>
          <div className="mt-10">
            <IsolationPreview />
          </div>
        </div>
      </section>

      {/* TEMPLATES */}
      <section id="templates" className="border-b border-stone-200/70 bg-[#F3F6FB] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
                Quer um visual além do padrão?
              </h2>
              <p className="mt-3 text-stone-600">
                Templates da galeria sobre o Meu Site. Mesmo CRM, apresentação mais alinhada à sua marca.
              </p>
              <p className="mt-3 text-sm font-semibold text-[#0B1B32]">R$ 97 / 2 meses</p>
            </div>
            <Link href="/signup">
              <Button className="bg-[#3B82F6]">Ver templates</Button>
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <TemplatePreviewCard name="Modern" style="Contemporâneo" image={IMG.cover} />
            <TemplatePreviewCard name="Luxury" style="Alto padrão" image={IMG.apt3} />
            <TemplatePreviewCard name="Minimal" style="Clean" image={IMG.interior} />
          </div>
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="border-b border-stone-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl md:text-4xl">
              Escolha pelo tamanho da sua operação.
            </h2>
            <p className="mt-3 text-stone-600">
              Comece sozinho. Cresça com equipe, sem misturar carteiras.
            </p>
            {PLAN_PRICES_PROVISIONAL ? (
              <Badge className="mt-3" variant="info">
                Preço provisório
              </Badge>
            ) : null}
          </div>
          <div id="equipes" className="mt-10 grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => {
              const copy = planCopy[plan.id] || {
                pitch: plan.tagline,
                cta: 'Criar conta',
                bullets: plan.highlights,
              }
              const featured = Boolean(plan.recommended || plan.popular)
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col border bg-white p-6 ${
                    featured
                      ? 'border-[#3B82F6] shadow-[0_12px_40px_-24px_rgba(11,27,50,0.35)] lg:-mt-1 lg:pb-7 lg:pt-7'
                      : 'border-stone-200'
                  }`}
                >
                  {featured ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-[#3B82F6] px-3 py-1 text-[11px] font-semibold text-white">
                        Mais escolhido
                      </span>
                    </div>
                  ) : null}
                  <h3 className="text-xl font-bold text-[#0B1B32]">{plan.name.replace('Plano ', '')}</h3>
                  <p className="mt-2 text-sm text-stone-600">{copy.pitch}</p>
                  <p className="mt-5 text-3xl font-bold text-[#0B1B32]">
                    {formatCurrency(plan.monthlyPrice)}
                    <span className="text-base font-normal text-stone-500">/mês</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-stone-600">
                    {copy.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-6 block">
                    <Button
                      className={`w-full ${featured ? 'bg-[#3B82F6] hover:bg-[#1D4ED8]' : ''}`}
                      variant={featured ? 'primary' : 'outline'}
                    >
                      {copy.cta}
                    </Button>
                  </Link>
                </div>
              )
            })}
          </div>
          <div className="mt-8 text-center">
            <button
              type="button"
              className="text-sm font-medium text-[#3B82F6] hover:underline"
              onClick={() => setCompareOpen((v) => !v)}
            >
              Comparar todos os recursos
              <ChevronDown className={`ml-1 inline h-4 w-4 transition ${compareOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
          {compareOpen ? (
            <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-stone-50 text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Recurso</th>
                    {plans.map((p) => (
                      <th key={p.id} className="px-4 py-3 font-medium">
                        {p.name.replace('Plano ', '')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Imóveis', values: ['30', '150', '500'] },
                    { label: 'Usuários', values: ['1', '3', '10'] },
                    { label: 'Meu Site', values: ['Sim', 'Sim', 'Sim'] },
                    { label: 'CRM', values: ['Básico', 'Completo', 'Completo'] },
                    { label: 'Financeiro', values: ['Não', 'Sim', 'Sim'] },
                    { label: 'Equipe', values: ['Não', 'Não', 'Sim'] },
                    { label: 'IA', values: ['Não', 'Add-on', 'Add-on'] },
                  ].map((row) => (
                    <tr key={row.label} className="border-t border-stone-100">
                      <td className="px-4 py-3 font-medium text-stone-800">{row.label}</td>
                      {row.values.map((v, i) => (
                        <td key={`${row.label}-${i}`} className="px-4 py-3 text-stone-600">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </section>

      {/* SERVIÇOS */}
      <section id="servicos" className="border-b border-stone-200/70 bg-[#F3F6FB] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="font-display break-words text-2xl font-bold tracking-tight text-[#0B1B32] sm:text-3xl">
            Complementos quando a operação pedir.
          </h2>
          <p className="mt-2 text-stone-600">Separados do plano mensal. Você ativa só o que usa.</p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: 'Template profissional',
                price: 'R$ 97 / 2 meses',
                text: 'Layouts da galeria com imóveis automáticos.',
                cta: 'Ver templates',
              },
              {
                icon: Globe2,
                title: 'Página Premium',
                price: formatCurrency(PROFESSIONAL_PAGE_PRICE),
                text: 'Design exclusivo com produção acompanhada.',
                cta: 'Solicitar',
              },
              {
                icon: Globe2,
                title: 'Domínio',
                price: 'A partir de R$ 69,90/ano',
                text: 'Conecte ou pesquise um domínio próprio.',
                cta: 'Consultar',
              },
              {
                icon: Sparkles,
                title: 'IA + WhatsApp',
                price: `A partir de ${formatCurrency(AI_INTEGRATION_PRICE)}`,
                text: 'Agente isolado da sua carteira.',
                cta: 'Conhecer IA',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex flex-col bg-white p-5">
                  <Icon className="mb-3 h-4 w-4 text-[#3B82F6]" />
                  <h3 className="font-bold text-[#0B1B32]">{item.title}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#3B82F6]">{item.price}</p>
                  <p className="mt-2 flex-1 text-sm text-stone-600">{item.text}</p>
                  <Link href="/signup" className="mt-4">
                    <Button variant="outline" size="sm" className="w-full border-stone-300 bg-white">
                      {item.cta}
                    </Button>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-b border-stone-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 className="font-display break-words text-center text-2xl font-bold text-[#0B1B32] sm:text-3xl">Perguntas frequentes</h2>
          <div className="mt-8 space-y-2">
            {faqs.map((item, idx) => {
              const open = faqOpen === idx
              return (
                <div key={item.q} className="rounded-xl border border-stone-200 bg-[#F3F6FB]/60">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                    onClick={() => setFaqOpen(open ? null : idx)}
                  >
                    <span className="font-medium text-[#0B1B32]">{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-stone-400 transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open ? (
                    <p className="border-t border-stone-100 px-4 py-3 text-sm leading-relaxed text-stone-600">
                      {item.a}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden border-b border-stone-200/70 bg-[#0B1B32] py-16 text-white md:py-24">
        <div className="landing-atmosphere landing-atmosphere--dark" aria-hidden>
          <div className="landing-atmosphere-lines opacity-40" />
          <div className="landing-atmosphere-grid opacity-25" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center md:px-6">
          <p className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            Imovi<span className="text-[#06B6D4]">x</span>
          </p>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight md:text-3xl">
            Coloque sua carteira em movimento.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-stone-300">
            Imóveis, clientes, atendimento e Meu Site no mesmo fluxo, com isolamento de verdade.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="w-full bg-[#3B82F6] hover:bg-[#1D4ED8] sm:w-auto">
                Começar grátis
              </Button>
            </Link>
            <a href="#planos">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 sm:w-auto"
              >
                Ver planos
              </Button>
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-stone-300">
            {['Meu Site incluído', 'Acesso no celular', 'Carteira isolada'].map((i) => (
              <li key={i} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#06B6D4]" />
                {i}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5 md:px-6">
          <div className="sm:col-span-2 lg:col-span-1">
            <div>
              <img
                src="/logo.png"
                alt="Imovix"
                className="h-12 w-auto rounded-lg shadow-sm"
              />
              <p className="mt-2 text-sm text-stone-500">Sua imobiliária em movimento.</p>
            </div>
            <p className="mt-3 max-w-xs text-sm text-stone-500">
              Plataforma para corretores, equipes e pequenas imobiliárias, com carteira isolada.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0B1B32]">Produto</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-stone-500">
              <a href="#produto">Plataforma</a>
              <a href="#recursos">Imóveis</a>
              <a href="#meu-site">Meu Site</a>
              <a href="#servicos">IA</a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0B1B32]">Recursos</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-stone-500">
              <a href="#templates">Templates</a>
              <a href="#servicos">Domínio</a>
              <a href="#servicos">Página Premium</a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0B1B32]">Planos</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-stone-500">
              <a href="#planos">Essencial</a>
              <a href="#planos">Profissional</a>
              <a href="#planos">Premium</a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0B1B32]">Empresa</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-stone-500">
              <Link href="/contato">Contato</Link>
              <Link href="/termos">Termos</Link>
              <Link href="/privacidade">Privacidade</Link>
              <Link href="/login">Entrar</Link>
              <Link href="/signup">Cadastro</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-stone-200 px-4 py-4 text-center text-xs text-stone-400">
          © {new Date().getFullYear()} Imovix
        </div>
      </footer>
    </div>
  )
}
