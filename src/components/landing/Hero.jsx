import { ArrowDown, ArrowRight } from "lucide-react"

export function Hero({ loginHref }) {
  return (
    <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-stone-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full border border-amber-950/15 bg-amber-950/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-950">
            Gestión clínica para optometría
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
            My Vision Care
          </h1>
          <p className="mt-5 text-xl font-medium leading-8 text-stone-700 sm:text-2xl">
            Digitaliza la gestión de tu óptica o consultorio y organiza cada
            atención desde un solo lugar.
          </p>
          <p className="mt-4 max-w-xl text-base leading-7 text-stone-600">
            Crea historias clínicas, consulta pacientes y genera fórmulas
            ópticas listas para imprimir, sin depender de hojas dispersas.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={loginHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Ingresar
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="#como-funciona"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-6 text-sm font-semibold text-stone-800 shadow-xs hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Ver cómo funciona
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-5 rounded-[2rem] bg-amber-950/10 blur-2xl" />
          <div className="relative rounded-3xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/10 sm:p-8">
            <img
              src="/logo-completo.png"
              alt="My Vision Care"
              width="640"
              height="320"
              className="h-auto w-full object-contain"
            />
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-stone-50 p-4">
                <p className="font-semibold text-stone-950">Historial claro</p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  Información organizada por paciente.
                </p>
              </div>
              <div className="rounded-xl bg-stone-50 p-4">
                <p className="font-semibold text-stone-950">PDF listo</p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  Fórmulas listas para imprimir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
