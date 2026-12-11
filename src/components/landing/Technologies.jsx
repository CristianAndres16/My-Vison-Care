const technologies = [
  "React + Vite",
  "Express + Node.js",
  "Supabase",
  "Vercel",
  "Tailwind CSS",
]

export function Technologies() {
  return (
    <section className="border-y border-stone-200 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-amber-950">
          Tecnologías utilizadas
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {technologies.map((technology) => (
            <span
              key={technology}
              className="rounded-full border border-stone-200 bg-stone-50 px-4 py-2 text-sm font-medium text-stone-700"
            >
              {technology}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
