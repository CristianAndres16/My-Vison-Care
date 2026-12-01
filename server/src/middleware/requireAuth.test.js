import assert from "node:assert/strict"
import { test } from "node:test"
import { app } from "../app.js"

test("GET /api/auth/me rejects requests without a bearer token", async () => {
  const server = app.listen(0)

  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve)
      server.once("error", reject)
    })

    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}/api/auth/me`)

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

test("GET /api/auth/me reports missing Supabase configuration", async () => {
  const previousUrl = process.env.SUPABASE_URL
  const previousKey = process.env.SUPABASE_PUBLISHABLE_KEY
  delete process.env.SUPABASE_URL
  delete process.env.SUPABASE_PUBLISHABLE_KEY

  const server = app.listen(0)

  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve)
      server.once("error", reject)
    })

    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}/api/auth/me`, {
      headers: {
        Authorization: "Bearer test-token",
      },
    })

    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), {
      error: "La autenticación no está configurada en el servidor.",
    })
  } finally {
    if (previousUrl === undefined) {
      delete process.env.SUPABASE_URL
    } else {
      process.env.SUPABASE_URL = previousUrl
    }

    if (previousKey === undefined) {
      delete process.env.SUPABASE_PUBLISHABLE_KEY
    } else {
      process.env.SUPABASE_PUBLISHABLE_KEY = previousKey
    }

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
