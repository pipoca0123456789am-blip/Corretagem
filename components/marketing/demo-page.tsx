'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Bath,
  BedDouble,
  Calendar,
  Car,
  Check,
  Globe2,
  MapPin,
  Menu,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react'
import { Button } from '@/components/design-system/buttons/button'
import {
  DEMO_BROKER,
  DEMO_LEADS,
  DEMO_LISTINGS,
  DEMO_METRICS,
  DEMO_PLAN_SNAPSHOT,
  DEMO_SHARE,
  DEMO_VISITS,
  type DemoListing,
} from '@/lib/demo-showcase-data'
import { BrowserChrome, WebsitePreview } from '@/components/marketing/landing-mockups'

type DemoTab = 'imoveis' | 'leads' | 'agenda' | 'site' | 'compartilhar'
type PurposeFilter = 'todos' | 'Venda' | 'Aluguel'

const tabs: { id: DemoTab; label: string }[] = [
  { id: 'imoveis', label: 'Imóveis' },
  { id: 'leads', label: 'Leads' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'site', label: 'Meu Site' },
  { id: 'compartilhar', label: 'Compartilhar' },
]

function statusTone(status: DemoListing['status']) {
  if (status === 'Publicado') return 'bg-emerald-50 text-emerald-800'
  if (status === 'Em visita') return 'bg-sky-50 text-sky-800'
  if (status === 'Reservado') return 'bg-amber-50 text-amber-900'
  return 'bg-stone-100 text-stone-600'
}

