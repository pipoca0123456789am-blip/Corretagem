import { propertiesList } from '@/lib/mock-data'
import { formatCurrency } from '@/lib/phase7-data'

export type ListingPurpose = 'venda' | 'aluguel' | 'lancamento'
export type PublicPropertyStatus =
  | 'available'
  | 'sold'
  | 'rented'
  | 'pending'
  | 'reserved'
  | 'unavailable'

export interface PublicProperty {
  id: string
  slug: string
  realtorId: number
  title: string
  address: string
  neighborhood: string
  city: string
  price: number
  purpose: ListingPurpose
  featured: boolean
  status: PublicPropertyStatus
  bedrooms: number
  bathrooms: number
  area: number
  garage: number
  image: string
  description: string
}

export function slugifyTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export const publicPropertyStatusLabels: Record<PublicPropertyStatus, string> = {
  available: 'Disponível',
  sold: 'Vendido',
  rented: 'Alugado',
  pending: 'Em análise',
  reserved: 'Reservado',
  unavailable: 'Indisponível',
}

export interface Testimonial {
  id: string
  name: string
  role: string
  text: string
  rating: number
}

export interface PublicRealtorProfile {
  id: number
  slug: string
  name: string
  firstName: string
  creci: string
  title: string
  promise: string
  bio: string
  photo: string
  coverImage: string
  phone: string
  whatsapp: string
  email: string
  specialties: string[]
  regions: string[]
  differentials: string[]
  videoTitle: string
  videoThumb: string
  rating: number
  reviewsCount: number
  dealsClosed: number
  yearsExperience: number
  social: {
    instagram?: string
    linkedin?: string
    facebook?: string
    youtube?: string
  }
  accentLabel: string
  campaign?: {
    title: string
    subtitle: string
    highlight: string
    cta: string
  }
  testimonials: Testimonial[]
}

export const publicRealtorProfiles: PublicRealtorProfile[] = [
  {
    id: 1,
    slug: 'corretor-demonstracao',
    name: 'Corretor Demonstração',
    firstName: 'Corretor',
    creci: 'CRECI-SP 00.001-F',
    title: 'Especialista em imóveis residenciais em São Paulo',
    promise: 'Atendimento consultivo, seleção criteriosa e acompanhamento até a chave.',
    bio: 'Perfil de demonstração Imovix com carteira ilustrativa para você avaliar Meu Site, portal do cliente e o painel do corretor. Personalize nome, CRECI, fotos e imóveis quando for operar de verdade.',
    photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&h=700&fit=crop',
    coverImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&h=900&fit=crop',
    phone: '(11) 98888-0001',
    whatsapp: '5511988880001',
    email: 'corretor@plataforma.com.br',
    specialties: ['Apartamentos', 'Casas', 'Lançamentos', 'Investimento'],
    regions: ['Vila Mariana', 'Pinheiros', 'Moema', 'Jardins', 'Brooklin'],
    differentials: [
      'Visitas agendadas no mesmo dia',
      'Análise de financiamento',
      'Ficha completa no WhatsApp',
      'Portal exclusivo para o cliente',
    ],
    videoTitle: 'Como eu trabalho com você',
    videoThumb: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=675&fit=crop',
    rating: 4.9,
    reviewsCount: 48,
    dealsClosed: 120,
    yearsExperience: 8,
    social: {
      instagram: 'https://instagram.com/',
      linkedin: 'https://linkedin.com/',
    },
    accentLabel: 'Imovix Demo',
    campaign: {
      title: 'Seleção da semana',
      subtitle: '8 imóveis prontos para visita em São Paulo',
      highlight: 'Portal do cliente com favoritos e recomendações',
      cta: 'Ver imóveis',
    },
    testimonials: [
      {
        id: 't1',
        name: 'Ana Paula Mendes',
        role: 'Compradora · Moema',
        text: 'Processo organizado do primeiro contato à proposta. O portal ajudou a comparar opções sem perder histórico.',
        rating: 5,
      },
      {
        id: 't2',
        name: 'Carlos Eduardo Lima',
        role: 'Investidor · Pinheiros',
        text: 'Recebi recomendações alinhadas ao meu orçamento e fechei com segurança.',
        rating: 5,
      },
    ],
  },
]

