/**
 * Dados ilustrativos da página de demonstração (somente marketing).
 * Sem dependência de Postgres.
 */

export type DemoListingStatus = 'Publicado' | 'Em visita' | 'Reservado' | 'Rascunho'

export type DemoListing = {
  id: string
  title: string
  type: 'Apartamento' | 'Casa' | 'Cobertura' | 'Studio' | 'Sala comercial'
  neighborhood: string
  city: string
  price: number
  priceLabel: string
  beds: number
  baths: number
  parking: number
  area: number
  status: DemoListingStatus
  purpose: 'Venda' | 'Aluguel'
  image: string
  gallery: string[]
  description: string
  highlights: string[]
}

export type DemoLeadSample = {
  id: string
  name: string
  interest: string
  source: string
  stage: 'Novo' | 'Qualificação' | 'Visita' | 'Proposta'
  hot?: boolean
  when: string
}

export type DemoVisitSample = {
  id: string
  time: string
  property: string
  client: string
  neighborhood: string
  status: 'Confirmada' | 'Pendente' | 'Concluída'
}

export type DemoShareChannel = {
  id: string
  label: string
  detail: string
  metric: string
}

export const DEMO_IMG = {
  apt1: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&h=700&fit=crop',
  apt2: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&h=700&fit=crop',
  apt3: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&h=700&fit=crop',
  apt4: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&h=700&fit=crop',
  apt5: 'https://images.unsplash.com/photo-1560448204-e02f11c3be61?w=900&h=700&fit=crop',
  apt6: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900&h=700&fit=crop',
  apt7: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&h=700&fit=crop',
  apt8: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=900&h=700&fit=crop',
  house1: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&h=700&fit=crop',
  house2: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&h=700&fit=crop',
  loft: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=900&h=700&fit=crop',
  office: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&h=700&fit=crop',
  broker: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
  cover: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1400&h=700&fit=crop',
}

