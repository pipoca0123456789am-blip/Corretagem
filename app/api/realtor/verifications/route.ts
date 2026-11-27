import { NextResponse } from 'next/server'
import { AuthError, requireAdmin, requireBroker } from '@/lib/server/policies'
import {
  dbListVerifications,
  dbSubmitVerification,
  PersistenceError,
} from '@/lib/server/realtor-persistence'
import { resolveDocumentUrl } from '@/lib/server/document-storage'
import type { IdDocumentType } from '@/lib/realtor-verification-data'

async function withResolvedDocs<T extends { documentFrontDataUrl: string; documentBackDataUrl: string | null }>(
  item: T
): Promise<T> {
  return {
    ...item,
    documentFrontDataUrl: await resolveDocumentUrl(item.documentFrontDataUrl),
    documentBackDataUrl: item.documentBackDataUrl
      ? await resolveDocumentUrl(item.documentBackDataUrl)
      : null,
  }
}

/** Admin: lista todas. Corretor: não usa este GET (use /status). */
export async function GET() {
  try {
    await requireAdmin()
    const items = await dbListVerifications()
    const resolved = await Promise.all(items.map((v) => withResolvedDocs(v)))
    return NextResponse.json({ ok: true, items: resolved })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/verifications GET]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

/** Corretor: envia verificação CRECI. */
export async function POST(request: Request) {
  try {
    const session = await requireBroker()
    const body = (await request.json()) as {
      fullName?: string
      phone?: string
      creci?: string
      creciUf?: string
      idDocumentType?: IdDocumentType
      documentFrontDataUrl?: string
      documentBackDataUrl?: string | null
      documentFrontFileName?: string
      documentBackFileName?: string | null
      id?: string
    }

    const result = await dbSubmitVerification({
      userId: session.sub!,
      realtorId: session.realtorId,
      email: session.email,
      fullName: body.fullName || '',
      phone: body.phone || '',
      creci: body.creci || '',
      creciUf: body.creciUf || '',
      idDocumentType: body.idDocumentType || 'cnh',
      documentFrontDataUrl: body.documentFrontDataUrl || '',
      documentBackDataUrl: body.documentBackDataUrl || null,
      documentFrontFileName: body.documentFrontFileName || '',
      documentBackFileName: body.documentBackFileName || null,
      id: body.id,
    })

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({
      ok: true,
      verification: await withResolvedDocs(result.verification),
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/verifications POST]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
