import { NextResponse } from 'next/server'
import { AuthError, requireAdmin, requireBroker } from '@/lib/server/policies'
import {
  dbAssignPlan,
  dbGetPlanAssignment,
  PersistenceError,
} from '@/lib/server/realtor-persistence'

export async function GET(request: Request) {
  try {
    const realtorIdParam = new URL(request.url).searchParams.get('realtorId')
    if (!realtorIdParam) {
      return NextResponse.json({ ok: false, error: 'realtorId obrigatório' }, { status: 400 })
    }
    const realtorId = Number(realtorIdParam)
    if (!Number.isFinite(realtorId)) {
      return NextResponse.json({ ok: false, error: 'realtorId inválido' }, { status: 400 })
    }

    // Admin pode ver qualquer; corretor só o próprio
    try {
      await requireAdmin()
    } catch {
      const broker = await requireBroker()
      if (broker.realtorId !== realtorId) {
        return NextResponse.json({ ok: false, error: 'Acesso negado' }, { status: 403 })
      }
    }

    const assignment = await dbGetPlanAssignment(realtorId)
    return NextResponse.json({ ok: true, assignment })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/plan-assignments GET]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin()
    const body = (await request.json()) as {
      realtorId?: number
      planId?: string
      realtorName?: string
      activate?: boolean
    }
    if (!body.realtorId || !body.planId) {
      return NextResponse.json(
        { ok: false, error: 'realtorId e planId são obrigatórios.' },
        { status: 400 }
      )
    }
    const assignment = await dbAssignPlan({
      realtorId: Number(body.realtorId),
      planId: String(body.planId),
      realtorName: body.realtorName,
      assignedBy: session.email,
      activate: body.activate,
    })
    return NextResponse.json({ ok: true, assignment })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/plan-assignments POST]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
