import { NextResponse } from 'next/server'
import { AuthError, requireBroker } from '@/lib/server/policies'
import {
  MAX_DOCUMENT_UPLOAD_BYTES,
  uploadRealtorDocument,
  validateDocumentFile,
} from '@/lib/server/document-storage'
import { PersistenceError } from '@/lib/server/realtor-persistence'

export async function POST(request: Request) {
  try {
    const session = await requireBroker()
    const form = await request.formData()
    const file = form.get('file')
    const sideRaw = String(form.get('side') || 'front')
    const side = sideRaw === 'back' ? 'back' : 'front'

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: 'Arquivo obrigatório.' }, { status: 400 })
    }

    const check = validateDocumentFile({ type: file.type, size: file.size })
    if (!check.ok) {
      return NextResponse.json({ ok: false, error: check.error }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    if (bytes.byteLength > MAX_DOCUMENT_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: `Imagem muito grande (máx. ${Math.round(MAX_DOCUMENT_UPLOAD_BYTES / 1_000_000)} MB).` },
        { status: 400 }
      )
    }

    const uploaded = await uploadRealtorDocument({
      userId: session.sub!,
      side,
      bytes,
      contentType: file.type,
      fileName: file.name,
    })

    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      path: uploaded.path,
      fileName: file.name,
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/documents/upload]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
