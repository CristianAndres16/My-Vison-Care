import cors from "cors"
import express from "express"
import { requireAuth } from "./middleware/requireAuth.js"
import { historiasRouter } from "./routes/historias.js"
import { pacientesRouter } from "./routes/pacientes.js"

const app = express()
const frontendOrigin = process.env.FRONTEND_ORIGIN
const frontendOrigins = [
  frontendOrigin,
  process.env.NODE_ENV === "production"
    ? undefined
    : "http://localhost:5173",
  "https://my-vision-care.vercel.app",
].filter(Boolean)

if (!frontendOrigin && process.env.NODE_ENV === "production") {
  throw new Error("FRONTEND_ORIGIN must be configured in production")
}

app.use(
  cors({
    origin: frontendOrigins,
  })
)
app.use(express.json())

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    app: "My Vision Care API",
  })
})

app.get("/api/auth/me", requireAuth, (request, response) => {
  response.status(200).json({
    user: request.authUser,
  })
})

app.use("/api/pacientes", requireAuth, pacientesRouter)
app.use("/api/historias", requireAuth, historiasRouter)

export { app }
export default app
