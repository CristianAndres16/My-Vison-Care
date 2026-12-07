import { useState } from "react"
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Glasses,
  Printer,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { mostrarCodigoCie10 } from "@/data/cie10Optometria"

export function DocumentosClinicos({
  datos,
  onVolverAEditar,
  onNuevaConsulta,
  soloLectura = false,
}) {
  const [tipoDocumento, setTipoDocumento] = useState("formula")

  const {
    paciente,
    examenVisual,
    formulaFinal,
    diagnosticos = [],
    recomendaciones = "",
    fecha,
  } = datos

  const ojos = [
    { id: "od", nombre: "OD (Derecho)" },
    { id: "oi", nombre: "OI (Izquierdo)" },
  ]
  const tratamiento =
    formulaFinal.tratamiento === "Otro"
      ? formulaFinal.tratamientoDetalle || "Otro"
      : formulaFinal.tratamiento || formulaFinal.tratamientos || "Estándar"
  const color =
    formulaFinal.color === "Otro"
      ? formulaFinal.colorDetalle || "Otro"
      : formulaFinal.color || "—"

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onVolverAEditar}
            className="border-stone-300 text-stone-800 hover:bg-stone-100"
          >
            <ArrowLeft className="size-4" />
            {soloLectura ? "Volver al historial" : "Volver a editar"}
          </Button>

          <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setTipoDocumento("formula")}
              aria-pressed={tipoDocumento === "formula"}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tipoDocumento === "formula"
                  ? "bg-amber-950 text-white shadow-xs"
                  : "text-stone-700 hover:text-stone-950"
              }`}
            >
              <Glasses className="size-3.5" />
              Fórmula Óptica (Paciente)
            </button>
            <button
              type="button"
              onClick={() => setTipoDocumento("historia")}
              aria-pressed={tipoDocumento === "historia"}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tipoDocumento === "historia"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "text-stone-700 hover:text-stone-950"
              }`}
            >
              <FileText className="size-3.5" />
              Historia Clínica Completa
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" onClick={() => window.print()}>
            <Printer className="size-4" />
            Imprimir / Guardar PDF
          </Button>
          {!soloLectura && (
            <Button
              type="button"
              variant="outline"
              onClick={onNuevaConsulta}
              className="border-stone-300 text-stone-800 hover:bg-stone-100"
            >
              <CheckCircle2 className="size-4" />
              Finalizar atención
            </Button>
          )}
        </div>
      </div>

      <article className="mx-auto max-w-4xl rounded-xl border border-stone-200 bg-white p-8 shadow-sm print:max-w-none print:border-none print:p-0 print:shadow-none">
        {soloLectura && (
          <p className="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
            DEMOSTRACIÓN · Datos ficticios · Sin validez clínica
          </p>
        )}
        <header className="flex flex-col items-start justify-between gap-4 border-b-2 border-amber-950 pb-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-56 items-center overflow-hidden bg-white">
            <img
              src="/logo-completo.png"
              alt="My Vision Care - Dra. Maria Camila Mejia"
              className="h-44 w-auto object-contain contrast-125 brightness-105 mix-blend-multiply"
            />
          </div>

          <div className="text-left sm:text-right">
            <h1 className="text-lg font-bold uppercase tracking-wide text-stone-950">
              {tipoDocumento === "formula"
                ? "Fórmula Óptica"
                : "Historia Clínica Optométrica"}
            </h1>
            <p className="text-xs font-medium text-stone-600">
              Dra. Maria Camila Mejia · Optómetra
            </p>
            <p className="text-xs text-stone-500">
              Fecha de atención:{" "}
              <strong className="text-stone-800">{fecha || "—"}</strong>
            </p>
          </div>
        </header>

        <section className="mt-5 rounded-lg border border-stone-200 bg-stone-50/70 p-4 text-xs">
          <h2 className="mb-2 font-bold uppercase tracking-wider text-amber-950">
            Datos del Paciente
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
            <div>
              <span className="text-stone-500">Nombre: </span>
              <strong className="text-stone-900">
                {paciente.nombreCompleto || "—"}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">Documento: </span>
              <strong className="text-stone-900">
                {paciente.tipoDocumento} {paciente.numeroDocumento || "—"}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">Edad / Sexo: </span>
              <strong className="text-stone-900">
                {paciente.edad ? `${paciente.edad} años` : "—"}
                {paciente.sexo ? ` · ${paciente.sexo}` : ""}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">Teléfono: </span>
              <strong className="text-stone-900">
                {paciente.telefono || "—"}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">Ocupación: </span>
              <strong className="text-stone-900">
                {paciente.ocupacion || "—"}
              </strong>
            </div>
            <div>
              <span className="text-stone-500">Afiliación: </span>
              <strong className="text-stone-900">
                {paciente.afiliacion || "Particular"}
              </strong>
            </div>
          </div>
        </section>

        {tipoDocumento === "historia" && (
          <section className="mt-5 space-y-5 text-xs">
            <div className="rounded-lg border border-stone-200 p-4">
              <h2 className="mb-2 font-bold uppercase tracking-wider text-stone-900">
                Anamnesis y Antecedentes
              </h2>
              <p className="mb-1">
                <strong className="text-stone-700">Motivo de consulta: </strong>
                {paciente.motivoConsulta || "Sin registrar"}
              </p>
              <p>
                <strong className="text-stone-700">Antecedentes: </strong>
                {paciente.antecedentes || "Sin registrar"}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-stone-200 p-3">
                <h3 className="mb-2 font-bold uppercase text-stone-900">
                  Agudeza Visual (SC / CC)
                </h3>
                <p>
                  <strong>Sin Corrección:</strong> OD Lejos{" "}
                  {examenVisual.avSinCorreccion.odLejos || "—"} / Cerca{" "}
                  {examenVisual.avSinCorreccion.odCerca || "—"} | OI Lejos{" "}
                  {examenVisual.avSinCorreccion.oiLejos || "—"} / Cerca{" "}
                  {examenVisual.avSinCorreccion.oiCerca || "—"}
                </p>
                <p className="mt-1">
                  <strong>Con Corrección:</strong> OD Lejos{" "}
                  {examenVisual.avConCorreccion.odLejos || "—"} / Cerca{" "}
                  {examenVisual.avConCorreccion.odCerca || "—"} | OI Lejos{" "}
                  {examenVisual.avConCorreccion.oiLejos || "—"} / Cerca{" "}
                  {examenVisual.avConCorreccion.oiCerca || "—"}
                </p>
              </div>

              <div className="rounded-lg border border-stone-200 p-3">
                <h3 className="mb-2 font-bold uppercase text-stone-900">
                  Lensometría (Fórmula Anterior)
                </h3>
                {ojos.map(({ id, nombre }) => (
                  <p key={id} className={id === "oi" ? "mt-1" : ""}>
                    <strong>{nombre}:</strong> Esf{" "}
                    {examenVisual.lensometria[id].esfera || "—"} | Cil{" "}
                    {examenVisual.lensometria[id].cilindro || "—"} | Eje{" "}
                    {examenVisual.lensometria[id].eje || "—"} | ADD{" "}
                    {examenVisual.lensometria[id].add || "—"}
                  </p>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mt-5">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-950">
            Prescripción Óptica Final
          </h2>
          <div className="overflow-x-auto print:overflow-visible">
            <table className="clinical-document-table w-full border-collapse border border-stone-300 text-center text-xs tabular-nums print:break-inside-avoid">
              <thead>
                <tr className="bg-amber-950 text-white">
                  <th className="border border-stone-300 px-2 py-2">Ojo</th>
                  <th className="border border-stone-300 px-2 py-2">Esfera</th>
                  <th className="border border-stone-300 px-2 py-2">Cilindro</th>
                  <th className="border border-stone-300 px-2 py-2">Eje</th>
                  <th className="border border-stone-300 px-2 py-2">AV</th>
                  <th className="border border-stone-300 px-2 py-2">Adición</th>
                  <th className="border border-stone-300 px-2 py-2">DP (mm)</th>
                  <th className="border border-stone-300 px-2 py-2">Altura</th>
                </tr>
              </thead>
              <tbody>
                {ojos.map(({ id, nombre }) => {
                  const ojo = formulaFinal.prescripcion[id]
                  return (
                    <tr key={id}>
                      <th
                        scope="row"
                        className="border border-stone-300 px-2 py-2 font-semibold"
                      >
                        {nombre}
                      </th>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.esfera || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.cilindro || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.eje || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.av || formulaFinal.refraccion?.[id]?.av || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.add || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.dp || "—"}
                      </td>
                      <td className="border border-stone-300 px-2 py-2">
                        {ojo.altura || "—"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-semibold text-stone-500">Tipo de lentes</dt>
              <dd>{formulaFinal.tipoLentes || "—"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-500">
                Tratamiento
              </dt>
              <dd>{tratamiento}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-500">Color</dt>
              <dd>{color}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-500">
                Forma de uso
              </dt>
              <dd>{formulaFinal.usoDispositivo || "—"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-500">Próximo control</dt>
              <dd>{formulaFinal.proximoControl || "—"}</dd>
            </div>
          </dl>
        </section>

        {tipoDocumento === "historia" && (
          <section className="mt-5 space-y-3 text-xs">
            <div className="rounded-lg border border-stone-200 p-4">
              <h2 className="mb-2 font-bold uppercase tracking-wider text-stone-900">
                Diagnósticos (CIE-10)
              </h2>
              {diagnosticos.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5">
                  {diagnosticos.map((diagnostico) => (
                    <li key={diagnostico.codigo || diagnostico.nombre}>
                      {diagnostico.codigo
                        ? `${mostrarCodigoCie10(diagnostico.codigo)} · `
                        : ""}
                      {diagnostico.nombre}
                      {diagnostico.lateralidad &&
                      diagnostico.lateralidad !== "No especificado"
                        ? ` · ${diagnostico.lateralidad}`
                        : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Sin diagnósticos registrados</p>
              )}
            </div>

            <div className="rounded-lg border border-stone-200 p-4">
              <h2 className="mb-2 font-bold uppercase tracking-wider text-stone-900">
                Recomendaciones y Observaciones
              </h2>
              <p className="whitespace-pre-wrap">
                {recomendaciones ||
                  "Seguir indicaciones de uso y control periódico."}
              </p>
            </div>
          </section>
        )}

        <footer className="mt-8 border-t border-stone-200 pt-4 text-center text-xs text-stone-600">
          <p>Documento generado por My Vision Care.</p>
          <p className="mt-6 font-semibold text-stone-900">
            Dra. Maria Camila Mejia
          </p>
          <p>Optómetra · Reg. Profesional / T.P. ________________</p>
        </footer>
      </article>
    </div>
  )
}
