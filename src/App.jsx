import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { LoaderCircle } from "lucide-react"

const AdminApp = lazy(() =>
  import("@/components/AdminApp").then((module) => ({
    default: module.AdminApp,
  }))
)

const LandingPage = lazy(() =>
  import("@/components/landing/LandingPage").then((module) => ({
    default: module.LandingPage,
  }))
)

function usePathname() {
  const [pathname, setPathname] = useState(() =>
    window.location.pathname.replace(/\/+$/, "") || "/"
  )

  useEffect(() => {
    function actualizarRuta() {
      setPathname(window.location.pathname.replace(/\/+$/, "") || "/")
    }

    window.addEventListener("popstate", actualizarRuta)
    return () => window.removeEventListener("popstate", actualizarRuta)
  }, [])

  return pathname
}

function RouteFallback() {
  return (
    <main
      role="status"
      className="flex min-h-screen items-center justify-center bg-stone-50 px-4"
    >
      <div className="flex items-center gap-3 text-sm text-stone-600">
        <LoaderCircle
          className="size-5 animate-spin text-amber-950"
          aria-hidden="true"
        />
        Cargando My Vision Care...
      </div>
    </main>
  )
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <section className="max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-950">
          Error 404
        </p>
        <h1 className="mt-3 text-2xl font-bold text-stone-950">
          Página no encontrada
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          La dirección que ingresaste no corresponde a una página de My Vision
          Care.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Volver al inicio
        </a>
      </section>
    </main>
  )
}

export default function App() {
  const pathname = usePathname()

  const navigate = useCallback((nextPath) => {
    window.history.pushState({}, "", nextPath)
    window.dispatchEvent(new PopStateEvent("popstate"))
  }, [])

  let route

  if (pathname === "/") {
    route = <LandingPage />
  } else if (pathname === "/login" || pathname === "/panel") {
    route = <AdminApp route={pathname} navigate={navigate} />
  } else {
    route = <NotFound />
  }

  return <Suspense fallback={<RouteFallback />}>{route}</Suspense>
}
