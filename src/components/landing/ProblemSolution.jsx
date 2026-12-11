import { AlertTriangle, CheckCircle2 } from "lucide-react"

export function ProblemSolution() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-950">
            Problema y solución
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
            Menos papeleo, más tiempo para atender
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
            <AlertTriangle
              className="size-6 text-amber-950"
              aria-hidden="true"
            />
            <h3 className="mt-4 text-xl font-semibold text-stone-950">
              La información suele quedar dispersa
            </h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              Muchas ópticas manejan historias clínicas y fórmulas en papel,
              archivos sueltos o hojas de Excel. Esto dificulta encontrar
              consultas anteriores y mantener una atención constante.
            </p>
          </article>

          <article className="rounded-2xl border border-amber-950/20 bg-amber-950/[0.04] p-6 sm:p-8">
            <CheckCircle2
              className="size-6 text-amber-950"
              aria-hidden="true"
            />
            <h3 className="mt-4 text-xl font-semibold text-stone-950">
              Una gestión clínica más sencilla
            </h3>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              My Vision Care reúne los datos de atención, el directorio de
              pacientes y las fórmulas ópticas en una plataforma accesible desde
              el navegador.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}
