import { NextResponse } from 'next/server'
import { requireBroker, AuthError } from '@/lib/server/policies'
import {
  dbGetAccessGate,
  dbGetTermsByEmail,
  dbGetVerificationByEmail,
  dbHasAcceptedCurrentTerms,
  PersistenceError,
} from '@/lib/server/realtor-persistence'
import { TERMS_VERSION } from '@/lib/realtor-terms-data'
import { resolveDocumentUrl } from '@/lib/server/document-storage'
import { getDemoSeedRealtorStatus } from '@/lib/server/demo-seed-access'

export async function GET() {
  try {
    const session = await requireBroker()
    const email = session.email
    const role = session.role

    const demoStatus = getDemoSeedRealtorStatus(email, role)
    if (demoStatus) {
      return NextResponse.json(demoStatus)
    }

    const [termsOk, gate, verification, terms] = await Promise.all([
      dbHasAcceptedCurrentTerms(email, role),
      dbGetAccessGate(email, role),
      dbGetVerificationByEmail(email),
      dbGetTermsByEmail(email),
    ])

    let verificationOut = verification
    if (verificationOut) {
      verificationOut = {
        ...verificationOut,
        documentFrontDataUrl: await resolveDocumentUrl(verificationOut.documentFrontDataUrl),
        documentBackDataUrl: verificationOut.documentBackDataUrl
          ? await resolveDocumentUrl(verificationOut.documentBackDataUrl)
          : null,
      }
    }

    return NextResponse.json({
      ok: true,
      termsVersion: TERMS_VERSION,
      termsAccepted: termsOk,
      accessGate: gate,
      verification: verificationOut,
      terms,
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    if (err instanceof PersistenceError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/realtor/status]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
