import { useState } from "react"
import {
  Archive,
  ArrowLeft,
  Search,
  Glasses,
  LoaderCircle,
  Plus,
  RefreshCw,
  UserCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export function HistorialPacientes({
  consultas,
  onVolver,
  onNuevaAtencion,
  onVerDocumento,
  onEliminarConsulta,
  cargando,
  error,
  onReintentar,
}) {
  const [busqueda, setBusqueda] = useState("")

  const consultasFiltradas = consultas.filter((item) => {
    const termino = busqueda.toLowerCase().trim()
    if (!termino) return true
    const nombre = (item.paciente?.nombreCompleto || "").toLowerCase()
    const doc = (item.paciente?.numeroDocumento || "").toLowerCase()
    return nombre.includes(termino) || doc.includes(termino)
  })

  return (
    <div className="space-y-6 pb-12">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onVolver}
            className="border-stone-300 text-stone-800 hover:bg-stone-100"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Button>
          <div>
            <h2 className="text-xl font-bold text-stone-950">
              Pacientes e Historias Clínicas
            </h2>
            <p className="text-xs text-stone-500">
              {consultas.length}{" "}
              {consultas.length === 1
                ? "atención registrada"
                : "atenciones registradas"}
            </p>
          </div>
        </div>

        <Button type="button" onClick={onNuevaAtencion}>
          <Plus className="size-4" />
          Nueva atención
        </Button>
      </div>

      {/* Barra de búsqueda */}
      <Card className="border-stone-200 bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-stone-950">
            Buscar paciente
          </CardTitle>
          <CardDescription>
            Filtra por nombre completo o número de identificación
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-stone-400" />
            <Input
              placeholder="Ej: Laura Gómez o 1037654321..."
              className="pl-9"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de atenciones */}
      {cargando ? (
        <Card className="border-stone-200 bg-white py-10 text-center">
          <CardContent className="flex items-center justify-center gap-3 text-sm text-stone-600">
            <LoaderCircle className="size-4 animate-spin text-amber-950" />
            Cargando historias clínicas...
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="border-red-200 bg-white py-8 text-center">
          <CardContent className="space-y-3">
            <p className="text-sm text-red-800">
              No se pudieron cargar las historias clínicas.
            </p>
            <Button type="button" variant="outline" onClick={onReintentar}>
              <RefreshCw className="size-4" />
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : consultasFiltradas.length === 0 ? (
        <Card className="border-dashed border-stone-300 bg-white py-10 text-center">
          <CardContent className="space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
              <UserCheck className="size-6" />
            </div>
            <h3 className="text-base font-semibold text-stone-900">
              {consultas.length === 0
                ? "Aún no hay historias clínicas guardadas"
                : "No se encontraron coincidencias"}
            </h3>
            <p className="mx-auto max-w-md text-sm text-stone-500">
              {consultas.length === 0
                ? "Cuando guardes tu primera consulta aparecerá aquí para consultar su historia o reimprimir su fórmula."
                : "Intenta buscar con otro nombre o número de documento."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {consultasFiltradas.map((registro) => {
            const diagPrincipal = registro.diagnosticos?.[0]
            return (
              <Card
                key={registro.id}
                className="border-stone-200 bg-white transition-shadow hover:shadow-sm"
              >
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-stone-950">
                        {registro.paciente?.nombreCompleto || "Paciente sin nombre"}
                      </h3>
                      <span className="rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
                        {registro.paciente?.tipoDocumento}{" "}
                        {registro.paciente?.numeroDocumento || "S/N"}
                      </span>
                      <span className="text-xs text-stone-400">
                        · {registro.fecha}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600">
                      {diagPrincipal ? (
                        <>
                          <strong className="text-amber-950">
                            {diagPrincipal.codigo}
                          </strong>{" "}
                          - {diagPrincipal.nombre}
                        </>
                      ) : (
                        "Sin diagnóstico CIE-10 registrado"
                      )}
                      {registro.formulaFinal?.tipoLentes
                        ? ` · Lentes: ${registro.formulaFinal.tipoLentes}`
                        : ""}
                    </p>
                  </div>

                  {/* Acciones rápidas */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onVerDocumento(registro)}
                    >
                      <Glasses className="size-3.5" />
                      Ver Fórmula / HC
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEliminarConsulta(registro.id)}
                      className="border-stone-200 text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      title="Archivar historia clínica"
                      aria-label="Archivar historia clínica"
                    >
                      <Archive className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}