import { Router } from "express"
import { validarEntradaPaciente } from "./pacientes.js"
import {
  esUuidValido,
  parsearEnteroPositivo,
} from "../utils/validacion.js"
import { requireWriteAccess } from "../middleware/requireAuth.js"

const router = Router()
const camposPacientePermitidos = new Set([
  "id",
  "nombreCompleto",
  "tipoDocumento",
  "numeroDocumento",
  "telefono",
  "direccion",
  "ocupacion",
  "afiliacion",
  "edad",
  "sexo",
  "motivoConsulta",
  "antecedentes",
])
const camposHistoriaPermitidos = new Set([
  "paciente",
  "examenVisual",
  "formulaFinal",
  "diagnosticos",
  "recomendaciones",
])
const columnasHistoria =
  "id,paciente_id,usuario_id,fecha_atencion,edad_en_atencion,sexo_en_atencion,motivo_consulta,antecedentes,agudeza_visual_sin_correccion,agudeza_visual_con_correccion,lensometria,refraccion,formula_final,recomendaciones,archivado_at,created_at,updated_at"
const columnasPaciente =
  "id,nombre_completo,tipo_documento,numero_documento,telefono,direccion,ocupacion,afiliacion,archivado_at"

function esObjeto(valor) {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor)
}

function textoOpcional(valor, campo) {
  if (valor === undefined || valor === null || valor === "") {
    return { data: null }
  }

  if (typeof valor !== "string") {
    return { error: `El campo "${campo}" debe ser texto.` }
  }

  return { data: valor.trim() || null }
}

