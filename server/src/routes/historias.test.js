import assert from "node:assert/strict"
import { test } from "node:test"
import { app } from "../app.js"
import { validarEntradaHistoria } from "./historias.js"

function historiaValida() {
  return {
    paciente: {
      nombreCompleto: "  Ana Pérez  ",
      tipoDocumento: "CC",
      numeroDocumento: "001234",
      edad: "28",
      sexo: "Femenino",
      telefono: "3001234567",
      direccion: "  ",
      ocupacion: "Diseñadora",
      afiliacion: "Particular",
      motivoConsulta: "  Visión borrosa  ",
      antecedentes: "  ",
    },
    examenVisual: {
      avSinCorreccion: { odLejos: "20/20" },
      avConCorreccion: { oiLejos: "20/20" },
      lensometria: { od: {}, oi: {} },
    },
    formulaFinal: {
      refraccion: { od: {}, oi: {} },
      prescripcion: { od: {}, oi: {} },
    },
    diagnosticos: [
      {
        codigo: "H52.1",
        nombre: "Miopía",
        tipo: "Principal",
      },
    ],
    recomendaciones: "  Control anual  ",
  }
}

test("valid clinical history input is normalized for the database function", () => {
  const result = validarEntradaHistoria(historiaValida())

  assert.deepEqual(result, {
    data: {
      paciente: {
        id: null,
        nombre_completo: "Ana Pérez",
        tipo_documento: "CC",
        numero_documento: "001234",
        telefono: "3001234567",
        direccion: null,
        ocupacion: "Diseñadora",
        afiliacion: "Particular",
      },
      historia: {
        edad_en_atencion: 28,
        sexo_en_atencion: "Femenino",
        motivo_consulta: "Visión borrosa",
        antecedentes: null,
        agudeza_visual_sin_correccion: { odLejos: "20/20" },
        agudeza_visual_con_correccion: { oiLejos: "20/20" },
        lensometria: { od: {}, oi: {} },
        refraccion: { od: {}, oi: {} },
        formula_final: {
          refraccion: { od: {}, oi: {} },
          prescripcion: { od: {}, oi: {} },
        },
        recomendaciones: "Control anual",
      },
      diagnosticos: [
        {
          codigo: "H52.1",
          esPrincipal: true,
          lateralidad: "No especificado",
        },
      ],
    },
  })

})

test("clinical history diagnoses accept eye laterality and reject unknown values", () => {
  const withLaterality = historiaValida()
  withLaterality.diagnosticos[0].lateralidad = "OI"

  const invalidLaterality = historiaValida()
  invalidLaterality.diagnosticos[0].lateralidad = "OS"

  assert.equal(
    validarEntradaHistoria(withLaterality).data.diagnosticos[0].lateralidad,
    "OI"
  )
  assert.equal(
    validarEntradaHistoria(invalidLaterality).error,
    "Uno de los diagnósticos no es válido."
  )
})

test("clinical history input rejects missing consultation reason and invalid age", () => {
  const missingReason = historiaValida()
  missingReason.paciente.motivoConsulta = " "

  const invalidAge = historiaValida()
  invalidAge.paciente.edad = "121"

  assert.equal(
    validarEntradaHistoria(missingReason).error,
    'El campo "paciente.motivoConsulta" es obligatorio.'
  )
  assert.equal(
    validarEntradaHistoria(invalidAge).error,
    'El campo "paciente.edad" debe estar entre 0 y 120.'
  )
})

test("clinical history input rejects ownership fields and repeated diagnoses", () => {
  const ownershipField = historiaValida()
  ownershipField.paciente.usuarioId = "another-user"

  const repeatedDiagnosis = historiaValida()
  repeatedDiagnosis.diagnosticos.push({
    codigo: "H52.1",
    nombre: "Miopía",
    tipo: "Relacionado",
  })

  assert.equal(
    validarEntradaHistoria(ownershipField).error,
    'El campo "paciente.usuarioId" no está permitido.'
  )
  assert.equal(
    validarEntradaHistoria(repeatedDiagnosis).error,
    "No se puede repetir un diagnóstico."
  )
})

test("GET /api/historias rejects requests without a bearer token", async () => {
  const server = app.listen(0)

  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve)
      server.once("error", reject)
    })

    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}/api/historias`)

    assert.equal(response.status, 401)
    assert.deepEqual(await response.json(), {
      error: "Se requiere un token Bearer válido.",
    })
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error)
          return
        }
        resolve()
      })
    })
  }
})
