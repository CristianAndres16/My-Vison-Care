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
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/CristianAndres16/My-Vison-Care"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-medium text-stone-700 hover:text-amber-950 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            Ver repositorio en GitHub
          </a>
          <a
            href="https://www.instagram.com/my.visioncare?avpt=MWt1YW94YjYzZ2N5NQ=="
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir el Instagram de My Vision Care"
            className="inline-flex size-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 hover:border-amber-950 hover:bg-amber-950/10 hover:text-amber-950 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
