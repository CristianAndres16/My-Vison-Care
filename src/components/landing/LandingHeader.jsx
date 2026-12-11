export function LandingHeader({ loginHref }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="Ir al inicio de My Vision Care"
        >
          <img
            src="/logo-icono.png"
            alt=""
            width="40"
            height="40"
            className="size-10 rounded-lg object-contain"
          />
          <span className="text-sm font-bold text-stone-950 sm:text-base">
            My Vision Care
          </span>
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex"
        >
          <a className="hover:text-amber-950" href="#funcionalidades">
            Funcionalidades
          </a>
          <a className="hover:text-amber-950" href="#como-funciona">
            Cómo funciona
          </a>
          <a className="hover:text-amber-950" href="#caso-real">
            Caso real
          </a>
        </nav>

        <a
          href={loginHref}
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Ingresar
        </a>
      </div>
    </header>
  )
}
