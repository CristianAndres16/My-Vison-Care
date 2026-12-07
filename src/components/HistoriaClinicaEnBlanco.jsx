import { ArrowLeft, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

export function HistoriaClinicaEnBlanco({ onVolver }) {
  return (
    <div className="space-y-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={onVolver}
          className="border-stone-300 text-stone-800 hover:bg-stone-100"
        >
          <ArrowLeft className="size-4" />
          Volver al inicio
        </Button>
        <Button type="button" onClick={() => window.print()}>
          <Printer className="size-4" />
          Imprimir hoja en blanco
        </Button>
      </div>

      <article className="mx-auto max-w-4xl rounded-xl border border-stone-200 bg-white p-6 text-xs text-stone-900 shadow-sm print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none">
        <header className="flex items-center justify-between gap-4 border-b-2 border-amber-950 pb-3">
          <img
            src="/logo-completo.png"
            alt="My Vision Care - Dra. Maria Camila Mejia"
            className="h-20 w-auto object-contain"
          />
          <div className="text-right">
            <h1 className="text-base font-bold uppercase">
              Historia clínica optométrica
            </h1>
            <p className="mt-1">Dra. Maria Camila Mejia · Optómetra</p>
            <p className="mt-2">Fecha: ____ / ____ / ______</p>
          </div>
        </header>

        <section className="mt-3">
          <h2 className="mb-1 font-bold uppercase text-amber-950">
            Información del paciente
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
            <p className="col-span-2 border-b border-stone-400 pb-1 sm:col-span-2">
              Nombre completo:
            </p>
            <p className="border-b border-stone-400 pb-1">Documento:</p>
            <p className="border-b border-stone-400 pb-1">Edad:</p>
            <p className="border-b border-stone-400 pb-1">Teléfono:</p>
            <p className="col-span-2 border-b border-stone-400 pb-1 sm:col-span-3">
              EPS / Afiliación:
            </p>
            <p className="col-span-2 border-b border-stone-400 pb-1 sm:col-span-4">
              Dirección:
            </p>
          </div>
        </section>

        <section className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Motivo de consulta
            </h2>
            <div className="h-12 rounded border border-stone-300" />
          </div>
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Antecedentes
            </h2>
            <div className="h-12 rounded border border-stone-300" />
          </div>
        </section>

        <section className="mt-3">
          <h2 className="mb-1 font-bold uppercase text-amber-950">
            Agudeza visual
          </h2>
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="bg-amber-950 text-white">
                <th className="border border-amber-950 px-2 py-1 text-left">
                  Evaluación
                </th>
                <th className="border border-amber-950 px-2 py-1">OD lejos</th>
                <th className="border border-amber-950 px-2 py-1">OD cerca</th>
                <th className="border border-amber-950 px-2 py-1">OI lejos</th>
                <th className="border border-amber-950 px-2 py-1">OI cerca</th>
              </tr>
            </thead>
            <tbody>
              {["Sin corrección", "Con corrección"].map((item) => (
                <tr key={item}>
                  <th className="border border-stone-300 px-2 py-2 text-left font-medium">
                    {item}
                  </th>
                  {Array.from({ length: 4 }, (_, index) => (
                    <td
                      key={index}
                      className="border border-stone-300 px-2 py-2"
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Refracción subjetiva
            </h2>
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-amber-950 text-white">
                  {["Ojo", "Esfera", "Cilindro", "Eje", "AV"].map((item) => (
                    <th
                      key={item}
                      className="border border-amber-950 px-1 py-1"
                    >
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {["OD", "OI"].map((item) => (
                  <tr key={item}>
                    <th className="border border-stone-300 px-1 py-2">
                      {item}
                    </th>
                    {Array.from({ length: 4 }, (_, index) => (
                      <td
                        key={index}
                        className="border border-stone-300 px-1 py-2"
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Fórmula final
            </h2>
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-amber-950 text-white">
                  {["Ojo", "Esfera", "Cilindro", "Eje", "AV", "Adición"].map(
                    (item) => (
                      <th
                        key={item}
                        className="border border-amber-950 px-1 py-1"
                      >
                        {item}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {["OD", "OI"].map((item) => (
                  <tr key={item}>
                    <th className="border border-stone-300 px-1 py-2">
                      {item}
                    </th>
                    {Array.from({ length: 5 }, (_, index) => (
                      <td
                        key={index}
                        className="border border-stone-300 px-1 py-2"
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-3">
          <div className="grid grid-cols-5 gap-3">
            {[
              "Tipo de lentes",
              "Tratamiento",
              "Color",
              "Forma de uso",
              "Próximo control",
            ].map((item) => (
              <p
                key={item}
                className="border-b border-stone-400 pb-1 font-semibold"
              >
                {item}:
              </p>
            ))}
          </div>
        </section>

        <section className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Diagnósticos
            </h2>
            <div className="h-12 rounded border border-stone-300" />
          </div>
          <div>
            <h2 className="mb-1 font-bold uppercase text-amber-950">
              Recomendaciones y observaciones
            </h2>
            <div className="h-12 rounded border border-stone-300" />
          </div>
        </section>

        <footer className="mt-6 border-t border-stone-300 pt-2 text-center">
          <p>Firma y sello: __________________________________________</p>
        </footer>
      </article>
    </div>
  )
}
