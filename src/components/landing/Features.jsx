import { FileText, Glasses, Users } from "lucide-react"

const features = [
  {
    title: "Historias clínicas",
    description:
      "Registra datos del paciente, examen visual, refracción, diagnósticos y recomendaciones.",
    icon: FileText,
  },
  {
    title: "Directorio de pacientes",
    description:
      "Busca pacientes por nombre o documento y consulta sus historias anteriores.",
    icon: Users,
  },
  {
    title: "Fórmulas ópticas en PDF",
    description:
      "Genera una fórmula clara y ordenada, lista para imprimir o guardar en PDF.",
    icon: Glasses,
  },
]

export function Features() {
  return (
    <section id="funcionalidades" className="bg-stone-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-950">
            Funcionalidades
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
            Todo lo esencial para la atención optométrica
          </h2>
          <p className="mt-4 text-base leading-7 text-stone-600">
            Una interfaz enfocada en los procesos que más usa un consultorio
            optométrico.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-950/10 text-amber-950">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-stone-950">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-stone-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