function validarEntradaHistoria(body) {
  if (!esObjeto(body)) {
    return { error: "El cuerpo de la solicitud debe ser un objeto JSON." }
  }

  const campoDesconocido = Object.keys(body).find(
    (campo) => !camposHistoriaPermitidos.has(campo)
  )

  if (campoDesconocido) {
    return { error: `El campo "${campoDesconocido}" no está permitido.` }
  }

  if (!esObjeto(body.paciente)) {
    return { error: 'El campo "paciente" debe ser un objeto JSON.' }
  }

  const campoPacienteDesconocido = Object.keys(body.paciente).find(
    (campo) => !camposPacientePermitidos.has(campo)
  )

  if (campoPacienteDesconocido) {
    return {
      error: `El campo "paciente.${campoPacienteDesconocido}" no está permitido.`,
    }
  }

  if (
    body.paciente.id !== undefined &&
    !esUuidValido(body.paciente.id)
  ) {
    return { error: "El identificador del paciente no es válido." }
  }

  const pacienteValidado = validarEntradaPaciente({
    nombreCompleto: body.paciente.nombreCompleto,
    tipoDocumento: body.paciente.tipoDocumento,
    numeroDocumento: body.paciente.numeroDocumento,
    telefono: body.paciente.telefono,
    direccion: body.paciente.direccion,
    ocupacion: body.paciente.ocupacion,
    afiliacion: body.paciente.afiliacion,
  })

  if (pacienteValidado.error) {
    return pacienteValidado
  }

  if (
    typeof body.paciente.motivoConsulta !== "string" ||
    !body.paciente.motivoConsulta.trim()
  ) {
    return { error: 'El campo "paciente.motivoConsulta" es obligatorio.' }
  }

  let edad = null
  const edadEntrada = body.paciente.edad

  if (edadEntrada !== undefined && edadEntrada !== null && edadEntrada !== "") {
    const edadNumero =
      typeof edadEntrada === "number"
        ? edadEntrada
        : typeof edadEntrada === "string" && /^\d{1,3}$/.test(edadEntrada)
          ? Number(edadEntrada)
          : NaN

    if (
      !Number.isSafeInteger(edadNumero) ||
      edadNumero < 0 ||
      edadNumero > 120
    ) {
      return { error: 'El campo "paciente.edad" debe estar entre 0 y 120.' }
    }

    edad = edadNumero
  }

  const sexo = textoOpcional(body.paciente.sexo, "paciente.sexo")

  if (sexo.error) {
    return sexo
  }

  if (sexo.data !== null && !["Femenino", "Masculino"].includes(sexo.data)) {
    return { error: 'El campo "paciente.sexo" no es válido.' }
  }

  const antecedentes = textoOpcional(
    body.paciente.antecedentes,
    "paciente.antecedentes"
  )

  if (antecedentes.error) {
    return antecedentes
  }

  if (!esObjeto(body.examenVisual)) {
    return { error: 'El campo "examenVisual" debe ser un objeto JSON.' }
  }

  for (const campo of [
    "avSinCorreccion",
    "avConCorreccion",
    "lensometria",
  ]) {
    if (!esObjeto(body.examenVisual[campo])) {
      return {
        error: `El campo "examenVisual.${campo}" debe ser un objeto JSON.`,
      }
    }
  }

  if (!esObjeto(body.formulaFinal)) {
    return { error: 'El campo "formulaFinal" debe ser un objeto JSON.' }
  }

  for (const campo of ["refraccion", "prescripcion"]) {
    if (!esObjeto(body.formulaFinal[campo])) {
      return {
        error: `El campo "formulaFinal.${campo}" debe ser un objeto JSON.`,
      }
    }
  }

  const recomendaciones = textoOpcional(
    body.recomendaciones,
    "recomendaciones"
  )

  if (recomendaciones.error) {
    return recomendaciones
  }

  const diagnosticos = body.diagnosticos ?? []

  if (!Array.isArray(diagnosticos)) {
    return { error: 'El campo "diagnosticos" debe ser una lista.' }
  }

  const codigosDiagnosticos = new Set()
  const lateralidadesValidas = new Set([
    "OD",
    "OI",
    "AO",
    "No especificado",
  ])
  let cantidadPrincipales = 0
  const diagnosticosValidados = []

  for (const diagnostico of diagnosticos) {
    const lateralidad = diagnostico?.lateralidad ?? "No especificado"

    if (
      !esObjeto(diagnostico) ||
      typeof diagnostico.codigo !== "string" ||
      !/^[A-Z]\d{2}(?:\.\d{1,2})?$/i.test(diagnostico.codigo.trim()) ||
      !["Principal", "Relacionado"].includes(diagnostico.tipo) ||
      !lateralidadesValidas.has(lateralidad)
    ) {
      return { error: "Uno de los diagnósticos no es válido." }
    }

    const codigo = diagnostico.codigo.trim().toUpperCase()

    if (codigosDiagnosticos.has(codigo)) {
      return { error: "No se puede repetir un diagnóstico." }
    }

    codigosDiagnosticos.add(codigo)

    const esPrincipal = diagnostico.tipo === "Principal"
    if (esPrincipal) {
      cantidadPrincipales += 1
    }

    diagnosticosValidados.push({ codigo, esPrincipal, lateralidad })
  }

  if (cantidadPrincipales > 1) {
    return { error: "Solo se permite un diagnóstico principal." }
  }

  return {
    data: {
      paciente: {
        id: body.paciente.id ?? null,
        nombre_completo: pacienteValidado.data.nombre_completo,
        tipo_documento: pacienteValidado.data.tipo_documento,
        numero_documento: pacienteValidado.data.numero_documento,
        telefono: pacienteValidado.data.telefono,
        direccion: pacienteValidado.data.direccion,
        ocupacion: pacienteValidado.data.ocupacion,
        afiliacion: pacienteValidado.data.afiliacion,
      },
      historia: {
        edad_en_atencion: edad,
        sexo_en_atencion: sexo.data,
        motivo_consulta: body.paciente.motivoConsulta.trim(),
        antecedentes: antecedentes.data,
        agudeza_visual_sin_correccion: body.examenVisual.avSinCorreccion,
        agudeza_visual_con_correccion: body.examenVisual.avConCorreccion,
        lensometria: body.examenVisual.lensometria,
        refraccion: body.formulaFinal.refraccion,
        formula_final: body.formulaFinal,
        recomendaciones: recomendaciones.data,
      },
      diagnosticos: diagnosticosValidados,
    },
  }
}

function responderErrorBaseDatos(response, error, operacion) {
  if (error.code === "23505") {
    return response.status(409).json({
      error:
        "Ya existe un paciente con ese tipo y número de documento o la historia ya contiene ese diagnóstico.",
    })
  }

  if (error.code === "23503") {
    return response.status(400).json({
      error: "Uno de los diagnósticos seleccionados no está disponible.",
    })
  }

  if (error.code === "P0001") {
    return response.status(409).json({
      error:
        "El paciente está archivado. Restáuralo antes de registrar una atención.",
    })
  }

  if (error.code === "P0002") {
    return response.status(404).json({
      error: "No se encontró la historia o el paciente solicitado.",
    })
  }

  console.error(
    `Error al ${operacion} historia clínica`,
    error.code || "desconocido"
  )
  return response.status(500).json({
    error: `No fue posible ${operacion} la historia clínica.`,
  })
}

