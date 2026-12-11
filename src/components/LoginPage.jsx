import { useState } from "react"
import { AlertCircle, Eye, EyeOff, LockKeyhole } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function LoginPage({
  error,
  isSubmitting,
  onLogin,
  onNavigateToLanding,
}) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    onLogin({ email: email.trim(), password })
  }

  function handleLandingNavigation(event) {
    event.preventDefault()
    onNavigateToLanding()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
      <section className="w-full max-w-md">
        <a
          href="/"
          onClick={handleLandingNavigation}
          aria-label="Volver a la página principal de My Vision Care"
          className="mb-6 flex flex-col items-center rounded-lg text-center cursor-pointer hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <img
            src="/logo-icono.png"
            alt=""
            className="mb-3 size-14 rounded-xl object-contain"
          />
          <span className="text-sm font-semibold text-amber-950">
            My Vision Care
          </span>
        </a>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-amber-950/10 text-amber-950">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-950">
              Iniciar sesión
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Usa las credenciales de la cuenta que te fue asignada. La cuenta
              de demostración solo permite consultar e imprimir.
            </p>
          </div>

          <a
            href="/"
            onClick={handleLandingNavigation}
            aria-label="Volver al inicio de My Vision Care"
            className="mb-5 inline-flex items-center text-sm font-medium text-amber-950 cursor-pointer hover:text-amber-800 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            ← Volver al inicio
          </a>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-stone-800"
              >
                Correo electrónico
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-stone-800"
              >
                Contraseña
              </label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="pr-11"
                  required
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-stone-500 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-900"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  aria-pressed={showPassword}
                  disabled={isSubmitting}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-900"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || !email.trim() || !password}
            >
              {isSubmitting ? "Verificando acceso..." : "Ingresar"}
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs leading-5 text-stone-500">
          Acceso disponible únicamente para cuentas autorizadas.
        </p>
      </section>
    </main>
  )
}
