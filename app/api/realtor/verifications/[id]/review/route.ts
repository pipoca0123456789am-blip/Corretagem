import { NextResponse } from 'next/server'
import { AuthError, requireAdmin } from '@/lib/server/policies'
import {
  dbApproveVerification,
  dbRejectVerification,
  PersistenceError,
} from '@/lib/server/realtor-persistence'

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin()
    const { id } = await context.params
    const body = (await request.json()) as {
      action?: 'approve' | 'reject'
      note?: string
    }

    if (body.action !== 'approve' && body.action !== 'reject') {
      return NextResponse.json({ ok: false, error: 'Ação inválida' }, { status: 400 })
    }
    if (body.action === 'reject' && !body.note?.trim()) {
      return NextResponse.json(
        { ok: false, error: 'Informe um motivo na observação ao recusar.' },
        { status: 400 }
      )
    }

    const reviewedBy = session.email || 'admin'
    const updated =
      body.action === 'approve'
        ? await dbApproveVerification(id, {
            note: body.note || 'Documentação e CRECI aprovados',
            reviewedBy,
          })
        : await dbRejectVerification(id, {
            note: body.note!.trim(),
            reviewedBy,
          })

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Não encontrado' }, { status: 404 })
    }

    return NextResponse.json({ ok: true, item: updated })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/verifications/[id]/review]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