export const DEMO_LISTINGS: DemoListing[] = [
  {
    id: 'demo-1',
    title: 'Apartamento 3 dorms com varanda',
    type: 'Apartamento',
    neighborhood: 'Vila Mariana',
    city: 'São Paulo',
    price: 890000,
    priceLabel: 'R$ 890.000',
    beds: 3,
    baths: 2,
    parking: 2,
    area: 108,
    status: 'Publicado',
    purpose: 'Venda',
    image: DEMO_IMG.apt1,
    gallery: [DEMO_IMG.apt1, DEMO_IMG.apt4, DEMO_IMG.apt5],
    description:
      'Apartamento ensolarado perto do metrô, sala ampla integrada e cozinha planejada. Ideal para famílias que querem morar bem sem abrir mão da localização.',
    highlights: ['Perto do metrô', 'Varanda gourmet', 'Armários planejados'],
  },
  {
    id: 'demo-2',
    title: 'Casa com jardim e churrasqueira',
    type: 'Casa',
    neighborhood: 'Morumbi',
    city: 'São Paulo',
    price: 1450000,
    priceLabel: 'R$ 1.450.000',
    beds: 4,
    baths: 3,
    parking: 3,
    area: 220,
    status: 'Em visita',
    purpose: 'Venda',
    image: DEMO_IMG.house1,
    gallery: [DEMO_IMG.house1, DEMO_IMG.house2, DEMO_IMG.apt2],
    description:
      'Casa térrea com jardim privativo, living generoso e área gourmet. Condomínio com lazer completo e portaria 24h.',
    highlights: ['Jardim privativo', 'Área gourmet', 'Condomínio com lazer'],
  },
  {
    id: 'demo-3',
    title: 'Cobertura duplex nos Jardins',
    type: 'Cobertura',
    neighborhood: 'Jardins',
    city: 'São Paulo',
    price: 2100000,
    priceLabel: 'R$ 2.100.000',
    beds: 3,
    baths: 3,
    parking: 3,
    area: 180,
    status: 'Publicado',
    purpose: 'Venda',
    image: DEMO_IMG.apt3,
    gallery: [DEMO_IMG.apt3, DEMO_IMG.apt4, DEMO_IMG.loft],
    description:
      'Cobertura com vista aberta, living em dois níveis e suíte master com closet. Acabamento alto padrão.',
    highlights: ['Vista privilegiada', 'Suíte master', 'Alto padrão'],
  },
  {
    id: 'demo-4',
    title: 'Studio mobiliado em Moema',
    type: 'Studio',
    neighborhood: 'Moema',
    city: 'São Paulo',
    price: 4200,
    priceLabel: 'R$ 4.200/mês',
    beds: 1,
    baths: 1,
    parking: 1,
    area: 42,
    status: 'Publicado',
    purpose: 'Aluguel',
    image: DEMO_IMG.loft,
    gallery: [DEMO_IMG.loft, DEMO_IMG.apt5, DEMO_IMG.apt1],
    description:
      'Studio entregue mobiliado, com ar-condicionado e lavanderia no prédio. Perfeito para quem busca praticidade.',
    highlights: ['Mobiliado', 'Ar-condicionado', 'Prédio com lavanderia'],
  },
  {
    id: 'demo-5',
    title: 'Apartamento reformado no Brooklin',
    type: 'Apartamento',
    neighborhood: 'Brooklin',
    city: 'São Paulo',
    price: 1180000,
    priceLabel: 'R$ 1.180.000',
    beds: 2,
    baths: 2,
    parking: 2,
    area: 95,
    status: 'Reservado',
    purpose: 'Venda',
    image: DEMO_IMG.apt5,
    gallery: [DEMO_IMG.apt5, DEMO_IMG.apt6, DEMO_IMG.apt4],
    description:
      'Unidade reformada com iluminação natural, piso porcelanato e cozinha americana. Prédio com academia.',
    highlights: ['Reformado', 'Cozinha americana', 'Academia no prédio'],
  },
  {
    id: 'demo-6',
    title: 'Sala comercial na Paulista',
    type: 'Sala comercial',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    price: 6500,
    priceLabel: 'R$ 6.500/mês',
    beds: 0,
    baths: 1,
    parking: 1,
    area: 68,
    status: 'Publicado',
    purpose: 'Aluguel',
    image: DEMO_IMG.office,
    gallery: [DEMO_IMG.office, DEMO_IMG.apt6],
    description:
      'Sala ampla com recepção, ar-condicionado central e vista parcial da avenida. Ideal para consultórios e escritórios.',
    highlights: ['Av. Paulista', 'Ar central', 'Recepção'],
  },
  {
    id: 'demo-7',
    title: 'Apartamento 2 dorms em Pinheiros',
    type: 'Apartamento',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    price: 975000,
    priceLabel: 'R$ 975.000',
    beds: 2,
    baths: 2,
    parking: 1,
    area: 78,
    status: 'Publicado',
    purpose: 'Venda',
    image: DEMO_IMG.apt7,
    gallery: [DEMO_IMG.apt7, DEMO_IMG.apt8, DEMO_IMG.apt1],
    description:
      'Unidade com sala integrada, lavabo e varanda. Rua arborizada, perto de cafés e do metrô Faria Lima.',
    highlights: ['Perto da Faria Lima', 'Lavabo', 'Rua arborizada'],
  },
  {
    id: 'demo-8',
    title: 'Apartamento frente-mar em Copacabana',
    type: 'Apartamento',
    neighborhood: 'Copacabana',
    city: 'Rio de Janeiro',
    price: 1650000,
    priceLabel: 'R$ 1.650.000',
    beds: 3,
    baths: 2,
    parking: 2,
    area: 125,
    status: 'Em visita',
    purpose: 'Venda',
    image: DEMO_IMG.apt8,
    gallery: [DEMO_IMG.apt8, DEMO_IMG.apt3, DEMO_IMG.apt2],
    description:
      'Vista permanente para o mar, living amplo e duas suítes. Prédio clássico com portaria 24h.',
    highlights: ['Vista mar', 'Duas suítes', 'Portaria 24h'],
  },
]

