import { NextResponse } from 'next/server'
import { AuthError, requireAdmin } from '@/lib/server/policies'
import {
  dbGetTermsByEmail,
  dbGetVerification,
  PersistenceError,
} from '@/lib/server/realtor-persistence'
import { resolveDocumentUrl } from '@/lib/server/document-storage'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await context.params
    const item = await dbGetVerification(id)
    if (!item) {
      return NextResponse.json({ ok: false, error: 'Não encontrado' }, { status: 404 })
    }
    const terms = await dbGetTermsByEmail(item.email)
    const resolved = {
      ...item,
      documentFrontDataUrl: await resolveDocumentUrl(item.documentFrontDataUrl),
      documentBackDataUrl: item.documentBackDataUrl
        ? await resolveDocumentUrl(item.documentBackDataUrl)
        : null,
    }
    return NextResponse.json({ ok: true, item: resolved, terms })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/verifications/[id] GET]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
