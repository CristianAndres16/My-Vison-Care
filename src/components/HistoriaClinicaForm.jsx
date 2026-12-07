import { useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Copy,
  Eye,
  FileText,
  Glasses,
  Search,
  Stethoscope,
  User,
  X,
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  CODIGOS_CIE10_OPTOMETRIA,
  mostrarCodigoCie10,
  normalizarBusquedaCie10,
} from "@/data/cie10Optometria"

const FORMAS_DE_USO = ["Permanente", "Prolongado", "Solo lejos", "Solo cerca"]
const TRATAMIENTOS = [
  "Sin tratamiento",
  "Antirreflejo",
  "Fotocromático",
  "Filtro UV",
  "Filtro de luz azul",
  "Polarizado",
  "Antirrayas",
  "Otro",
]
const COLORES = ["Transparente", "Café", "Gris", "Verde", "Amarillo", "Otro"]

function eliminarPrisma(ojo) {
  const datosSinPrisma = { ...ojo }
  delete datosSinPrisma.prisma
  return datosSinPrisma
}

export function HistoriaClinicaForm({
  onVolver,
  onGenerarDocumentos,
  datosIniciales,
}) {
  const afiliacionInicial = datosIniciales?.paciente?.afiliacion || ""
  const formulaInicial = datosIniciales?.formulaFinal
  const [paciente, setPaciente] = useState(
    datosIniciales?.paciente || {
      nombreCompleto: "",
      tipoDocumento: "CC",
      numeroDocumento: "",
      edad: "",
      sexo: "",
      telefono: "",
      direccion: "",
      ocupacion: "",
      afiliacion: "",
      motivoConsulta: "",
      antecedentes: "",
    }
  )
  const [tipoAfiliacion, setTipoAfiliacion] = useState(() =>
    afiliacionInicial.toLocaleLowerCase() === "particular"
      ? "Particular"
      : afiliacionInicial
        ? "EPS"
        : ""
  )
  const [nombreEps, setNombreEps] = useState(() => {
    if (afiliacionInicial.toLocaleLowerCase().startsWith("eps:")) {
      return afiliacionInicial.slice(4).trim()
    }
    return afiliacionInicial.toLocaleLowerCase() === "particular"
      ? ""
      : afiliacionInicial
  })

  const [examenVisual, setExamenVisual] = useState(
    datosIniciales?.examenVisual || {
      avSinCorreccion: { odLejos: "", odCerca: "", oiLejos: "", oiCerca: "" },
      avConCorreccion: { odLejos: "", odCerca: "", oiLejos: "", oiCerca: "" },
      lensometria: {
        od: { esfera: "", cilindro: "", eje: "", add: "", av: "" },
        oi: { esfera: "", cilindro: "", eje: "", add: "", av: "" },
      },
    }
  )

  const tratamientoAnterior =
    formulaInicial?.tratamiento ?? formulaInicial?.tratamientos ?? ""
  const tratamientoEstaEnLista = TRATAMIENTOS.includes(tratamientoAnterior)
  const [formulaFinal, setFormulaFinal] = useState(() => ({
    ...(formulaInicial || {
      refraccion: {
        od: { esfera: "", cilindro: "", eje: "", av: "" },
        oi: { esfera: "", cilindro: "", eje: "", av: "" },
      },
      prescripcion: {
        od: {
          esfera: "",
          cilindro: "",
          eje: "",
          add: "",
          av: "",
          dp: "",
          altura: "",
        },
        oi: {
          esfera: "",
          cilindro: "",
          eje: "",
          add: "",
          av: "",
          dp: "",
          altura: "",
        },
      },
      tipoLentes: "Monofocal",
      tratamiento: "",
      tratamientoDetalle: "",
      color: "",
      colorDetalle: "",
      usoDispositivo: "Permanente",
      proximoControl: "En 1 año",
    }),
    tratamiento: tratamientoEstaEnLista
      ? tratamientoAnterior
      : tratamientoAnterior
        ? "Otro"
        : "",
    tratamientoDetalle:
      formulaInicial?.tratamientoDetalle ||
      (tratamientoEstaEnLista ? "" : tratamientoAnterior),
    prescripcion: {
      ...formulaInicial?.prescripcion,
      od: { av: "", ...formulaInicial?.prescripcion?.od },
      oi: { av: "", ...formulaInicial?.prescripcion?.oi },
    },
    color: formulaInicial?.color || "",
    colorDetalle: formulaInicial?.colorDetalle || "",
    usoDispositivo: formulaInicial?.usoDispositivo || "Permanente",
    proximoControl: formulaInicial?.proximoControl || "En 1 año",
  }))

  const [busquedaCie10, setBusquedaCie10] = useState("")
  const [diagnosticosSeleccionados, setDiagnosticosSeleccionados] = useState(
    datosIniciales?.diagnosticos || []
  )
  const [recomendaciones, setRecomendaciones] = useState(
    datosIniciales?.recomendaciones || ""
  )
  const [errorValidacion, setErrorValidacion] = useState("")
  const [campoInvalido, setCampoInvalido] = useState("")
  const [errorGuardado, setErrorGuardado] = useState("")
  const [guardando, setGuardando] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    if (campoInvalido === event.target.id) {
      setErrorValidacion("")
      setCampoInvalido("")
    }
    setPaciente((prev) => ({ ...prev, [name]: value }))
  }

  function mostrarErrorValidacion(mensaje, campoId) {
    setErrorValidacion(mensaje)
    setCampoInvalido(campoId)
    requestAnimationFrame(() => {
      const campo = document.getElementById(campoId)
      campo?.focus()
      campo?.scrollIntoView({ behavior: "smooth", block: "center" })
    })
  }

  function handleAvChange(tipo, campo, valor) {
    setExamenVisual((prev) => ({
      ...prev,
      [tipo]: { ...prev[tipo], [campo]: valor },
    }))
  }

  function handleLensometriaChange(ojo, campo, valor) {
    setExamenVisual((prev) => ({
      ...prev,
      lensometria: {
        ...prev.lensometria,
        [ojo]: { ...prev.lensometria[ojo], [campo]: valor },
      },
    }))
  }

  function copiarOdAOiLensometria() {
    setExamenVisual((prev) => ({
      ...prev,
      lensometria: {
        ...prev.lensometria,
        oi: { ...prev.lensometria.od },
      },
    }))
  }

  function handleFormulaChange(seccion, ojo, campo, valor) {
    setFormulaFinal((prev) => ({
      ...prev,
      [seccion]: {
        ...prev[seccion],
        [ojo]: { ...prev[seccion][ojo], [campo]: valor },
      },
    }))
  }

  function pasarRefraccionAFormulaFinal() {
    setFormulaFinal((prev) => ({
      ...prev,
      prescripcion: {
        od: {
          ...prev.prescripcion.od,
          esfera: prev.refraccion.od.esfera,
          cilindro: prev.refraccion.od.cilindro,
          eje: prev.refraccion.od.eje,
          av: prev.refraccion.od.av,
        },
        oi: {
          ...prev.prescripcion.oi,
          esfera: prev.refraccion.oi.esfera,
          cilindro: prev.refraccion.oi.cilindro,
          eje: prev.refraccion.oi.eje,
          av: prev.refraccion.oi.av,
        },
      },
    }))
  }

  const diagFiltrados = busquedaCie10.trim()
    ? CODIGOS_CIE10_OPTOMETRIA.filter((item) => {
        const busqueda = normalizarBusquedaCie10(busquedaCie10)
        return (
          normalizarBusquedaCie10(item.codigo).includes(busqueda) ||
          normalizarBusquedaCie10(item.nombre).includes(busqueda)
        )
      })
    : []

  function agregarDiagnostico(item) {
    if (diagnosticosSeleccionados.some((d) => d.codigo === item.codigo)) return
    const tipo =
      diagnosticosSeleccionados.length === 0 ? "Principal" : "Relacionado"
    setDiagnosticosSeleccionados((prev) => [
      ...prev,
      { ...item, tipo, lateralidad: "No especificado" },
    ])
    setBusquedaCie10("")
  }

  function cambiarLateralidadDiagnostico(codigo, lateralidad) {
    setDiagnosticosSeleccionados((prev) =>
      prev.map((diagnostico) =>
        diagnostico.codigo === codigo
          ? { ...diagnostico, lateralidad }
          : diagnostico
      )
    )
  }

  function eliminarDiagnostico(codigo) {
    setDiagnosticosSeleccionados((prev) => {
      const restantes = prev.filter((d) => d.codigo !== codigo)
      return restantes.map((d, idx) => ({
        ...d,
        tipo: idx === 0 ? "Principal" : "Relacionado",
      }))
    })
  }

  async function handleGuardar() {
    if (!paciente.nombreCompleto.trim()) {
      mostrarErrorValidacion(
        "Por favor ingresa el nombre completo del paciente.",
        "nombreCompleto"
      )
      return
    }
    if (!paciente.numeroDocumento.trim()) {
      mostrarErrorValidacion(
        "Por favor ingresa el número de documento del paciente.",
        "numeroDocumento"
      )
      return
    }
    if (!paciente.motivoConsulta.trim()) {
      mostrarErrorValidacion(
        "Por favor describe brevemente el motivo de consulta.",
        "motivoConsulta"
      )
      return
    }

    if (!FORMAS_DE_USO.includes(formulaFinal.usoDispositivo)) {
      setErrorGuardado(
        "Selecciona una forma de uso actual para reemplazar el valor anterior."
      )
      return
    }

    setGuardando(true)
    setErrorGuardado("")

    try {
      const examenVisualSinPrisma = {
        ...examenVisual,
        lensometria: {
          od: eliminarPrisma(examenVisual.lensometria.od),
          oi: eliminarPrisma(examenVisual.lensometria.oi),
        },
      }
      const formulaFinalSinPrisma = {
        ...formulaFinal,
        prescripcion: {
          od: eliminarPrisma(formulaFinal.prescripcion.od),
          oi: eliminarPrisma(formulaFinal.prescripcion.oi),
        },
      }

      await onGenerarDocumentos({
        id: datosIniciales?.id,
        fecha: datosIniciales?.fecha || new Date().toLocaleDateString("es-CO"),
        paciente: {
          ...paciente,
          afiliacion:
            tipoAfiliacion === "Particular"
              ? "Particular"
              : tipoAfiliacion === "EPS"
                ? nombreEps.trim()
                  ? `EPS: ${nombreEps.trim()}`
                  : "EPS"
                : "",
        },
        examenVisual: examenVisualSinPrisma,
        formulaFinal: formulaFinalSinPrisma,
        diagnosticos: diagnosticosSeleccionados,
        recomendaciones,
      })
    } catch (error) {
      setErrorGuardado(error.message)
    } finally {
      setGuardando(false)
    }
  }

  const ojos = [
    { id: "od", nombre: "OD" },
    { id: "oi", nombre: "OI" },
  ]

  return (
    <div className="clinical-form space-y-6 pb-12">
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
              {datosIniciales
                ? "Editar Historia Clínica Optométrica"
                : "Nueva Historia Clínica Optométrica"}
            </h2>
            <p className="text-xs text-stone-500">
              Los campos marcados con * son obligatorios · My Vision Care
            </p>
          </div>
        </div>
      </div>

      {errorValidacion && (
        <div
          id="error-validacion"
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <AlertCircle className="size-4 shrink-0 text-red-600" />
          <span>{errorValidacion}</span>
        </div>
      )}

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950">
              <User className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base text-stone-950">
                1. Información del Paciente
              </CardTitle>
              <CardDescription>
                Datos personales, ocupación y afiliación en salud
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="nombreCompleto">Nombre completo *</Label>
            <Input id="nombreCompleto" name="nombreCompleto" placeholder="Ej: Laura Gómez Restrepo" value={paciente.nombreCompleto} onChange={handleChange} required autoComplete="name" aria-invalid={campoInvalido === "nombreCompleto"} aria-describedby={campoInvalido === "nombreCompleto" ? "error-validacion" : undefined} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tipoDocumento">Tipo de documento</Label>
            <select id="tipoDocumento" name="tipoDocumento" value={paciente.tipoDocumento} onChange={handleChange} className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <option value="CC">Cédula de Ciudadanía (CC)</option>
              <option value="TI">Tarjeta de Identidad (TI)</option>
              <option value="CE">Cédula de Extranjería (CE)</option>
              <option value="RC">Registro Civil (RC)</option>
              <option value="PA">Pasaporte (PA)</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="numeroDocumento">Número de documento *</Label>
            <Input id="numeroDocumento" name="numeroDocumento" placeholder="Ej: 1037654321" value={paciente.numeroDocumento} onChange={handleChange} required aria-invalid={campoInvalido === "numeroDocumento"} aria-describedby={campoInvalido === "numeroDocumento" ? "error-validacion" : undefined} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edad">Edad (años)</Label>
            <Input id="edad" name="edad" type="number" min="0" max="120" placeholder="Ej: 28" value={paciente.edad} onChange={handleChange} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sexo">Sexo</Label>
            <select id="sexo" name="sexo" value={paciente.sexo} onChange={handleChange} className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <option value="">Seleccionar...</option>
              <option value="Femenino">Femenino</option>
              <option value="Masculino">Masculino</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="telefono">Teléfono / Celular</Label>
            <Input id="telefono" name="telefono" type="tel" autoComplete="tel" placeholder="Ej: 300 123 4567" value={paciente.telefono} onChange={handleChange} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ocupacion">Ocupación</Label>
            <Input id="ocupacion" name="ocupacion" placeholder="Ej: Diseñadora" value={paciente.ocupacion} onChange={handleChange} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="direccion">Dirección de residencia</Label>
            <Input id="direccion" name="direccion" placeholder="Dirección" value={paciente.direccion} onChange={handleChange} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="tipoAfiliacion">EPS / Afiliación o Particular</Label>
            <select
              id="tipoAfiliacion"
              value={tipoAfiliacion}
              onChange={(event) => {
                setTipoAfiliacion(event.target.value)
                if (event.target.value === "Particular") {
                  setNombreEps("")
                }
              }}
              className="border-input flex h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">Seleccionar...</option>
              <option value="EPS">EPS / Afiliación</option>
              <option value="Particular">Particular</option>
            </select>
          </div>
          {tipoAfiliacion === "EPS" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nombreEps">Nombre de la EPS / afiliación</Label>
              <Input
                id="nombreEps"
                placeholder="Ej: Sura"
                value={nombreEps}
                onChange={(event) => setNombreEps(event.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950">
              <FileText className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base text-stone-950">2. Anamnesis y Motivo de Consulta</CardTitle>
              <CardDescription>Motivo de consulta y antecedentes relevantes</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="motivoConsulta">Motivo de consulta *</Label>
            <Textarea id="motivoConsulta" name="motivoConsulta" placeholder="Ej: Disminución de visión de lejos" value={paciente.motivoConsulta} onChange={handleChange} required aria-invalid={campoInvalido === "motivoConsulta"} aria-describedby={campoInvalido === "motivoConsulta" ? "error-validacion" : undefined} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="antecedentes">Antecedentes</Label>
            <Textarea id="antecedentes" name="antecedentes" placeholder="Antecedentes personales y familiares" value={paciente.antecedentes} onChange={handleChange} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950"><Eye className="size-4" /></div>
            <CardTitle className="text-base text-stone-950">3. Agudeza Visual</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6 pt-4 md:grid-cols-2">
          {[
            { key: "avSinCorreccion", title: "Sin corrección (SC)" },
            { key: "avConCorreccion", title: "Con corrección (CC)" },
          ].map((grupo) => (
            <div key={grupo.key} className="space-y-3">
              <h3 className="text-sm font-semibold">{grupo.title}</h3>
              <div className="grid grid-cols-2 gap-3">
                {["odLejos", "odCerca", "oiLejos", "oiCerca"].map((campo) => (
                  <div key={campo} className="space-y-1">
                    <Label htmlFor={`${grupo.key}-${campo}`}>{campo.startsWith("od") ? "OD" : "OI"} - {campo.endsWith("Lejos") ? "Lejos" : "Cerca"}</Label>
                    <Input id={`${grupo.key}-${campo}`} inputMode="text" placeholder="20/20" value={examenVisual[grupo.key][campo]} onChange={(e) => handleAvChange(grupo.key, campo, e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950"><Glasses className="size-4" /></div>
              <CardTitle className="text-base text-stone-950">4. Lensometría</CardTitle>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={copiarOdAOiLensometria}>
              <Copy className="size-4" /> Copiar OD a OI
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6 pt-4 md:grid-cols-2">
          {ojos.map((ojo) => (
            <div key={ojo.id} className="space-y-3">
              <h3 className="text-sm font-semibold">{ojo.nombre}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["esfera", "Esfera"], ["cilindro", "Cilindro"], ["eje", "Eje"],
                  ["add", "Adición"], ["av", "AV"],
                ].map(([campo, etiqueta]) => (
                  <div key={campo} className="space-y-1">
                    <Label htmlFor={`lensometria-${ojo.id}-${campo}`}>{etiqueta}</Label>
                    <Input id={`lensometria-${ojo.id}-${campo}`} value={examenVisual.lensometria[ojo.id][campo]} onChange={(e) => handleLensometriaChange(ojo.id, campo, e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950"><Stethoscope className="size-4" /></div>
            <CardTitle className="text-base text-stone-950">5. Refracción y Fórmula Óptica Final</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {ojos.map((ojo) => (
              <div key={ojo.id} className="space-y-3">
                <h3 className="text-sm font-semibold">
                  Refracción subjetiva - Ojo{" "}
                  {ojo.id === "od" ? "derecho" : "izquierdo"}
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {["esfera", "cilindro", "eje", "av"].map((campo) => (
                    <div key={campo} className="space-y-1">
                      <Label htmlFor={`refraccion-${ojo.id}-${campo}`}>
                        {campo === "av"
                          ? <>AV <span className="sr-only">(Agudeza visual)</span></>
                          : campo[0].toUpperCase() + campo.slice(1)}
                      </Label>
                      <Input id={`refraccion-${ojo.id}-${campo}`} value={formulaFinal.refraccion[ojo.id][campo]} onChange={(e) => handleFormulaChange("refraccion", ojo.id, campo, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={pasarRefraccionAFormulaFinal}>
            Pasar refracción a fórmula final
          </Button>
          <h3 className="text-sm font-semibold text-stone-900">
            Fórmula final
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-stone-300 text-center text-sm">
              <thead>
                <tr className="bg-amber-950 text-white">
                  {["Ojo", "Esfera", "Cilindro", "Eje", "AV", "Adición", "DP", "Altura"].map((titulo) => (
                    <th key={titulo} className="border border-stone-300 px-2 py-2">{titulo}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ojos.map((ojo) => (
                  <tr key={ojo.id}>
                    <th className="border border-stone-300 px-2 py-2">{ojo.nombre}</th>
                    {["esfera", "cilindro", "eje", "av", "add", "dp", "altura"].map((campo) => (
                      <td key={campo} className="border border-stone-300 p-1">
                        <Input aria-label={`${campo} para ${ojo.nombre}`} className="h-8 text-center" value={formulaFinal.prescripcion[ojo.id][campo]} onChange={(e) => handleFormulaChange("prescripcion", ojo.id, campo, e.target.value)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="tipoLentes">Tipo de lentes</Label>
              <select id="tipoLentes" value={formulaFinal.tipoLentes} onChange={(e) => setFormulaFinal((prev) => ({ ...prev, tipoLentes: e.target.value }))} className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none">
                <option value="Monofocal">Monofocal</option>
                <option value="Bifocal">Bifocal</option>
                <option value="Multifocal">Multifocal / Progresivo</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tratamiento">Tratamiento</Label>
              <select
                id="tratamiento"
                value={formulaFinal.tratamiento}
                onChange={(event) =>
                  setFormulaFinal((prev) => ({
                    ...prev,
                    tratamiento: event.target.value,
                    tratamientoDetalle:
                      event.target.value === "Otro"
                        ? prev.tratamientoDetalle
                        : "",
                  }))
                }
                className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none"
              >
                <option value="">Seleccionar...</option>
                {TRATAMIENTOS.map((tratamiento) => (
                  <option key={tratamiento} value={tratamiento}>
                    {tratamiento}
                  </option>
                ))}
              </select>
              {formulaFinal.tratamiento === "Otro" && (
                <Input
                  aria-label="Especificar otro tratamiento"
                  placeholder="Especifica el tratamiento"
                  value={formulaFinal.tratamientoDetalle}
                  onChange={(event) =>
                    setFormulaFinal((prev) => ({
                      ...prev,
                      tratamientoDetalle: event.target.value,
                    }))
                  }
                />
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="color">Color</Label>
              <select
                id="color"
                value={formulaFinal.color}
                onChange={(event) =>
                  setFormulaFinal((prev) => ({
                    ...prev,
                    color: event.target.value,
                    colorDetalle:
                      event.target.value === "Otro" ? prev.colorDetalle : "",
                  }))
                }
                className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none"
              >
                <option value="">Seleccionar...</option>
                {COLORES.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
              {formulaFinal.color === "Otro" && (
                <Input
                  aria-label="Especificar otro color"
                  placeholder="Especifica el color"
                  value={formulaFinal.colorDetalle}
                  onChange={(event) =>
                    setFormulaFinal((prev) => ({
                      ...prev,
                      colorDetalle: event.target.value,
                    }))
                  }
                />
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="usoDispositivo">Forma de uso</Label>
              <select id="usoDispositivo" value={FORMAS_DE_USO.includes(formulaFinal.usoDispositivo) ? formulaFinal.usoDispositivo : ""} onChange={(e) => setFormulaFinal((prev) => ({ ...prev, usoDispositivo: e.target.value }))} className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none">
                <option value="" disabled>Seleccionar...</option>
                <option value="Permanente">Permanente</option>
                <option value="Prolongado">Prolongado</option>
                <option value="Solo lejos">Solo lejos</option>
                <option value="Solo cerca">Solo cerca</option>
              </select>
              {!FORMAS_DE_USO.includes(formulaFinal.usoDispositivo) && (
                <p className="text-xs text-amber-900">
                  Selecciona una opción actual para reemplazar el valor anterior.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proximoControl">Próximo control</Label>
              <select id="proximoControl" value={formulaFinal.proximoControl} onChange={(e) => setFormulaFinal((prev) => ({ ...prev, proximoControl: e.target.value }))} className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none">
                <option value="En 6 meses">En 6 meses</option>
                <option value="En 8 meses">En 8 meses</option>
                <option value="En 1 año">En 1 año</option>
                <option value="En 3 meses">En 3 meses</option>
                <option value="Según síntomas">Según síntomas</option>
                {formulaFinal.proximoControl === "1 año" && (
                  <option value="1 año">En 1 año (registro anterior)</option>
                )}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-stone-200 bg-white">
        <CardHeader className="border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-amber-950/10 text-amber-950"><Search className="size-4" /></div>
            <div>
              <CardTitle className="text-base text-stone-950">6. Diagnósticos CIE-10 y Recomendaciones</CardTitle>
              <CardDescription>Busca y agrega uno o varios diagnósticos</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="relative">
            <Label htmlFor="busquedaCie10">Buscar diagnóstico CIE-10</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
              <Input id="busquedaCie10" className="pl-9" placeholder="Código o nombre del diagnóstico" value={busquedaCie10} onChange={(e) => setBusquedaCie10(e.target.value)} />
            </div>
            {diagFiltrados.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-md border border-stone-200 bg-white shadow-lg">
                {diagFiltrados.map((item) => (
                  <button key={item.codigo} type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-stone-100" onClick={() => agregarDiagnostico(item)}>
                    <span>{mostrarCodigoCie10(item.codigo)} · {item.nombre}</span>
                  </button>
                ))}
              </div>
            )}
            {busquedaCie10.trim() && diagFiltrados.length === 0 && (
              <p role="status" className="mt-2 text-sm text-stone-600">
                No se encontraron diagnósticos con esa búsqueda.
              </p>
            )}
          </div>
          {diagnosticosSeleccionados.length > 0 && (
            <div className="space-y-2">
              {diagnosticosSeleccionados.map((diagnostico) => (
                <div key={diagnostico.codigo} className="flex flex-wrap items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm">
                  <span className="text-xs font-semibold text-amber-950">{diagnostico.tipo}</span>
                  <span className="min-w-0 flex-1">{mostrarCodigoCie10(diagnostico.codigo)} · {diagnostico.nombre}</span>
                  <Label className="sr-only" htmlFor={`lateralidad-${diagnostico.codigo}`}>
                    Ojo del diagnóstico {diagnostico.nombre}
                  </Label>
                  <select
                    id={`lateralidad-${diagnostico.codigo}`}
                    value={diagnostico.lateralidad || "No especificado"}
                    onChange={(event) =>
                      cambiarLateralidadDiagnostico(
                        diagnostico.codigo,
                        event.target.value
                      )
                    }
                    className="border-input h-9 rounded-md border bg-white px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="No especificado">Ojo sin especificar</option>
                    <option value="OD">OD - Derecho</option>
                    <option value="OI">OI - Izquierdo</option>
                    <option value="AO">AO - Ambos ojos</option>
                  </select>
                  <button type="button" aria-label={`Eliminar ${diagnostico.nombre}`} onClick={() => eliminarDiagnostico(diagnostico.codigo)} className="text-stone-500 hover:text-red-600">
                    <X className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="recomendaciones">Recomendaciones y observaciones</Label>
            <Textarea id="recomendaciones" placeholder="Indicaciones de uso, control y cuidados" value={recomendaciones} onChange={(e) => setRecomendaciones(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {errorGuardado && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorGuardado}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-stone-200 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onVolver}
          disabled={guardando}
          className="border-stone-300"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          onClick={handleGuardar}
          disabled={guardando}
        >
          {guardando ? "Guardando en Supabase..." : "Guardar Historia y Generar Fórmula"}
        </Button>
      </div>
    </div>
  )
}
