import { HeartHandshake } from "lucide-react"

export function CaseStudy() {
  return (
    <section id="caso-real" className="bg-amber-950 py-16 text-white sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[0.65fr_1.35fr]">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-white/10">
          <HeartHandshake className="size-8" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-100">
            Caso real
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Una solución creada desde una necesidad real
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-amber-50/90">
            My Vision Care nació para apoyar a María Camila Mejía Rico, quien
            tiene una óptica y actualmente organiza gran parte de su trabajo de
            forma manual. La aplicación no solo permite consultar pacientes:
            también facilita registrar historias clínicas completas y generar
            una fórmula óptica con lo esencial del examen visual, para
            entregársela al paciente.
          </p>
          <a
            href="https://www.instagram.com/my.visioncare?avpt=MWt1YW94YjYzZ2N5NQ=="
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Conoce a la Dra. María Camila Mejía en Instagram"
            className="mt-5 inline-flex text-sm font-semibold text-amber-100 underline decoration-amber-100/60 underline-offset-4 hover:text-white hover:decoration-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/70"
          >
            Conoce a la Dra. María Camila Mejía
          </a>
        </div>
      </div>
    </section>
  )
}
