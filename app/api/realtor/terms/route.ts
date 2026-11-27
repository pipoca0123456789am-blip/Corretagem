import { NextResponse } from 'next/server'
import { AuthError, requireBroker } from '@/lib/server/policies'
import { dbAcceptTerms, PersistenceError } from '@/lib/server/realtor-persistence'

export async function POST(request: Request) {
  try {
    const session = await requireBroker()
    const body = (await request.json()) as {
      signedName?: string
      acceptedAccuracy?: boolean
      acceptedCreci?: boolean
      acceptedLgpd?: boolean
      acceptedPlatform?: boolean
    }

    const result = await dbAcceptTerms({
      userId: session.sub!,
      realtorId: session.realtorId,
      email: session.email,
      signedName: body.signedName || '',
      acceptedAccuracy: Boolean(body.acceptedAccuracy),
      acceptedCreci: Boolean(body.acceptedCreci),
      acceptedLgpd: Boolean(body.acceptedLgpd),
      acceptedPlatform: Boolean(body.acceptedPlatform),
      userAgent: request.headers.get('user-agent'),
    })

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ ok: true, acceptance: result.acceptance })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/terms]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
