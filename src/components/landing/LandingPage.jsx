import { hasActivePersistedSession } from "@/lib/persistedSession"
import { CallToAction } from "./CallToAction"
import { CaseStudy } from "./CaseStudy"
import { Features } from "./Features"
import { Hero } from "./Hero"
import { HowItWorks } from "./HowItWorks"
import { LandingFooter } from "./LandingFooter"
import { LandingHeader } from "./LandingHeader"
import { ProblemSolution } from "./ProblemSolution"
import { Technologies } from "./Technologies"

export function LandingPage() {
  const loginHref = hasActivePersistedSession() ? "/panel" : "/login"

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <a
        href="#contenido-principal"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <LandingHeader loginHref={loginHref} />
      <main id="contenido-principal">
        <Hero loginHref={loginHref} />
        <ProblemSolution />
        <Features />
        <HowItWorks />
        <CaseStudy />
        <Technologies />
        <CallToAction loginHref={loginHref} />
      </main>
      <LandingFooter />
    </div>
  )
}
