import { ExternalLink } from "lucide-react"

export function LandingFooter() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-stone-600 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-stone-950">
            Cristian A. Martines Espitia
          </p>
          <p className="mt-1">
            Proyecto Académico · Curso de Desarrollo Web y Aplicaciones Web con
            JavaScript Full Stack
          </p>
        </div>
        <a
          href="https://github.com/CristianAndres16/My-Vison-Care"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 font-medium text-stone-700 hover:text-amber-950 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Ver repositorio en GitHub
        </a>
      </div>
    </footer>
  )
}