function mapearHistoria(historia, paciente, relacionesDiagnosticos) {
  const diagnosticos = relacionesDiagnosticos
    .slice()
    .sort(
      (a, b) => Number(b.es_principal) - Number(a.es_principal)
    )
    .map((relacion) => ({
      codigo: relacion.diagnostico.codigo,
      nombre: relacion.diagnostico.nombre,
      tipo: relacion.es_principal ? "Principal" : "Relacionado",
      lateralidad: relacion.lateralidad ?? "No especificado",
    }))

  return {
    id: historia.id,
    fecha: new Date(historia.fecha_atencion).toLocaleDateString("es-CO"),
    paciente: {
      id: paciente.id,
      nombreCompleto: paciente.nombre_completo,
      tipoDocumento: paciente.tipo_documento,
      numeroDocumento: paciente.numero_documento,
      telefono: paciente.telefono ?? "",
      direccion: paciente.direccion ?? "",
      ocupacion: paciente.ocupacion ?? "",
      afiliacion: paciente.afiliacion ?? "",
      edad:
        historia.edad_en_atencion === null
          ? ""
          : String(historia.edad_en_atencion),
      sexo: historia.sexo_en_atencion ?? "",
      motivoConsulta: historia.motivo_consulta,
      antecedentes: historia.antecedentes ?? "",
    },
    examenVisual: {
      avSinCorreccion: historia.agudeza_visual_sin_correccion,
      avConCorreccion: historia.agudeza_visual_con_correccion,
      lensometria: historia.lensometria,
    },
    formulaFinal: historia.formula_final,
    diagnosticos,
    recomendaciones: historia.recomendaciones ?? "",
  }
}

async function cargarRelacionesHistorias(supabase, usuarioId, historias) {
  if (historias.length === 0) {
    return { data: [] }
  }

  const historiaIds = historias.map((historia) => historia.id)
  const pacienteIds = [...new Set(historias.map((historia) => historia.paciente_id))]

  const { data: pacientes, error: errorPacientes } = await supabase
    .from("pacientes")
    .select(columnasPaciente)
    .eq("usuario_id", usuarioId)
    .in("id", pacienteIds)

  if (errorPacientes) {
    return { error: errorPacientes }
  }

  const { data: relaciones, error: errorRelaciones } = await supabase
    .from("historia_diagnosticos")
    .select("historia_id,codigo_cie10,es_principal,lateralidad")
    .in("historia_id", historiaIds)

  if (errorRelaciones) {
    return { error: errorRelaciones }
  }

  const codigos = [...new Set(relaciones.map((relacion) => relacion.codigo_cie10))]
  let diagnosticosCatalogo = []

  if (codigos.length > 0) {
    const { data, error } = await supabase
      .from("diagnosticos_cie10")
      .select("codigo,nombre")
      .in("codigo", codigos)

    if (error) {
      return { error }
    }

    diagnosticosCatalogo = data
  }

  const pacientesPorId = new Map(pacientes.map((paciente) => [paciente.id, paciente]))
  const diagnosticosPorCodigo = new Map(
    diagnosticosCatalogo.map((diagnostico) => [diagnostico.codigo, diagnostico])
  )
  const relacionesPorHistoria = new Map()

  for (const relacion of relaciones) {
    const diagnostico = diagnosticosPorCodigo.get(relacion.codigo_cie10)

    if (!diagnostico) {
      return {
        error: {
          code: "CATALOGO_INCOMPLETO",
        },
      }
    }

    const lista = relacionesPorHistoria.get(relacion.historia_id) ?? []
    lista.push({ ...relacion, diagnostico })
    relacionesPorHistoria.set(relacion.historia_id, lista)
  }

  const resultado = []

  for (const historia of historias) {
    const paciente = pacientesPorId.get(historia.paciente_id)

    if (!paciente) {
      return {
        error: {
          code: "PACIENTE_NO_ENCONTRADO",
        },
      }
    }

    resultado.push(
      mapearHistoria(
        historia,
        paciente,
        relacionesPorHistoria.get(historia.id) ?? []
      )
    )
  }

  return { data: resultado }
}