const extraPublicProperties: PublicProperty[] = [
  {
    id: 'demo-apt-vila-mariana',
    slug: 'apartamento-3-dorms-com-varanda',
    realtorId: 1,
    title: 'Apartamento 3 dorms com varanda',
    address: 'Rua Domingos de Morais, Vila Mariana',
    neighborhood: 'Vila Mariana',
    city: 'São Paulo',
    price: 890000,
    purpose: 'venda',
    featured: true,
    status: 'available',
    bedrooms: 3,
    bathrooms: 2,
    area: 108,
    garage: 2,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&h=700&fit=crop',
    description:
      'Apartamento ensolarado perto do metrô, sala ampla integrada e cozinha planejada. Ideal para famílias que querem morar bem sem abrir mão da localização.',
  },
  {
    id: 'demo-casa-morumbi',
    slug: 'casa-com-jardim-e-churrasqueira',
    realtorId: 1,
    title: 'Casa com jardim e churrasqueira',
    address: 'Alameda dos Jurupis, Morumbi',
    neighborhood: 'Morumbi',
    city: 'São Paulo',
    price: 1450000,
    purpose: 'venda',
    featured: true,
    status: 'available',
    bedrooms: 4,
    bathrooms: 3,
    area: 220,
    garage: 3,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&h=700&fit=crop',
    description:
      'Casa térrea com jardim privativo, living generoso e área gourmet. Condomínio com lazer completo e portaria 24h.',
  },
  {
    id: 'demo-cob-jardins',
    slug: 'cobertura-duplex-nos-jardins',
    realtorId: 1,
    title: 'Cobertura duplex nos Jardins',
    address: 'Alameda Lorena, Jardins',
    neighborhood: 'Jardins',
    city: 'São Paulo',
    price: 2100000,
    purpose: 'venda',
    featured: true,
    status: 'available',
    bedrooms: 3,
    bathrooms: 3,
    area: 180,
    garage: 3,
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&h=700&fit=crop',
    description:
      'Cobertura com vista aberta, living em dois níveis e suíte master com closet. Acabamento alto padrão.',
  },
  {
    id: 'demo-studio-moema',
    slug: 'studio-mobiliado-em-moema',
    realtorId: 1,
    title: 'Studio mobiliado em Moema',
    address: 'Av. Ibirapuera, Moema',
    neighborhood: 'Moema',
    city: 'São Paulo',
    price: 4200,
    purpose: 'aluguel',
    featured: false,
    status: 'available',
    bedrooms: 1,
    bathrooms: 1,
    area: 42,
    garage: 1,
    image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=900&h=700&fit=crop',
    description:
      'Studio entregue mobiliado, com ar-condicionado e lavanderia no prédio. Perfeito para quem busca praticidade.',
  },
  {
    id: 'demo-apt-brooklin',
    slug: 'apartamento-reformado-no-brooklin',
    realtorId: 1,
    title: 'Apartamento reformado no Brooklin',
    address: 'Rua Pennsylvania, Brooklin',
    neighborhood: 'Brooklin',
    city: 'São Paulo',
    price: 1180000,
    purpose: 'venda',
    featured: false,
    status: 'reserved',
    bedrooms: 2,
    bathrooms: 2,
    area: 95,
    garage: 2,
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3be61?w=900&h=700&fit=crop',
    description:
      'Unidade reformada com iluminação natural, piso porcelanato e cozinha americana. Prédio com academia.',
  },
  {
    id: 'demo-sala-paulista',
    slug: 'sala-comercial-na-paulista',
    realtorId: 1,
    title: 'Sala comercial na Paulista',
    address: 'Av. Paulista, Bela Vista',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    price: 6500,
    purpose: 'aluguel',
    featured: false,
    status: 'available',
    bedrooms: 0,
    bathrooms: 1,
    area: 68,
    garage: 1,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&h=700&fit=crop',
    description:
      'Sala ampla com recepção, ar-condicionado central e vista parcial da avenida. Ideal para consultórios e escritórios.',
  },
  {
    id: 'demo-apt-pinheiros',
    slug: 'apartamento-2-dorms-em-pinheiros',
    realtorId: 1,
    title: 'Apartamento 2 dorms em Pinheiros',
    address: 'Rua dos Pinheiros, Pinheiros',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    price: 975000,
    purpose: 'venda',
    featured: true,
    status: 'available',
    bedrooms: 2,
    bathrooms: 2,
    area: 78,
    garage: 1,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&h=700&fit=crop',
    description:
      'Unidade com sala integrada, lavabo e varanda. Rua arborizada, perto de cafés e do metrô Faria Lima.',
  },
  {
    id: 'demo-apt-copa',
    slug: 'apartamento-frente-mar-em-copacabana',
    realtorId: 1,
    title: 'Apartamento frente-mar em Copacabana',
    address: 'Av. Atlântica, Copacabana',
    neighborhood: 'Copacabana',
    city: 'Rio de Janeiro',
    price: 1650000,
    purpose: 'venda',
    featured: false,
    status: 'available',
    bedrooms: 3,
    bathrooms: 2,
    area: 125,
    garage: 2,
    image: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=900&h=700&fit=crop',
    description:
      'Vista permanente para o mar, living amplo e duas suítes. Prédio clássico com portaria 24h.',
  },
]

