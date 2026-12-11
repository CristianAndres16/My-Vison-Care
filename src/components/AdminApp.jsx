import { useState, useEffect } from "react"
import {
  Calendar,
  ClipboardList,
  FileText,
  LoaderCircle,
  LogOut,
  Plus,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { HistoriaClinicaForm } from "@/components/HistoriaClinicaForm"
import { DocumentosClinicos } from "@/components/DocumentosClinicos"
import { HistoriaClinicaEnBlanco } from "@/components/HistoriaClinicaEnBlanco"
import { HistorialPacientes } from "@/components/HistorialPacientes"
import { LoginPage } from "@/components/LoginPage"
import {
  archivarHistoriaClinica,
  guardarHistoriaClinica,
  listarHistoriasClinicas,
  restaurarHistoriaClinica,
} from "@/lib/api"
import { apiUrl, isSupabaseConfigured, supabase } from "@/lib/supabase"

async function validarTokenDeAcceso(accessToken) {
  let response

  try {
    response = await fetch(`${apiUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  } catch {
    throw new Error(
      "No se pudo conectar con la API. Verifica que el backend esté ejecutándose."
    )
  }

  let result

  try {
    result = await response.json()
  } catch {
    throw new Error(
      `La API respondió con un formato inesperado (HTTP ${response.status}).`
    )
  }

  if (!response.ok) {
    throw new Error(
      result.error || `La API rechazó el acceso (HTTP ${response.status}).`
    )
  }

  return result.user
}

function mensajeErrorDeAcceso(error) {
  console.error("No se pudo validar el acceso con la API.", error)
  return "No pudimos completar el inicio de sesión. Inténtalo de nuevo en unos minutos. Si el problema continúa, contacta al administrador."
}

export function AdminApp({ route = "/panel", navigate }) {
  const [vistaActual, setVistaActual] = useState("inicio")
  const [consultaActual, setConsultaActual] = useState(null)
  const [historialConsultas, setHistorialConsultas] = useState([])
  const [historiasArchivadasRecientes, setHistoriasArchivadasRecientes] =
    useState([])
  const [restaurandoHistoriaId, setRestaurandoHistoriaId] = useState("")
  const [hayHistoriasLocales] = useState(() =>
    Boolean(localStorage.getItem("my_vision_care_historial"))
  )
  const [cargandoHistorias, setCargandoHistorias] = useState(false)
  const [errorHistorias, setErrorHistorias] = useState("")
  const [intentoCargaHistorias, setIntentoCargaHistorias] = useState(0)
  const [usuarioAutenticado, setUsuarioAutenticado] = useState(null)
  const [estadoAutenticacion, setEstadoAutenticacion] = useState(
    isSupabaseConfigured ? "verificando" : "configuracion"
  )
  const [errorAutenticacion, setErrorAutenticacion] = useState("")
  const soloLecturaDemo =
    usuarioAutenticado?.accessMode === "demo_read_only"

  useEffect(() => {
    if (estadoAutenticacion === "autenticado" && route === "/login") {
      navigate("/panel")
    }

    if (estadoAutenticacion === "sin-sesion" && route === "/panel") {
      navigate("/login")
    }
  }, [estadoAutenticacion, navigate, route])

  useEffect(() => {
    if (estadoAutenticacion !== "autenticado") {
      return
    }

    let activo = true

    listarHistoriasClinicas()
      .then((historias) => {
        if (activo) {
          setHistorialConsultas(historias)
        }
      })
      .catch((error) => {
        if (activo) {
          setHistorialConsultas([])
          setErrorHistorias(error.message)
        }
      })
      .finally(() => {
        if (activo) {
          setCargandoHistorias(false)
        }
      })

    return () => {
      activo = false
    }
  }, [estadoAutenticacion, intentoCargaHistorias])

  useEffect(() => {
    if (!supabase) {
      return
    }

    let activo = true

    async function restaurarSesion() {
      const { data, error } = await supabase.auth.getSession()

      if (!activo) {
        return
      }

      if (error) {
        setErrorAutenticacion(
          "No se pudo recuperar la sesión. Intenta iniciar sesión nuevamente."
        )
        setEstadoAutenticacion("sin-sesion")
        return
      }

      if (!data.session) {
        setEstadoAutenticacion("sin-sesion")
        return
      }

      try {
        const usuario = await validarTokenDeAcceso(data.session.access_token)

        if (activo) {
          setCargandoHistorias(true)
          setErrorHistorias("")
          setUsuarioAutenticado(usuario)
          setEstadoAutenticacion("autenticado")
        }
      } catch (errorValidacion) {
        if (activo) {
          setErrorAutenticacion(mensajeErrorDeAcceso(errorValidacion))
          setEstadoAutenticacion("sin-sesion")
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUsuarioAutenticado(null)
        setEstadoAutenticacion("sin-sesion")
        setErrorAutenticacion("")
        setConsultaActual(null)
        setHistorialConsultas([])
        setHistoriasArchivadasRecientes([])
        setCargandoHistorias(false)
        setErrorHistorias("")
        setVistaActual("inicio")
      }
    })

    restaurarSesion().catch(() => {
      if (activo) {
        setErrorAutenticacion(
          "No se pudo comprobar la sesión. Intenta iniciar sesión nuevamente."
        )
        setEstadoAutenticacion("sin-sesion")
      }
    })

    return () => {
      activo = false
      subscription.unsubscribe()
    }
  }, [])

  async function iniciarSesion({ email, password }) {
    if (!supabase) {
      setEstadoAutenticacion("configuracion")
      return
    }

    setEstadoAutenticacion("verificando")
    setErrorAutenticacion("")

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setErrorAutenticacion(
          error.status === 400 || error.status === 401
            ? "El correo o la contraseña no son correctos."
            : "Supabase no pudo iniciar sesión. Revisa tu conexión e inténtalo de nuevo."
        )
        setEstadoAutenticacion("sin-sesion")
        return
      }

      if (!data.session) {
        setErrorAutenticacion(
          "No fue posible verificar tu cuenta. Inténtalo de nuevo."
        )
        setEstadoAutenticacion("sin-sesion")
        return
      }

      const usuario = await validarTokenDeAcceso(data.session.access_token)
      setCargandoHistorias(true)
      setErrorHistorias("")
      setUsuarioAutenticado(usuario)
      setEstadoAutenticacion("autenticado")
    } catch (error) {
      const { error: errorCierre } = await supabase.auth.signOut({
        scope: "local",
      })
      if (errorCierre) {
        console.error("No se pudo limpiar la sesión local.", errorCierre)
      }
      setErrorAutenticacion(mensajeErrorDeAcceso(error))
      setEstadoAutenticacion("sin-sesion")
    }
  }

  async function cerrarSesion() {
    if (!supabase) {
      return
    }

    const { error } = await supabase.auth.signOut()

    if (error) {
      setErrorAutenticacion(
        "No se pudo cerrar la sesión. Intenta nuevamente."
      )
      return
    }

    setUsuarioAutenticado(null)
    setEstadoAutenticacion("sin-sesion")
    setErrorAutenticacion("")
    setConsultaActual(null)
    setHistorialConsultas([])
    setHistoriasArchivadasRecientes([])
    setCargandoHistorias(false)
    setErrorHistorias("")
    setVistaActual("inicio")
  }

  async function guardarConsulta(datosFormulario) {
    if (soloLecturaDemo) {
      throw new Error(
        "La cuenta de demostración no puede crear ni modificar historias."
      )
    }

    setErrorHistorias("")
    const historiaGuardada = await guardarHistoriaClinica(datosFormulario)
    setHistorialConsultas((prev) => [
      historiaGuardada,
      ...prev.filter((item) => item.id !== historiaGuardada.id),
    ])
    setConsultaActual(historiaGuardada)
    setVistaActual("documentos")
  }

  async function archivarConsulta(id) {
    if (soloLecturaDemo) {
      setErrorHistorias(
        "La cuenta de demostración no puede archivar historias."
      )
      return
    }

    const historia = historialConsultas.find((item) => item.id === id)

    if (!historia) {
      setErrorHistorias("No se encontró la historia que intentas archivar.")
      return
    }

    const nombrePaciente =
      historia.paciente?.nombreCompleto || "el paciente"
    const documento = historia.paciente?.numeroDocumento
      ? ` (${historia.paciente.tipoDocumento} ${historia.paciente.numeroDocumento})`
      : ""
    const confirmado = window.confirm(
      `¿Archivar la historia de ${nombrePaciente}${documento}, del ${historia.fecha || "fecha no disponible"}?\n\nSe ocultará de la lista activa, pero no se eliminará. Después podrás restaurarla.`
    )

    if (!confirmado) {
      return
    }

    setErrorHistorias("")

    try {
      await archivarHistoriaClinica(id)
      setHistorialConsultas((prev) => prev.filter((item) => item.id !== id))
      setHistoriasArchivadasRecientes((prev) => [
        historia,
        ...prev.filter((item) => item.id !== historia.id),
      ])
    } catch (error) {
      setErrorHistorias(error.message)
    }
  }

  async function restaurarConsulta(id) {
    setErrorHistorias("")
    setRestaurandoHistoriaId(id)

    try {
      await restaurarHistoriaClinica(id)
      setHistoriasArchivadasRecientes((prev) =>
        prev.filter((item) => item.id !== id)
      )
      setCargandoHistorias(true)
      setIntentoCargaHistorias((intento) => intento + 1)
    } catch (error) {
      setErrorHistorias(error.message)
    } finally {
      setRestaurandoHistoriaId("")
    }
  }

  if (estadoAutenticacion === "configuracion") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">
        <section className="w-full max-w-xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <img
            src="/logo-icono.png"
            alt="My Vision Care"
            className="mb-5 size-12 rounded-lg object-contain"
          />
          <h1 className="text-xl font-bold text-stone-950">
            Falta configurar el acceso
          </h1>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Crea el archivo <code>.env.local</code> en la raíz del frontend con
            la URL y la clave publicable de Supabase, además de la URL de la
            API. Luego reinicia Vite.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-stone-100 p-4 text-xs leading-6 text-stone-700">
            {`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
VITE_API_URL=http://localhost:3000`}
          </pre>
        </section>
      </main>
    )
  }

  if (estadoAutenticacion === "verificando") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        <div className="flex items-center gap-3 text-sm text-stone-600">
          <LoaderCircle className="size-5 animate-spin text-amber-950" />
          Verificando acceso...
        </div>
      </main>
    )
  }

  if (
    (estadoAutenticacion === "autenticado" && route === "/login") ||
    (estadoAutenticacion === "sin-sesion" && route === "/panel")
  ) {
    return null
  }

  if (estadoAutenticacion !== "autenticado") {
    return (
      <LoginPage
        error={errorAutenticacion}
        isSubmitting={estadoAutenticacion === "verificando"}
        onLogin={iniciarSesion}
        onNavigateToLanding={() => navigate("/")}
      />
    )
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Barra superior con identidad café y negro (se oculta al imprimir) */}
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white print:hidden">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setVistaActual("inicio")}
            className="flex items-center gap-3 text-left"
          >
            <img
              src="/logo-icono.png"
              alt="Logo My Vision Care"
              className="size-10 rounded-lg object-contain"
            />
            <div>
              <h1 className="text-base font-bold leading-tight text-stone-950">
                My Vision Care
              </h1>
              <p className="text-xs text-stone-500">
                {soloLecturaDemo
                  ? "Cuenta de demostración"
                  : "Dra. Maria Camila Mejia · Optómetra"}
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {soloLecturaDemo && (
              <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950 sm:inline">
                Demo · Solo lectura
              </span>
            )}
            <span className="hidden max-w-48 truncate text-xs text-stone-600 lg:block">
              {usuarioAutenticado?.email}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={cerrarSesion}
              className="border-stone-300 text-stone-800 hover:bg-stone-100"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </Button>
            {vistaActual !== "inicio" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVistaActual("inicio")}
                className="border-stone-300 text-stone-800 hover:bg-stone-100"
              >
                Inicio
              </Button>
            )}
            {!soloLecturaDemo && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setConsultaActual(null)
                  setVistaActual("nueva-atencion")
                }}
              >
                <Plus className="size-4" />
                Nueva atención
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 print:max-w-none print:px-0 print:py-0">
        {soloLecturaDemo && (
          <p
            role="status"
            className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          >
            Estás viendo la cuenta de demostración. Solo puedes consultar e
            imprimir datos ficticios; no tienes acceso a los registros de la
            optómetra.
          </p>
        )}
        {hayHistoriasLocales && (
          <p
            role="status"
            className="mb-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          >
            Hay historias de una versión anterior guardadas solo en este
            navegador. No se han transferido ni eliminado; revísalas antes de
            borrar los datos del navegador.
          </p>
        )}
        {errorAutenticacion && (
          <p
            role="alert"
            className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorAutenticacion}
          </p>
        )}
        {errorHistorias && (
          <p
            role="alert"
            className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorHistorias}
          </p>
        )}
        {historiasArchivadasRecientes.length > 0 && !soloLecturaDemo && (
          <section
            aria-label="Historias archivadas recientemente"
            aria-live="polite"
            role="status"
            className="mb-6 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"
          >
            <div>
              <h2 className="text-sm font-semibold">
                Historia archivada; puedes recuperarla
              </h2>
              <p className="mt-1 text-xs text-emerald-900">
                No se eliminó de la base de datos.
              </p>
            </div>
            {historiasArchivadasRecientes.map((historia) => (
              <div
                key={historia.id}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200 pt-3"
              >
                <p className="text-sm">
                  {historia.paciente?.nombreCompleto || "Paciente"} ·{" "}
                  {historia.fecha}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => restaurarConsulta(historia.id)}
                  disabled={Boolean(restaurandoHistoriaId)}
                  className="border-emerald-700 text-emerald-900 hover:bg-emerald-100"
                  aria-label={`Restaurar historia de ${historia.paciente?.nombreCompleto || "paciente"} del ${historia.fecha}`}
                >
                  {restaurandoHistoriaId === historia.id
                    ? "Restaurando..."
                    : "Restaurar"}
                </Button>
              </div>
            ))}
          </section>
        )}
        {vistaActual === "inicio" ? (
          <div className="space-y-8">
            {/* Tarjeta de bienvenida */}
            <Card className="border-stone-200 bg-white shadow-xs">
              <CardContent className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight text-stone-950">
                    {soloLecturaDemo
                      ? "Vista de demostración"
                      : "Bienvenida, Dra. Maria Camila Mejia"}
                  </h2>
                  <p className="max-w-xl text-sm text-stone-600">
                    {soloLecturaDemo
                      ? "Explora historias clínicas y fórmulas de ejemplo. Los datos son ficticios y esta cuenta no puede modificarlos."
                      : "Gestiona la atención de tus pacientes, consulta sus historias clínicas y genera fórmulas ópticas listas para imprimir."}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    {!soloLecturaDemo && (
                      <>
                        <Button
                          type="button"
                          onClick={() => {
                            setConsultaActual(null)
                            setVistaActual("nueva-atencion")
                          }}
                        >
                          <Plus className="size-4" />
                          Iniciar nueva atención
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setVistaActual("hoja-en-blanco")}
                          className="border-stone-300 text-stone-800 hover:bg-stone-100"
                        >
                          <FileText className="size-4" />
                          Hoja clínica en blanco
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setVistaActual("historial")}
                      className="border-stone-300 text-stone-800 hover:bg-stone-100"
                    >
                      Buscar historias ({historialConsultas.length})
                    </Button>
                  </div>
                </div>

                <div className="flex h-28 w-64 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-100 bg-white p-2">
                  <img
                    src="/logo-completo.png"
                    alt="My Vision Care - Dra. Maria Camila Mejia"
                    className="h-48 w-auto object-contain contrast-125 brightness-105 mix-blend-multiply"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Accesos rápidos */}
            <div
              className={`grid gap-4 ${
                soloLecturaDemo ? "sm:grid-cols-2" : "sm:grid-cols-3"
              }`}
            >
              <Card
                onClick={() => setVistaActual("historial")}
                role="button"
                tabIndex={0}
                aria-label={`Ver ${historialConsultas.length} historias clínicas`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setVistaActual("historial")
                  }
                }}
                className="cursor-pointer border-stone-200 bg-white transition-all hover:border-amber-950/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-900 focus-visible:outline-offset-2"
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-semibold text-stone-800">
                    Historias clínicas
                  </CardTitle>
                  <ClipboardList className="size-4 text-amber-950" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-stone-950">
                    {historialConsultas.length}
                  </div>
                  <CardDescription>
                    {soloLecturaDemo
                      ? "Registros ficticios de demostración"
                      : "Historias clínicas guardadas"}
                  </CardDescription>
                </CardContent>
              </Card>

              <Card
                onClick={() => setVistaActual("historial")}
                role="button"
                tabIndex={0}
                aria-label="Consultar directorio de pacientes"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setVistaActual("historial")
                  }
                }}
                className="cursor-pointer border-stone-200 bg-white transition-all hover:border-amber-950/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-900 focus-visible:outline-offset-2"
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-semibold text-stone-800">
                    Directorio de pacientes
                  </CardTitle>
                  <Users className="size-4 text-amber-950" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-stone-950">
                    Consultar
                  </div>
                  <CardDescription>
                    Buscar por nombre o cédula
                  </CardDescription>
                </CardContent>
              </Card>

              {!soloLecturaDemo && (
                <Card
                  onClick={() => {
                    setConsultaActual(null)
                    setVistaActual("nueva-atencion")
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label="Iniciar nueva atención optométrica"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      setConsultaActual(null)
                      setVistaActual("nueva-atencion")
                    }
                  }}
                  className="cursor-pointer border-stone-200 bg-white transition-all hover:border-amber-950/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-900 focus-visible:outline-offset-2"
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-semibold text-stone-800">
                      Fórmulas ópticas
                    </CardTitle>
                    <Calendar className="size-4 text-amber-950" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-stone-950">
                      Generar PDF
                    </div>
                    <CardDescription>
                      Fórmula óptica lista para imprimir
                    </CardDescription>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : vistaActual === "hoja-en-blanco" && !soloLecturaDemo ? (
          <HistoriaClinicaEnBlanco
            onVolver={() => setVistaActual("inicio")}
          />
        ) : vistaActual === "nueva-atencion" && !soloLecturaDemo ? (
          <HistoriaClinicaForm
            onVolver={() => setVistaActual("inicio")}
            onGenerarDocumentos={guardarConsulta}
            datosIniciales={consultaActual}
          />
        ) : vistaActual === "historial" ? (
          <HistorialPacientes
            consultas={historialConsultas}
            cargando={cargandoHistorias}
            error={errorHistorias}
            onReintentar={() => {
              setCargandoHistorias(true)
              setErrorHistorias("")
              setIntentoCargaHistorias((intento) => intento + 1)
            }}
            onVolver={() => setVistaActual("inicio")}
            soloLectura={soloLecturaDemo}
            onNuevaAtencion={() => {
              setConsultaActual(null)
              setVistaActual("nueva-atencion")
            }}
            onVerDocumento={(registro) => {
              setConsultaActual(registro)
              setVistaActual("documentos")
            }}
            onEliminarConsulta={archivarConsulta}
          />
        ) : (
          <DocumentosClinicos
            datos={consultaActual}
            soloLectura={soloLecturaDemo}
            onVolverAEditar={() =>
              setVistaActual(soloLecturaDemo ? "historial" : "nueva-atencion")
            }
            onNuevaConsulta={() => {
              setConsultaActual(null)
              setVistaActual("inicio")
            }}
          />
        )}
      </main>
    </div>
  )
}

export default AdminApp