async function obtenerHistoriaActiva(request, historiaId) {
  const { data: historia, error } = await request.supabase
    .from("historias_clinicas")
    .select(columnasHistoria)
    .eq("id", historiaId)
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .maybeSingle()

  if (error || !historia) {
    return { data: null, error }
  }

  const resultado = await cargarRelacionesHistorias(
    request.supabase,
    request.authUser.id,
    [historia]
  )

  if (resultado.error) {
    return { data: null, error: resultado.error }
  }

  return { data: resultado.data[0] }
}

async function guardarHistoria(request, response, historiaId, entrada) {
  const { data: id, error } = await request.supabase.rpc(
    "guardar_historia_clinica",
    {
      p_historia_id: historiaId,
      p_datos: entrada,
    }
  )

  if (error) {
    return responderErrorBaseDatos(
      response,
      error,
      historiaId ? "actualizar" : "guardar"
    )
  }

  const resultado = await obtenerHistoriaActiva(request, id)

  if (resultado.error || !resultado.data) {
    return responderErrorBaseDatos(
      response,
      resultado.error || { code: "P0002" },
      "consultar"
    )
  }

  return response
    .status(historiaId ? 200 : 201)
    .json({ data: resultado.data })
}

router.get("/", async (request, response) => {
  const page = parsearEnteroPositivo(request.query.page, 1)
  const pageSize = parsearEnteroPositivo(request.query.pageSize, 50)

  if (page === null || pageSize === null || pageSize > 100) {
    return response.status(400).json({
      error: "Usa una página positiva y un pageSize entre 1 y 100.",
    })
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  if (!Number.isSafeInteger(to)) {
    return response.status(400).json({
      error: "La página solicitada está fuera del rango permitido.",
    })
  }

  const { data: historias, error, count } = await request.supabase
    .from("historias_clinicas")
    .select(columnasHistoria, { count: "exact" })
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .order("fecha_atencion", { ascending: false })
    .range(from, to)

  if (error) {
    return responderErrorBaseDatos(response, error, "consultar")
  }

  const resultado = await cargarRelacionesHistorias(
    request.supabase,
    request.authUser.id,
    historias
  )

  if (resultado.error) {
    return responderErrorBaseDatos(response, resultado.error, "consultar")
  }

  return response.status(200).json({
    data: resultado.data,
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
      error: "El identificador de la historia no es válido.",
    })
  }

  const resultado = await obtenerHistoriaActiva(request, request.params.id)

  if (resultado.error) {
    return responderErrorBaseDatos(response, resultado.error, "consultar")
  }

  if (!resultado.data) {
    return response.status(404).json({
      error: "No se encontró la historia clínica.",
    })
  }

  return response.status(200).json({ data: resultado.data })
})

router.post("/", requireWriteAccess, async (request, response) => {
  const entrada = validarEntradaHistoria(request.body)

  if (entrada.error) {
    return response.status(400).json({ error: entrada.error })
  }

  return guardarHistoria(request, response, null, entrada.data)
})

router.patch("/:id", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador de la historia no es válido.",
    })
  }

  const entrada = validarEntradaHistoria(request.body)

  if (entrada.error) {
    return response.status(400).json({ error: entrada.error })
  }

  return guardarHistoria(request, response, request.params.id, entrada.data)
})

router.delete("/:id", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador de la historia no es válido.",
    })
  }

  const { data, error } = await request.supabase
    .from("historias_clinicas")
    .update({ archivado_at: new Date().toISOString() })
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .is("archivado_at", null)
    .select("id,archivado_at")
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "archivar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró una historia activa con ese identificador.",
    })
  }

  return response.status(200).json({
    data,
    message: "Historia clínica archivada.",
  })
})

router.post("/:id/restaurar", requireWriteAccess, async (request, response) => {
  if (!esUuidValido(request.params.id)) {
    return response.status(400).json({
      error: "El identificador de la historia no es válido.",
    })
  }

  const { data, error } = await request.supabase
    .from("historias_clinicas")
    .update({ archivado_at: null })
    .eq("id", request.params.id)
    .eq("usuario_id", request.authUser.id)
    .not("archivado_at", "is", null)
    .select("id,archivado_at")
    .maybeSingle()

  if (error) {
    return responderErrorBaseDatos(response, error, "restaurar")
  }

  if (!data) {
    return response.status(404).json({
      error: "No se encontró una historia archivada con ese identificador.",
    })
  }

  return response.status(200).json({
    data,
    message: "Historia clínica restaurada.",
  })
})

export { router as historiasRouter, validarEntradaHistoria }