export const DEMO_LEADS: DemoLeadSample[] = [
  {
    id: 'lead-1',
    name: 'Ana Paula Mendes',
    interest: 'Apartamento · Moema · até R$ 1M',
    source: 'Meu Site',
    stage: 'Novo',
    hot: true,
    when: 'Há 12 min',
  },
  {
    id: 'lead-2',
    name: 'Carlos Eduardo Lima',
    interest: 'Casa · 3 a 4 dorms · Zona Sul',
    source: 'WhatsApp',
    stage: 'Qualificação',
    when: 'Há 1 h',
  },
  {
    id: 'lead-3',
    name: 'Marina Souza',
    interest: 'Cobertura · Jardins',
    source: 'Indicação',
    stage: 'Visita',
    when: 'Hoje 14:00',
  },
  {
    id: 'lead-4',
    name: 'Juliana Ferreira',
    interest: 'Aptº Vila Mariana · proposta R$ 870k',
    source: 'Instagram',
    stage: 'Proposta',
    when: 'Ontem',
  },
  {
    id: 'lead-5',
    name: 'Roberto Alves',
    interest: 'Aluguel studio · Moema',
    source: 'Meu Site',
    stage: 'Novo',
    when: 'Há 3 h',
  },
  {
    id: 'lead-6',
    name: 'Fernanda Costa',
    interest: 'Aptº Pinheiros · 2 dorms',
    source: 'Link compartilhado',
    stage: 'Qualificação',
    when: 'Há 40 min',
  },
]

export const DEMO_VISITS: DemoVisitSample[] = [
  {
    id: 'v-1',
    time: '10:30',
    property: 'Apartamento Vila Mariana',
    client: 'Família Rocha',
    neighborhood: 'Vila Mariana',
    status: 'Confirmada',
  },
  {
    id: 'v-2',
    time: '14:00',
    property: 'Casa Morumbi',
    client: 'Marina Souza',
    neighborhood: 'Morumbi',
    status: 'Confirmada',
  },
  {
    id: 'v-3',
    time: '16:30',
    property: 'Cobertura Jardins',
    client: 'Investidor Oliveira',
    neighborhood: 'Jardins',
    status: 'Pendente',
  },
  {
    id: 'v-4',
    time: '18:00',
    property: 'Studio Moema',
    client: 'Roberto Alves',
    neighborhood: 'Moema',
    status: 'Confirmada',
  },
]

export const DEMO_SHARE: DemoShareChannel[] = [
  {
    id: 'wa',
    label: 'WhatsApp',
    detail: 'Ficha do imóvel com foto, preço e link direto para o Meu Site.',
    metric: '12 envios hoje',
  },
  {
    id: 'ig',
    label: 'Instagram / Stories',
    detail: 'Card pronto para Stories e feed, com CTA para captar lead.',
    metric: '3 posts esta semana',
  },
  {
    id: 'link',
    label: 'Link do Meu Site',
    detail: 'URL com o seu nome para bio, cartão e assinatura de e-mail.',
    metric: '48 cliques (7 dias)',
  },
]

export const DEMO_METRICS = [
  { label: 'Imóveis ativos', value: '8' },
  { label: 'Leads na semana', value: '14' },
  { label: 'Visitas agendadas', value: '4' },
  { label: 'Visitas no Meu Site', value: '327' },
]

export const DEMO_BROKER = {
  name: 'João Silva',
  creci: 'CRECI-SP 00.001-F',
  slug: 'joao-silva',
  city: 'São Paulo',
  phone: '(11) 98888-0000',
  siteUrl: 'imovix.store/corretor/joao-silva',
  avatar: DEMO_IMG.broker,
  cover: DEMO_IMG.cover,
}

export const DEMO_PLAN_SNAPSHOT = [
  {
    id: 'essencial',
    name: 'Essencial',
    price: 'R$ 69,90',
    pitch: 'Para sair da planilha e ter operação limpa.',
    bullets: ['Até 30 imóveis', '1 usuário', 'Meu Site incluído', 'CRM básico'],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    price: 'R$ 149,90',
    pitch: 'Para quem já vende e precisa de ritmo comercial.',
    bullets: ['Até 150 imóveis', '3 usuários', 'CRM completo', 'Propostas e negociações'],
    featured: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'R$ 299,90',
    pitch: 'Para equipes com controle sem misturar carteiras.',
    bullets: ['Até 500 imóveis', '10 usuários', 'Gestão de equipe', 'Relatórios avançados'],
  },
] as const
