import assert from "node:assert/strict"
import { test } from "node:test"
import { app } from "../app.js"
import { validarEntradaPaciente } from "./pacientes.js"

test("valid patient input is trimmed and mapped to database fields", () => {
  const result = validarEntradaPaciente({
    nombreCompleto: "  Ana Pérez  ",
    tipoDocumento: "CC",
    numeroDocumento: "001234",
    telefono: "  ",
  })

  assert.deepEqual(result, {
    data: {
      nombre_completo: "Ana Pérez",
      tipo_documento: "CC",
      numero_documento: "001234",
      telefono: null,
      direccion: null,
      ocupacion: null,
      afiliacion: null,
    },
  })
})

test("patient input rejects invalid document types and ownership fields", () => {
  const invalidDocumentType = validarEntradaPaciente({
    nombreCompleto: "Ana Pérez",
    tipoDocumento: "XX",
    numeroDocumento: "123",
  })
  const ownershipField = validarEntradaPaciente({
    nombreCompleto: "Ana Pérez",
    tipoDocumento: "CC",
    numeroDocumento: "123",
    usuarioId: "another-user",
  })

  assert.equal(invalidDocumentType.error, "El tipo de documento no es válido.")
  assert.equal(
    ownershipField.error,
    'El campo "usuarioId" no está permitido.'
  )
})

test("patient updates require at least one supported field", () => {
  assert.deepEqual(validarEntradaPaciente({}, true), {
    error: "Incluye al menos un campo para actualizar.",
  })
})

test("GET /api/pacientes rejects requests without a bearer token", async () => {
  const server = app.listen(0)

  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve)
      server.once("error", reject)
    })

    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}/api/pacientes`)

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
