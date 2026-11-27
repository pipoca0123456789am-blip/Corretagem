import { NextResponse } from 'next/server'
import { AuthError, requireBroker } from '@/lib/server/policies'
import {
  dbGetTourProgress,
  dbUpsertTourProgress,
  PersistenceError,
} from '@/lib/server/realtor-persistence'
import { TOUR_VERSION, type TourProgressStatus } from '@/lib/realtor-tour-data'

export async function GET() {
  try {
    const session = await requireBroker()
    const progress = await dbGetTourProgress(session.email)
    return NextResponse.json({ ok: true, progress, tourVersion: TOUR_VERSION })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/tour GET]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireBroker()
    const body = (await request.json()) as {
      status?: TourProgressStatus
      currentStep?: number
    }
    const ts = new Date().toISOString()
    const existing = await dbGetTourProgress(session.email)
    const status = body.status || existing?.status || 'in_progress'
    const progress = await dbUpsertTourProgress({
      email: session.email,
      userId: session.sub!,
      tourVersion: TOUR_VERSION,
      status,
      currentStep: body.currentStep ?? existing?.currentStep ?? 0,
      completedAt:
        status === 'completed' || status === 'skipped' ? ts : existing?.completedAt || null,
      updatedAt: ts,
    })
    return NextResponse.json({ ok: true, progress })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/tour POST]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