function ListingCard({
  listing,
  selected,
  onSelect,
}: {
  listing: DemoListing
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition ${
        selected
          ? 'border-[#3B82F6] ring-2 ring-[#3B82F6]/25'
          : 'border-stone-200 hover:border-stone-300 hover:shadow-md'
      }`}
    >
      <div className="relative aspect-[4/3]">
        <img src={listing.image} alt="" className="h-full w-full object-cover" />
        <span
          className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-semibold ${statusTone(listing.status)}`}
        >
          {listing.status}
        </span>
        <span className="absolute right-2 top-2 rounded-md bg-[#0B1B32]/85 px-2 py-0.5 text-[10px] font-medium text-white">
          {listing.purpose}
        </span>
      </div>
      <div className="p-3.5">
        <p className="truncate text-sm font-semibold text-[#0B1B32]">{listing.title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-500">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {listing.neighborhood}, {listing.city}
          </span>
        </p>
        <p className="mt-2 text-base font-bold text-[#3B82F6]">{listing.priceLabel}</p>
        <div className="mt-2 flex flex-wrap gap-2.5 text-[11px] text-stone-500">
          {listing.beds > 0 ? (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5" /> {listing.beds}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Bath className="h-3.5 w-3.5" /> {listing.baths}
          </span>
          <span className="inline-flex items-center gap-1">
            <Car className="h-3.5 w-3.5" /> {listing.parking}
          </span>
          <span>{listing.area} m²</span>
        </div>
      </div>
    </button>
  )
}

function PropertyDetail({ listing }: { listing: DemoListing }) {
  const [photo, setPhoto] = useState(listing.image)

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="grid md:grid-cols-[1.15fr_1fr]">
        <div className="relative min-h-[220px]">
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${statusTone(listing.status)}`}>
              {listing.status}
            </span>
            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
              {listing.type}
            </span>
            <span className="rounded-md bg-[#0B1B32]/90 px-2 py-0.5 text-[11px] font-medium text-white">
              {listing.purpose}
            </span>
          </div>
          <h3 className="mt-3 break-words font-display text-xl font-semibold text-[#0B1B32] md:text-2xl">
            {listing.title}
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            {listing.neighborhood}, {listing.city}
          </p>
          <p className="mt-3 text-2xl font-bold text-[#3B82F6]">{listing.priceLabel}</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-stone-600">
            {listing.beds > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4 text-[#3B82F6]" /> {listing.beds} dorms
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-[#3B82F6]" /> {listing.baths} banheiros
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Car className="h-4 w-4 text-[#3B82F6]" /> {listing.parking} vagas
            </span>
            <span>{listing.area} m²</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-stone-600">{listing.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {listing.highlights.map((h) => (
              <li
                key={h}
                className="rounded-lg border border-stone-200 bg-[#F3F6FB] px-2.5 py-1 text-xs font-medium text-stone-700"
              >
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3 py-2 text-xs font-semibold text-white">
              <MessageCircle className="h-3.5 w-3.5" /> Compartilhar no WhatsApp
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700">
              Publicar no Meu Site
            </span>
          </div>
        </div>
      </div>
      {listing.gallery.length > 1 ? (
        <div className="grid grid-cols-3 gap-px border-t border-stone-100 bg-stone-100">
          {listing.gallery.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setPhoto(src)}
              className={`relative aspect-[16/10] overflow-hidden focus:outline-none ${
                photo === src ? 'ring-2 ring-inset ring-[#3B82F6]' : ''
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function DemoPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [tab, setTab] = useState<DemoTab>('imoveis')
  const [purpose, setPurpose] = useState<PurposeFilter>('todos')
  const [selectedId, setSelectedId] = useState(DEMO_LISTINGS[0]?.id ?? '')

  const filtered = useMemo(() => {
    if (purpose === 'todos') return DEMO_LISTINGS
    return DEMO_LISTINGS.filter((l) => l.purpose === purpose)
  }, [purpose])

  const selected = useMemo(() => {
    const inFilter = filtered.find((l) => l.id === selectedId)
    return inFilter ?? filtered[0] ?? DEMO_LISTINGS[0]
  }, [filtered, selectedId])

  return (
    <div className="landing-page min-h-screen overflow-x-hidden antialiased">
      <header className="sticky top-0 z-50 border-b border-stone-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Imovix. Sua imobiliária em movimento."
              className="h-10 w-auto shrink-0 rounded-lg shadow-sm"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#0B1B32]">
              Imovi<span className="text-[#06B6D4]">x</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-stone-600 md:flex">
            <a href="#experiencia" className="hover:text-[#0B1B32]">
              Experiência
            </a>
            <a href="#porque" className="hover:text-[#0B1B32]">
              Por que assinar
            </a>
            <a href="#planos" className="hover:text-[#0B1B32]">
              Planos
            </a>
            <Link href="/" className="hover:text-[#0B1B32]">
              Página inicial
            </Link>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link href="/login">
              <Button size="sm" variant="outline">
                Entrar
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-[#3B82F6] hover:bg-[#1D4ED8]">
                Começar agora
              </Button>
            </Link>
          </div>
          <button
            type="button"
            className="rounded-lg border border-stone-200 p-2 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen ? (
          <div className="border-t border-stone-100 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm">
              <a href="#experiencia" onClick={() => setMenuOpen(false)}>
                Experiência
              </a>
              <a href="#porque" onClick={() => setMenuOpen(false)}>
                Por que assinar
              </a>
              <a href="#planos" onClick={() => setMenuOpen(false)}>
                Planos
              </a>
              <Link href="/" onClick={() => setMenuOpen(false)}>
                Página inicial
              </Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)}>
                <Button className="w-full bg-[#3B82F6]">Começar agora</Button>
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
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <p className="landing-hero-brand font-display text-5xl font-bold tracking-tight text-[#0B1B32] sm:text-6xl">
            Imovi<span className="text-[#06B6D4]">x</span>
          </p>
          <h1 className="mt-4 max-w-2xl break-words font-display text-2xl font-semibold leading-snug tracking-tight text-[#0B1B32] md:text-3xl lg:text-[2.15rem]">
            Veja a operação do corretor com imóveis reais de demonstração.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 md:text-lg">
            Explore a carteira ilustrativa, leads, agenda, Meu Site e compartilhamento. Tudo o que
            você precisa enxergar antes de assinar.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#experiencia">
              <Button size="lg" className="w-full bg-[#3B82F6] hover:bg-[#1D4ED8] sm:w-auto">
                Explorar demonstração
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
            <Link href="/signup">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-stone-300 bg-white/80 text-stone-800 sm:w-auto"
              >
                Criar minha conta
              </Button>
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
            {[
              `${DEMO_LISTINGS.length} imóveis ilustrativos`,
              'Leads, visitas e compartilhar',
              'Planos com CTA para assinar',
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* MÉTRICAS RÁPIDAS */}
      <section className="border-b border-stone-200/70 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-stone-100 md:grid-cols-4">
          {DEMO_METRICS.map((m) => (
            <div key={m.label} className="bg-white px-4 py-5 text-center md:px-6 md:py-6">
              <p className="font-display text-2xl font-bold text-[#0B1B32] md:text-3xl">{m.value}</p>
              <p className="mt-1 text-xs text-stone-500 md:text-sm">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIÊNCIA INTERATIVA */}
      <section id="experiencia" className="border-b border-stone-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">
              Demonstração interativa
            </p>
            <h2 className="font-display mt-2 break-words text-3xl font-bold tracking-tight text-[#0B1B32] md:text-4xl">
              A carteira que o corretor gerencia no dia a dia.
            </h2>
            <p className="mt-4 text-stone-600">
              Clique nos imóveis, filtre venda ou aluguel e alterne entre leads, agenda, vitrine e
              compartilhamento. Dados fictícios, sensação real.
            </p>
          </div>

          <div className="mt-8 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  tab === t.id
                    ? 'bg-[#0B1B32] text-white'
                    : 'bg-[#F3F6FB] text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {tab === 'imoveis' ? (
              <div className="space-y-8">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'todos', label: 'Todos' },
                      { id: 'Venda', label: 'Venda' },
                      { id: 'Aluguel', label: 'Aluguel' },
                    ] as { id: PurposeFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPurpose(f.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        purpose === f.id
                          ? 'bg-[#3B82F6] text-white'
                          : 'border border-stone-200 bg-white text-stone-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <span className="self-center text-xs text-stone-400">
                    {filtered.length} imóveis
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      selected={listing.id === selected?.id}
                      onSelect={() => setSelectedId(listing.id)}
                    />
                  ))}
                </div>
                {selected ? (
                  <div key={selected.id}>
                    <p className="mb-3 text-sm font-semibold text-stone-500">Detalhe do imóvel</p>
                    <PropertyDetail listing={selected} />
                  </div>
                ) : null}
              </div>
            ) : null}

            {tab === 'leads' ? (
              <BrowserChrome url="app.imovix.store/crm">
                <div className="bg-[#F5F7FB] p-4 md:p-5">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-stone-900">Leads e interessados</p>
                      <p className="text-xs text-stone-500">
                        {DEMO_LEADS.length} oportunidades · carteira isolada do corretor
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white">
                      + Novo lead
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {DEMO_LEADS.map((lead) => (
                      <div
                        key={lead.id}
                        className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-stone-900">{lead.name}</p>
                            {lead.hot ? (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                                Quente
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-stone-500">{lead.interest}</p>
                          <p className="mt-1 text-[11px] text-stone-400">
                            {lead.source} · {lead.when}
                          </p>
                        </div>
                        <span className="self-start rounded-lg bg-[#3B82F6]/10 px-2.5 py-1 text-xs font-semibold text-[#3B82F6]">
                          {lead.stage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </BrowserChrome>
            ) : null}

            {tab === 'agenda' ? (
              <BrowserChrome url="app.imovix.store/agenda">
                <div className="bg-[#F5F7FB] p-4 md:p-5">
                  <div className="mb-4">
                    <p className="text-base font-semibold text-stone-900">Agenda de visitas</p>
                    <p className="text-xs text-stone-500">Hoje · {DEMO_VISITS.length} compromissos</p>
                  </div>
                  <div className="space-y-2.5">
                    {DEMO_VISITS.map((visit) => (
                      <div
                        key={visit.id}
                        className="flex gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm"
                      >
                        <div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-[#0B1B32] text-white">
                          <Calendar className="mb-0.5 h-3.5 w-3.5 text-[#06B6D4]" />
                          <span className="text-xs font-bold">{visit.time}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-stone-900">
                            {visit.property}
                          </p>
                          <p className="text-xs text-stone-500">
                            {visit.client} · {visit.neighborhood}
                          </p>
                          <span
                            className={`mt-1.5 inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
                              visit.status === 'Confirmada'
                                ? 'bg-emerald-50 text-emerald-800'
                                : visit.status === 'Pendente'
                                  ? 'bg-amber-50 text-amber-900'
                                  : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {visit.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </BrowserChrome>
            ) : null}

            {tab === 'site' ? (
              <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <WebsitePreview />
                <div className="rounded-2xl border border-stone-200 bg-[#F3F6FB] p-6">
                  <div className="flex items-center gap-3">
                    <img
                      src={DEMO_BROKER.avatar}
                      alt=""
                      className="h-14 w-14 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#0B1B32]">{DEMO_BROKER.name}</p>
                      <p className="text-xs text-stone-500">{DEMO_BROKER.creci}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-stone-600">
                    Todo corretor ganha uma vitrine própria com imóveis publicados, formulário de
                    captação e WhatsApp. Os leads caem direto no CRM, na sua carteira.
                  </p>
                  <p className="mt-4 inline-flex max-w-full items-center gap-2 overflow-hidden rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono text-sm text-[#3B82F6]">
                    <Globe2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">{DEMO_BROKER.siteUrl}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-stone-700">
                    {[
                      'Imóveis da demonstração já na vitrine',
                      'Captação ligada ao CRM',
                      'Link pronto para compartilhar',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {tab === 'compartilhar' ? (
              <BrowserChrome url="app.imovix.store/meu-site/compartilhar">
                <div className="bg-[#F5F7FB] p-4 md:p-5">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <Share2 className="h-4 w-4 text-[#3B82F6]" />
                    <div>
                      <p className="text-base font-semibold text-stone-900">Compartilhar imóveis</p>
                      <p className="text-xs text-stone-500">
                        Divulgue a ficha com o seu link, sem misturar carteira
                      </p>
                    </div>
                  </div>
                  <div className="mb-4 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm sm:flex">
                    <img
                      src={DEMO_LISTINGS[0].image}
                      alt=""
                      className="h-28 w-full object-cover sm:h-auto sm:w-36"
                    />
                    <div className="p-3.5">
                      <p className="text-sm font-semibold text-stone-900">{DEMO_LISTINGS[0].title}</p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {DEMO_LISTINGS[0].neighborhood} · {DEMO_LISTINGS[0].priceLabel}
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-[#3B82F6]">
                        {DEMO_BROKER.siteUrl}/imovel/...
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {DEMO_SHARE.map((channel) => (
                      <div
                        key={channel.id}
                        className="flex flex-col gap-2 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-stone-900">{channel.label}</p>
                          <p className="mt-0.5 text-xs text-stone-500">{channel.detail}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[11px] text-stone-400">{channel.metric}</span>
                          <span className="rounded-lg bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white">
                            Enviar
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </BrowserChrome>
            ) : null}
          </div>
        </div>
      </section>

      {/* VALOR RÁPIDO */}
      <section className="border-b border-stone-200/70 bg-[#F3F6FB] py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="font-display max-w-xl break-words text-3xl font-bold tracking-tight text-[#0B1B32]">
            O que o corretor leva no primeiro dia.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                t: 'Imóveis',
                d: 'Ficha com fotos, preço, status e publicação no site.',
              },
              {
                t: 'Leads',
                d: 'Interessados na sua carteira, com origem e etapa.',
              },
              {
                t: 'Agenda',
                d: 'Visitas do dia sem perder confirmação no meio do caminho.',
              },
              {
                t: 'Meu Site',
                d: 'Vitrine com o seu nome, já ligada à operação.',
              },
              {
                t: 'Compartilhar',
                d: 'WhatsApp, Instagram e link com a sua marca.',
              },
            ].map((item) => (
              <div key={item.t} className="border-l-2 border-[#3B82F6] bg-white px-4 py-5">
                <p className="font-semibold text-[#0B1B32]">{item.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POR QUE ASSINAR */}
      <section id="porque" className="border-b border-stone-200/70 bg-white py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display break-words text-3xl font-bold tracking-tight text-[#0B1B32]">
              Por que o corretor decide assinar.
            </h2>
            <p className="mt-3 text-stone-600">
              A demonstração mostra a rotina. A assinatura ativa a sua carteira de verdade, com
              isolamento e presença própria.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                t: 'Carteira isolada',
                d: 'Seus clientes e imóveis não aparecem na vitrine de outro corretor.',
              },
              {
                t: 'Operação em um lugar',
                d: 'Imóveis, leads, visitas e site na mesma rotina, sem planilha paralela.',
              },
              {
                t: 'Presença com o seu nome',
                d: 'Meu Site incluso no plano, pronto para captar e compartilhar.',
              },
            ].map((item) => (
              <div key={item.t} className="rounded-2xl border border-stone-200 bg-[#F3F6FB] p-5">
                <p className="font-semibold text-[#0B1B32]">{item.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="w-full bg-[#3B82F6] hover:bg-[#1D4ED8] sm:w-auto">
                Criar conta e assinar
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/#planos">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-stone-300 sm:w-auto"
              >
                Comparar planos na home
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* PLANOS + CTA */}
      <section id="planos" className="border-b border-stone-200/70 bg-white py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display break-words text-3xl font-bold tracking-tight text-[#0B1B32] md:text-4xl">
              Pronto para operar com o seu nome?
            </h2>
            <p className="mt-3 text-stone-600">
              Escolha o plano e comece. A demonstração mostra o produto; a conta ativa a sua
              carteira de verdade.
            </p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {DEMO_PLAN_SNAPSHOT.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col border bg-white p-6 ${
                  'featured' in plan && plan.featured
                    ? 'border-[#3B82F6] shadow-[0_12px_40px_-24px_rgba(11,27,50,0.35)]'
                    : 'border-stone-200'
                }`}
              >
                {'featured' in plan && plan.featured ? (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-[#3B82F6] px-3 py-1 text-[11px] font-semibold text-white">
                      Mais escolhido
                    </span>
                  </div>
                ) : null}
                <h3 className="text-xl font-bold text-[#0B1B32]">{plan.name}</h3>
                <p className="mt-2 text-sm text-stone-600">{plan.pitch}</p>
                <p className="mt-5 text-3xl font-bold text-[#0B1B32]">
                  {plan.price}
                  <span className="text-base font-normal text-stone-500">/mês</span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-stone-600">
                  {plan.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
                      {b}
                    </li>
                  ))}
                </ul>
                <Link href={`/signup?plano=${plan.id}`} className="mt-6 block">
                  <Button
                    className={`w-full ${
                      'featured' in plan && plan.featured ? 'bg-[#3B82F6] hover:bg-[#1D4ED8]' : ''
                    }`}
                    variant={'featured' in plan && plan.featured ? 'primary' : 'outline'}
                  >
                    Assinar {plan.name}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-stone-500">
            Já tem conta?{' '}
            <Link href="/login" className="font-medium text-[#3B82F6] hover:underline">
              Entrar no painel
            </Link>
            {' · '}
            <Link href="/#planos" className="font-medium text-[#3B82F6] hover:underline">
              Ver planos na home
            </Link>
          </p>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden bg-[#0B1B32] py-16 text-white md:py-20">
        <div className="landing-atmosphere landing-atmosphere--dark" aria-hidden>
          <div className="landing-atmosphere-lines opacity-40" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-display break-words text-3xl font-bold tracking-tight md:text-4xl">
            Sua imobiliária em movimento.
          </h2>
          <p className="mt-4 text-stone-300">
            Imóveis, leads, visitas, Meu Site e compartilhamento na mesma operação, com carteira
            isolada.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="bg-[#3B82F6] hover:bg-[#1D4ED8]">
                Criar conta gratuita
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/#planos">
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:bg-white/10"
              >
                Ver planos na home
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone-500 md:flex-row md:px-6">
          <p>Imovix · Demonstração ilustrativa</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/" className="hover:text-[#0B1B32]">
              Home
            </Link>
            <Link href="/signup" className="hover:text-[#0B1B32]">
              Cadastro
            </Link>
            <Link href="/#planos" className="hover:text-[#0B1B32]">
              Planos
            </Link>
            <Link href="/login" className="hover:text-[#0B1B32]">
              Entrar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