function fromMockList(): PublicProperty[] {
  return propertiesList.map((p) => ({
    id: `mock-${p.id}`,
    slug: slugifyTitle(p.title),
    realtorId: p.realtor.id,
    title: p.title,
    address: p.address,
    neighborhood: p.address.split(',')[0],
    city: 'São Paulo',
    price: p.price,
    purpose: 'venda' as ListingPurpose,
    featured: false,
    status:
      p.status === 'sold'
        ? 'sold'
        : p.status === 'rented'
          ? 'rented'
          : p.status === 'published'
            ? 'available'
            : 'pending',
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    area: p.area,
    garage: p.garage,
    image:
      p.id === 1
        ? 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop'
        : p.id === 2
          ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop'
          : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
    description: p.description,
  }))
}

export const allPublicProperties: PublicProperty[] = [
  ...extraPublicProperties,
  ...fromMockList().filter(
    (p) => !extraPublicProperties.some((e) => e.title === p.title && e.realtorId === p.realtorId)
  ),
]

export function getPublicRealtorBySlug(slug: string): PublicRealtorProfile | undefined {
  return publicRealtorProfiles.find((r) => r.slug === slug)
}

export function getRealtorProperties(realtorId: number): PublicProperty[] {
  let list = allPublicProperties.filter((p) => p.realtorId === realtorId)
  if (typeof window !== 'undefined') {
    try {
      const {
        isPropertyVisibleOnSite,
        getExtraSiteProperties,
      } = require('@/lib/meu-site-data') as typeof import('@/lib/meu-site-data')
      const extras = getExtraSiteProperties(realtorId).map(
        (p) =>
          ({
            id: p.id,
            slug: p.slug,
            realtorId: p.realtorId,
            title: p.title,
            address: p.address,
            neighborhood: p.neighborhood,
            city: p.city,
            price: p.price,
            purpose: p.purpose,
            featured: p.featured,
            status: p.status as PublicProperty['status'],
            bedrooms: p.bedrooms,
            bathrooms: p.bathrooms,
            area: p.area,
            garage: p.garage,
            image: p.image,
            description: p.description,
          }) satisfies PublicProperty
      )
      const byId = new Map<string, PublicProperty>()
      ;[...list, ...extras].forEach((p) => byId.set(String(p.id), p))
      list = Array.from(byId.values()).filter((p) =>
        isPropertyVisibleOnSite({
          id: String(p.id).replace(/^mock-/, ''),
          status: p.status,
          realtorId: p.realtorId,
        })
      )
    } catch {
      /* ignore */
    }
  }
  return list
}

export function getPublicPropertyBySlugs(
  realtorSlug: string,
  propertySlug: string
): { profile: PublicRealtorProfile; property: PublicProperty } | null {
  const profile = getPublicRealtorBySlug(realtorSlug)
  if (!profile) return null
  const property = getRealtorProperties(profile.id).find((p) => p.slug === propertySlug)
  if (!property) return null
  return { profile, property }
}

export function getSimilarProperties(property: PublicProperty, limit = 3): PublicProperty[] {
  return getRealtorProperties(property.realtorId)
    .filter((p) => p.id !== property.id && p.status === 'available')
    .sort((a, b) => {
      const samePurpose = Number(b.purpose === property.purpose) - Number(a.purpose === property.purpose)
      if (samePurpose !== 0) return samePurpose
      return Math.abs(a.price - property.price) - Math.abs(b.price - property.price)
    })
    .slice(0, limit)
}

export function purposeLabel(purpose: ListingPurpose): string {
  const map = { venda: 'Venda', aluguel: 'Aluguel', lancamento: 'Lançamento' }
  return map[purpose]
}

export function formatListingPrice(property: PublicProperty): string {
  const value = formatCurrency(property.price)
  return property.purpose === 'aluguel' ? `${value}/mês` : value
}

export function toCardStatus(
  status: PublicPropertyStatus
): 'available' | 'sold' | 'rented' | 'pending' {
  if (status === 'reserved' || status === 'unavailable') return 'pending'
  return status
}

export { formatCurrency }
