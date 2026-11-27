/**
 * Upload de documentos CRECI / RG-CNH via Supabase Storage (bucket realtor-documents).
 */

import { createServiceSupabaseClient } from '@/lib/server/store/supabase-user-store'
import { PersistenceError } from '@/lib/server/realtor-persistence'

export const MAX_DOCUMENT_UPLOAD_BYTES = 5_242_880 // 5 MB

const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])

export function validateDocumentFile(file: {
  type: string
  size: number
}): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_MIME.has(file.type)) {
    return { ok: false, error: 'Envie uma imagem (JPG, PNG ou WEBP).' }
  }
  if (file.size > MAX_DOCUMENT_UPLOAD_BYTES) {
    return {
      ok: false,
      error: `Imagem muito grande (máx. ${Math.round(MAX_DOCUMENT_UPLOAD_BYTES / 1_000_000)} MB).`,
    }
  }
  return { ok: true }
}

function extForMime(mime: string): string {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

/**
 * Faz upload e retorna URL (signed) ou path storage:// para persistir na verificação.
 */
export async function uploadRealtorDocument(opts: {
  userId: string
  side: 'front' | 'back'
  bytes: ArrayBuffer | Buffer | Uint8Array
  contentType: string
  fileName?: string
}): Promise<{ url: string; path: string }> {
  const check = validateDocumentFile({ type: opts.contentType, size: opts.bytes.byteLength })
  if (!check.ok) throw new PersistenceError(check.error, 400)

  const supabase = createServiceSupabaseClient()
  if (!supabase) {
    throw new PersistenceError(
      'Storage não configurado. Configure SUPABASE_SERVICE_ROLE_KEY+URL.',
      503
    )
  }

  const ext = extForMime(opts.contentType)
  const path = `${opts.userId}/${opts.side}-${Date.now()}.${ext}`
  const body =
    opts.bytes instanceof ArrayBuffer
      ? Buffer.from(opts.bytes)
      : Buffer.isBuffer(opts.bytes)
        ? opts.bytes
        : Buffer.from(opts.bytes)

  const { error } = await supabase.storage.from('realtor-documents').upload(path, body, {
    contentType: opts.contentType,
    upsert: true,
  })
  if (error) {
    throw new PersistenceError(`Falha no upload do documento: ${error.message}`, 502)
  }

  const { data: signed, error: signErr } = await supabase.storage
    .from('realtor-documents')
    .createSignedUrl(path, 60 * 60 * 24 * 7)

  if (signErr || !signed?.signedUrl) {
    return { url: `storage://realtor-documents/${path}`, path }
  }
  return { url: signed.signedUrl, path }
}

/** Re-assina URL storage:// se necessário. */
export async function resolveDocumentUrl(stored: string): Promise<string> {
  if (!stored.startsWith('storage://')) return stored
  const without = stored.replace(/^storage:\/\//, '')
  const slash = without.indexOf('/')
  if (slash < 0) return stored
  const bucket = without.slice(0, slash)
  const path = without.slice(slash + 1)
  const supabase = createServiceSupabaseClient()
  if (!supabase) return stored
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60 * 24 * 7)
  return data?.signedUrl || stored
}
