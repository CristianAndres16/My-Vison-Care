import { apiUrl, supabase } from "@/lib/supabase"

async function obtenerTokenDeAcceso() {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    throw new Error("No se pudo recuperar la sesión. Inicia sesión nuevamente.")
  }

  if (!data.session) {
    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.")
  }

  return data.session.access_token
}

async function solicitarApi(ruta, opciones = {}) {
  let token = await obtenerTokenDeAcceso()
  const enviar = (accessToken) =>
    fetch(`${apiUrl}${ruta}`, {
      ...opciones,
      headers: {
        ...(opciones.body ? { "Content-Type": "application/json" } : {}),
        ...opciones.headers,
        Authorization: `Bearer ${accessToken}`,
      },
    })

  let respuesta

  try {
    respuesta = await enviar(token)
  } catch {
    throw new Error(
      "No se pudo conectar con la API. Verifica que el backend esté ejecutándose."
    )
  }

  if (respuesta.status === 401) {
    const { data, error } = await supabase.auth.refreshSession()

    if (error || !data.session) {
      throw new Error("Tu sesión expiró. Inicia sesión nuevamente.")
    }

    token = data.session.access_token

    try {
      respuesta = await enviar(token)
    } catch {
      throw new Error(
        "No se pudo conectar con la API. Verifica que el backend esté ejecutándose."
      )
    }
  }

  let resultado

  try {
    resultado = await respuesta.json()
  } catch {
    throw new Error(
      `La API respondió con un formato inesperado (HTTP ${respuesta.status}).`
    )
  }

  if (!respuesta.ok) {
    throw new Error(
      resultado.error || `La solicitud falló (HTTP ${respuesta.status}).`
    )
  }

  return resultado
}

async function listarHistoriasClinicas() {
  const pageSize = 100
  const primeraPagina = await solicitarApi(
    `/api/historias?page=1&pageSize=${pageSize}`
  )
  const historias = [...primeraPagina.data]
  const total = primeraPagina.pagination.total
  const totalPaginas = Math.ceil(total / pageSize)

  for (let page = 2; page <= totalPaginas; page += 1) {
    const resultado = await solicitarApi(
      `/api/historias?page=${page}&pageSize=${pageSize}`
    )
    historias.push(...resultado.data)
  }

  return historias
}

async function guardarHistoriaClinica(historia) {
  const { id, ...datos } = historia
  delete datos.fecha
  const ruta = id ? `/api/historias/${encodeURIComponent(id)}` : "/api/historias"
  const method = id ? "PATCH" : "POST"

  const resultado = await solicitarApi(ruta, {
    method,
    body: JSON.stringify(datos),
  })

  return resultado.data
}

async function archivarHistoriaClinica(id) {
  return solicitarApi(`/api/historias/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

async function restaurarHistoriaClinica(id) {
  return solicitarApi(
    `/api/historias/${encodeURIComponent(id)}/restaurar`,
    { method: "POST" }
  )
}

export {
  archivarHistoriaClinica,
  guardarHistoriaClinica,
  listarHistoriasClinicas,
  restaurarHistoriaClinica,
}
