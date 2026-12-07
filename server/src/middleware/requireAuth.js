import { createClient } from "@supabase/supabase-js"

function createUserClient(accessToken) {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabasePublishableKey) {
    return null
  }

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  })
}

async function requireAuth(request, response, next) {
  const accessToken = request
    .get("authorization")
    ?.match(/^Bearer\s+(\S+)$/i)?.[1]

  if (!accessToken) {
    return response.status(401).json({
      error: "Se requiere un token Bearer válido.",
    })
  }

  const client = createUserClient(accessToken)

  if (!client) {
    return response.status(503).json({
      error: "La autenticación no está configurada en el servidor.",
    })
  }

  const { data, error } = await client.auth.getUser(accessToken)

  if (error) {
    const status = error.status === 401 ? 401 : 503
    return response.status(status).json({
      error:
        status === 401
          ? "El token de acceso es inválido o expiró."
          : "No se pudo validar el token con Supabase Auth.",
    })
  }

  if (!data.user) {
    return response.status(401).json({
      error: "El token de acceso no identifica un usuario válido.",
    })
  }

  request.authUser = {
    id: data.user.id,
    email: data.user.email ?? null,
    accessMode: data.user.app_metadata?.access_mode ?? null,
  }
  request.supabase = client

  return next()
}

function requireWriteAccess(request, response, next) {
  if (request.authUser?.accessMode === "demo_read_only") {
    return response.status(403).json({
      error: "La cuenta de demostración solo tiene permiso para consultar.",
    })
  }

  return next()
}

export { requireAuth, requireWriteAccess }
