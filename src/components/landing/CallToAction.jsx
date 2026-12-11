import { ArrowRight } from "lucide-react"

export function CallToAction({ loginHref }) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl bg-amber-950 px-6 py-10 text-center text-white sm:px-10 sm:py-14">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Lleva tu gestión optométrica a un solo lugar
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-amber-100/90">
            Ingresa al sistema para consultar historias, organizar pacientes y
            generar fórmulas ópticas.
          </p>
          <a
            href={loginHref}
            className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-stone-950 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/70"
          >
            Ingresar a My Vision Care
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
