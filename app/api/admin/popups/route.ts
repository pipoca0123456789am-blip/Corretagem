import { NextResponse } from 'next/server'
import { AuthError, requireAdmin, requireClient } from '@/lib/server/policies'
import {
  dbDeletePopup,
  dbListPopups,
  dbUpsertPopup,
  PersistenceError,
} from '@/lib/server/realtor-persistence'
import type { AdminPopupInput } from '@/lib/admin-popups-data'
import { isPopupInSchedule, isPopupTargetedToClient } from '@/lib/admin-popups-data'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const forClient = url.searchParams.get('for') === 'client'

    if (forClient) {
      await requireClient()
      const slug = url.searchParams.get('realtorSlug')
      const all = await dbListPopups()
      const active = all.filter(
        (p) => p.active && isPopupInSchedule(p) && isPopupTargetedToClient(p, slug)
      )
      return NextResponse.json({ ok: true, popup: active[0] ?? null })
    }

    await requireAdmin()
    const items = await dbListPopups()
    return NextResponse.json({ ok: true, items })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/popups GET]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
    const body = (await request.json()) as AdminPopupInput
    if (!body.title?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { ok: false, error: 'Título e mensagem são obrigatórios.' },
        { status: 400 }
      )
    }
    const item = await dbUpsertPopup(body)
    return NextResponse.json({ ok: true, item })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/popups POST]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin()
    const id = new URL(request.url).searchParams.get('id')
    if (!id) {
      return NextResponse.json({ ok: false, error: 'id obrigatório' }, { status: 400 })
    }
    const ok = await dbDeletePopup(id)
    return NextResponse.json({ ok })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/popups DELETE]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
