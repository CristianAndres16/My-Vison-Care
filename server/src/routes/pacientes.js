import { Router } from "express"
import {
  esUuidValido,
  parsearEnteroPositivo,
} from "../utils/validacion.js"
import { requireWriteAccess } from "../middleware/requireAuth.js"

const router = Router()
const tiposDocumento = new Set(["CC", "TI", "CE", "RC", "PA"])
const camposPaciente = {
  nombreCompleto: "nombre_completo",
  tipoDocumento: "tipo_documento",
  numeroDocumento: "numero_documento",
  telefono: "telefono",
  direccion: "direccion",
  ocupacion: "ocupacion",
  afiliacion: "afiliacion",
}
const columnasPaciente =
  "id,nombre_completo,tipo_documento,numero_documento,telefono,direccion,ocupacion,afiliacion,archivado_at,created_at,updated_at"

function validarEntradaPaciente(body, parcial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "El cuerpo de la solicitud debe ser un objeto JSON." }
  }

  const keys = Object.keys(body)
  const camposDesconocidos = keys.filter(
    (key) => !Object.hasOwn(camposPaciente, key)
  )

  if (camposDesconocidos.length > 0) {
    return { error: `El campo "${camposDesconocidos[0]}" no está permitido.` }
  }

  if (parcial && keys.length === 0) {
    return { error: "Incluye al menos un campo para actualizar." }
  }

  const data = {}

  for (const [campo, columna] of Object.entries(camposPaciente)) {
    const incluido = Object.hasOwn(body, campo)

    if (parcial && !incluido) {
      continue
    }

    const requerido =
      campo === "nombreCompleto" ||
      campo === "tipoDocumento" ||
      campo === "numeroDocumento"
    const valor = incluido ? body[campo] : null

    if (valor === null && !requerido) {
      data[columna] = null
      continue
    }

    if (typeof valor !== "string") {
      return { error: `El campo "${campo}" debe ser texto.` }
    }

    const valorNormalizado = valor.trim()

    if (requerido && !valorNormalizado) {
      return { error: `El campo "${campo}" es obligatorio.` }
    }

    if (
      campo === "tipoDocumento" &&
      !tiposDocumento.has(valorNormalizado)
    ) {
      return { error: "El tipo de documento no es válido." }
    }

    data[columna] = valorNormalizado || null
  }

  return { data }
}

function mapearPaciente(row) {
  return {
    id: row.id,
    nombreCompleto: row.nombre_completo,
    tipoDocumento: row.tipo_documento,
    numeroDocumento: row.numero_documento,
    telefono: row.telefono,
    direccion: row.direccion,
    ocupacion: row.ocupacion,
    afiliacion: row.afiliacion,
    archivadoAt: row.archivado_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function responderErrorBaseDatos(response, error, operacion) {
  if (error.code === "23505") {
    return response.status(409).json({
      error: "Ya existe un paciente con ese tipo y número de documento.",
    })
  }

  console.error(`Error al ${operacion} paciente`, error.code || "desconocido")
  return response.status(500).json({
    error: `No fue posible ${operacion} el paciente.`,
  })
}

router.get("/", async (request, response) => {
  const page = parsearEnteroPositivo(request.query.page, 1)
  const pageSize = parsearEnteroPositivo(request.query.pageSize, 50)
  const incluirArchivados = request.query.incluirArchivados

  if (
    page === null ||
    pageSize === null ||
    pageSize > 100 ||
    (incluirArchivados !== undefined &&
      incluirArchivados !== "true" &&
      incluirArchivados !== "false")
  ) {
    return response.status(400).json({
      error:
        "Usa una página positiva, pageSize entre 1 y 100 e incluirArchivados true o false.",
    })
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  if (!Number.isSafeInteger(to)) {
    return response.status(400).json({
      error: "La página solicitada está fuera del rango permitido.",
    })
  }

  let consulta = request.supabase
    .from("pacientes")
    .select(columnasPaciente, { count: "exact" })
    .eq("usuario_id", request.authUser.id)
    .order("nombre_completo", { ascending: true })

  consulta =
    incluirArchivados === "true"
      ? consulta.not("archivado_at", "is", null)
      : consulta.is("archivado_at", null)

  const { data, error, count } = await consulta.range(from, to)

  if (error) {
    return responderErrorBaseDatos(response, error, "consultar")
  }

  return response.status(200).json({
    data: data.map(mapearPaciente),
    pagination: {
      page,
      pageSize,
      total: count,
    },
  })
})

router.get("/:id", async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador del paciente no es válido.",
    })
  }

  const { data, error } = await request.supabase
    .from("pacientes")
    .select(columnasPaciente)
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "consultar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró el paciente.",
    })
  }

  return response.status(200).json({ data: mapearPaciente(data) })
})

router.post("/", requireWriteAccess, async (request, response) => {
  const entrada = validarEntradaPaciente(request.body)

  if (entrada.error) {
    return response.status(400).json({ error: entrada.error })
  }

  const { data, error } = await request.supabase
    .from("pacientes")
    .insert({
      ...entrada.data,
      usuario_id: request.authUser.id,
    })
    .select(columnasPaciente)
    .single()

  if (error) {
    return responderErrorBaseDatos(response, error, "crear")
  }

  return response.status(201).json({ data: mapearPaciente(data) })
})

router.patch("/:id", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador del paciente no es válido.",
    })
  }

  const entrada = validarEntradaPaciente(request.body, true)

  if (entrada.error) {
    return response.status(400).json({ error: entrada.error })
  }

  const { data, error } = await request.supabase
    .from("pacientes")
    .update(entrada.data)
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .select(columnasPaciente)
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "actualizar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró el paciente.",
    })
  }

  return response.status(200).json({ data: mapearPaciente(data) })
})

router.delete("/:id", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador del paciente no es válido.",
    })
  }

  const { data, error } = await request.supabase
    .from("pacientes")
    .update({ archivado_at: new Date().toISOString() })
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .select(columnasPaciente)
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "archivar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró un paciente activo con ese identificador.",
    })
  }

  return response.status(200).json({
    data: mapearPaciente(data),
    message: "Paciente archivado. Sus historias clínicas se conservaron.",
  })
})

router.post("/:id/restaurar", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador del paciente no es válido.",
    })
  }

  const { data, error } = await request.supabase
    .from("pacientes")
    .update({ archivado_at: null })
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .not("archivado_at", "is", null)
    .select(columnasPaciente)
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "restaurar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró un paciente archivado con ese identificador.",
    })
  }

  return response.status(200).json({
    data: mapearPaciente(data),
    message: "Paciente restaurado.",
  })
})

export { router as pacientesRouter, validarEntradaPaciente }
