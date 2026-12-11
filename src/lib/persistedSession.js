function getSupabaseStorageKey() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL

  if (!supabaseUrl) {
    return null
  }

  try {
    const projectRef = new URL(supabaseUrl).hostname.split(".")[0]
    return `sb-${projectRef}-auth-token`
  } catch {
    return null
  }
}

export function hasActivePersistedSession() {
  const storageKey = getSupabaseStorageKey()

  if (!storageKey) {
    return false
  }

  try {
    const storedSession = JSON.parse(localStorage.getItem(storageKey) || "null")
    const session = storedSession?.currentSession || storedSession
    const expiresAt = session?.expires_at

    return Boolean(
      session?.access_token &&
        Number.isFinite(expiresAt) &&
        expiresAt > Date.now() / 1000
    )
  } catch {
    return false
  }
}
