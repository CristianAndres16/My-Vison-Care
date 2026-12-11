const steps = [
  {
    number: "01",
    title: "Ingresa al sistema",
    description: "Accede con la cuenta asignada al consultorio.",
  },
  {
    number: "02",
    title: "Busca o crea el paciente",
    description: "Consulta el directorio o inicia una nueva atención.",
  },
  {
    number: "03",
    title: "Completa la historia",
    description: "Registra el examen visual, refracción y diagnósticos.",
  },
  {
    number: "04",
    title: "Genera la fórmula",
    description: "Revisa la información y guarda o imprime el documento.",
  },
]

export function HowItWorks() {
  return (
    <section id="como-funciona" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-950">
            Cómo funciona
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
            Una atención organizada en cuatro pasos
          </h2>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.number}
              className="relative rounded-2xl border border-stone-200 p-6"
            >
              <span className="text-sm font-bold text-amber-950">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold text-stone-950">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
