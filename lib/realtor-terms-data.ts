/**
 * Termo de responsabilidade do corretor (obrigatório antes do CRECI).
 * Tipos + texto no cliente; persistência via API → Postgres.
 */

export const TERMS_VERSION = '2026-11-26-v1'

export interface RealtorTermsAcceptance {
  id: string
  userId: string
  realtorId: number | null
  email: string
  signedName: string
  termsVersion: string
  acceptedAccuracy: boolean
  acceptedCreci: boolean
  acceptedLgpd: boolean
  acceptedPlatform: boolean
  acceptedAt: string
  userAgent: string | null
}

export type RealtorTermsInput = {
  userId: string
  realtorId?: number | null
  email: string
  signedName: string
  acceptedAccuracy: boolean
  acceptedCreci: boolean
  acceptedLgpd: boolean
  acceptedPlatform: boolean
}

/** Texto integral do termo (PT-BR). */
export const RESPONSIBILITY_TERM_SECTIONS: { title: string; body: string }[] = [
  {
    title: '1. Objeto',
    body:
      'Este Termo de Responsabilidade regula o uso da plataforma Imovix pelo corretor de imóveis (ou equipe vinculada). Ao aceitar, você declara compreender as obrigações abaixo e assume responsabilidade pelas informações e condutas praticadas na sua conta.',
  },
  {
    title: '2. Dados de anúncios e imóveis',
    body:
      'Você é responsável pela veracidade, atualização e completude dos dados dos imóveis cadastrados (preço, área, endereço, fotos, status e condições). É proibido publicar informações falsas, enganosas ou de imóveis sem autorização do proprietário ou da imobiliária responsável.',
  },
  {
    title: '3. CRECI e atuação profissional',
    body:
      'Você declara estar habilitado perante o CRECI da sua UF (quando aplicável) e compromete-se a manter o registro válido. A Imovix pode solicitar documentos e suspender o acesso em caso de inconsistência, recusa de verificação ou uso indevido da identidade profissional.',
  },
  {
    title: '4. Leads, clientes e LGPD',
    body:
      'Dados de clientes e leads devem ser tratados com cuidado, finalidade legítima e confidencialidade, em conformidade com a LGPD. É vedado vender, compartilhar ou usar leads/clientes fora do atendimento imobiliário autorizado. Você deve respeitar pedidos de exclusão e não coletar dados desnecessários.',
  },
  {
    title: '5. Uso da plataforma',
    body:
      'É proibido usar a Imovix para spam, fraude, engenharia social, scraping abusivo, tentativa de acesso a contas de terceiros ou qualquer conduta que prejudique outros corretores, clientes ou a operação da plataforma. A carteira e os dados de cada corretor são isolados; tente acessar ou alterar dados alheios constitui violação grave.',
  },
  {
    title: '6. Conteúdo e divulgação',
    body:
      'Ao gerar páginas, links e materiais de divulgação, você responde pelo conteúdo publicado (textos, imagens e contatos). Não utilize marcas de terceiros sem autorização e não veicule conteúdo ilícito ou ofensivo.',
  },
  {
    title: '7. Registro do aceite',
    body:
      'O aceite é registrado com nome digitado, e-mail da conta, versão deste termo e data/hora no banco de dados da plataforma. A Imovix pode exibir esse registro à equipe administrativa para fins de auditoria e suporte. Em caso de dúvida, consulte também os Termos de uso gerais em /termos.',
  },
  {
    title: '8. Aceite',
    body:
      'Ao marcar as declarações e assinar com o nome completo, você confirma ter lido e concordado com este termo na versão vigente.',
  },
]

export async function acceptRealtorTermsApi(input: {
  signedName: string
  acceptedAccuracy: boolean
  acceptedCreci: boolean
  acceptedLgpd: boolean
  acceptedPlatform: boolean
}): Promise<{ ok: true; acceptance: RealtorTermsAcceptance } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/realtor/terms', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json()
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Não foi possível registrar o aceite.' }
    }
    return { ok: true, acceptance: data.acceptance as RealtorTermsAcceptance }
  } catch {
    return { ok: false, error: 'Falha de rede ao registrar o termo.' }
  }
}

/** Stubs síncronos — não confiar em localStorage; use /api/realtor/status. */
export function hasAcceptedCurrentTerms(_email?: string, role?: string): boolean {
  return role === 'assistente'
}

export function getTermsAcceptanceByEmail(_email: string): RealtorTermsAcceptance | undefined {
  return undefined
}

export function acceptRealtorTerms(
  _input: RealtorTermsInput
): { ok: true; acceptance: RealtorTermsAcceptance } | { ok: false; error: string } {
  return {
    ok: false,
    error: 'Use acceptRealtorTermsApi — o aceite deve ser gravado no servidor.',
  }
}

export function ensureDemoTermsSeed(): void {
  // no-op
}

export function listTermsAcceptances(): RealtorTermsAcceptance[] {
  return []
}
