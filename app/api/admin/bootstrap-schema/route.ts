import { NextResponse } from 'next/server'
import { AuthError, requireSuperAdmin } from '@/lib/server/policies'
import { getPgPool } from '@/lib/server/store'
import { createServiceSupabaseClient } from '@/lib/server/store/supabase-user-store'
import { readFile } from 'fs/promises'
import path from 'path'

/**
 * Aplica migration de persistência do corretor quando DATABASE_URL/pg está disponível.
 * Com apenas service_role (PostgREST), DDL não é possível — retorna SQL para colar no SQL Editor.
 */
export async function POST() {
  try {
    await requireSuperAdmin()

    const migrationPath = path.join(
      process.cwd(),
      'supabase',
      'migrations',
      '20261126220000_realtor_persistence.sql'
    )
    let sql = ''
    try {
      sql = await readFile(migrationPath, 'utf8')
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Arquivo de migration não encontrado no deploy.' },
        { status: 500 }
      )
    }

    const pool = getPgPool()
    if (pool) {
      await pool.query(sql)
      return NextResponse.json({
        ok: true,
        applied: true,
        via: 'postgres',
        message: 'Schema de verificação/termos/popups/planos aplicado via Postgres.',
      })
    }

    const supabase = createServiceSupabaseClient()
    if (!supabase) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Sem DATABASE_URL nem SUPABASE_SERVICE_ROLE_KEY. Configure o banco e tente de novo.',
        },
        { status: 503 }
      )
    }

    // Probe: se tabelas já existem, ok
    const { error } = await supabase.from('ih_realtor_verifications').select('id').limit(1)
    if (!error) {
      return NextResponse.json({
        ok: true,
        applied: false,
        alreadyPresent: true,
        message: 'Tabela ih_realtor_verifications já acessível.',
      })
    }

    return NextResponse.json(
      {
        ok: false,
        needsManualSql: true,
        error:
          'PostgREST não executa DDL. Cole o SQL da migration no SQL Editor do Supabase (projeto hrlmgljfnqlxgtsnyckd) e rode de novo.',
        hint: error.message,
        migrationFile: 'supabase/migrations/20261126220000_realtor_persistence.sql',
      },
      { status: 409 }
    )
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    console.error('[api/admin/bootstrap-schema]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}

export async function GET() {
  try {
    await requireSuperAdmin()
    const supabase = createServiceSupabaseClient()
    const pool = getPgPool()
    const checks: Record<string, string> = {}

    if (supabase) {
      for (const table of [
        'ih_realtor_verifications',
        'ih_realtor_terms_acceptances',
        'ih_realtor_tour_progress',
        'ih_admin_popups',
        'ih_realtor_plan_assignments',
        'ih_users',
      ]) {
        const { error } = await supabase.from(table).select('*').limit(1)
        checks[table] = error ? `missing/error: ${error.message}` : 'ok'
      }
    }

    return NextResponse.json({
      ok: true,
      hasPgPool: Boolean(pool),
      hasSupabaseService: Boolean(supabase),
      checks,
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status })
    }
    return NextResponse.json({ ok: false, error: 'Erro interno' }, { status: 500 })
  }
}
