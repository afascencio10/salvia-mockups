import { useState, useMemo } from "react";
import { misTareas as tareasIniciales, TIPOS_TAREA, AGENTES_CON_TAREAS } from "../data/misTareasData";
import { casos } from "../data/casos";
import { detallesPorCaso, generarDetalleGenerico } from "../data/detalleCaso";
import ModalDetalleTareaCompletada from "./ModalDetalleTareaCompletada";
import ModalCompletarTarea from "./ModalCompletarTarea";

const riesgoColor = {
  "Crítico": "bg-red-100 text-red-700",
  "Alto":    "bg-orange-100 text-orange-700",
  "Medio":   "bg-yellow-100 text-yellow-700",
  "Bajo":    "bg-green-100 text-green-700",
};

const RIESGO_RANK = { "Bajo": 1, "Medio": 2, "Alto": 3, "Crítico": 4 };

// Mismas opciones de orden que TablaCasos.jsx (pantalla Casos), adaptadas a fecha límite/completada.
const ORDEN_OPCIONES = [
  { id: "fecha-desc",  label: "Fecha DESC" },
  { id: "fecha-asc",   label: "Fecha ASC" },
  { id: "nombre-asc",  label: "Nombre del caso (A-Z)" },
  { id: "nombre-desc", label: "Nombre del caso (Z-A)" },
  { id: "riesgo-desc", label: "Nivel de riesgo (mayor a menor)" },
  { id: "riesgo-asc",  label: "Nivel de riesgo (menor a mayor)" },
];

const tipoColor = {
  gestion_llamada:   "bg-blue-50 text-blue-700",
  proyectar_oficio:  "bg-purple-50 text-purple-700",
  comite_caso:       "bg-violet-50 text-violet-700",
  "Corregir oficio": "bg-orange-50 text-orange-700",
  gestion_propia:    "bg-teal-50 text-teal-700",
  llenar_form_mecanismo: "bg-indigo-50 text-indigo-700",
  llevar_form_mecanismo: "bg-cyan-50 text-cyan-700",
  registrar_compromisos_mecanismo: "bg-amber-50 text-amber-700",
  cumplir_compromiso_mecanismo: "bg-emerald-50 text-emerald-700",
  atender_solicitud_enlace: "bg-fuchsia-50 text-fuchsia-700",
};

const tipoInfo = (type) => TIPOS_TAREA.find((t) => t.value === type) ?? { label: type, icono: "📌" };

const hoy = new Date().toISOString().split("T")[0];
const estaVencida = (t) => t.status === "Pendiente" && t.fechaLimite && t.fechaLimite < hoy;

export default function MisTareas({ onVerCaso, onVerBarrera }) {
  const [agente, setAgente] = useState("Agente López");
  const [tareas, setTareas] = useState(tareasIniciales);
  const [tabActiva, setTabActiva] = useState("pendientes");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroCaso, setFiltroCaso] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [filtroRiesgo, setFiltroRiesgo] = useState("Todos");
  const [filtroEstadoCaso, setFiltroEstadoCaso] = useState("Todos");
  const [filtroEquipo, setFiltroEquipo] = useState("Todos");
  const [filtroVinculo, setFiltroVinculo] = useState("Todos");
  const [orden, setOrden] = useState("fecha-desc");
  const [tareaEnDetalle, setTareaEnDetalle] = useState(null);
  const [tareaAGestionar, setTareaAGestionar] = useState(null);

  // Cadena de tareas del mecanismo articulador: comite_caso (decide) → [llenar_form_mecanismo si se
  // delega] → llevar_form_mecanismo → registrar_compromisos_mecanismo. Cada etapa, al completarse,
  // crea la siguiente — el nivel (municipal/departamental/nacional) decide el responsable en cada salto:
  // nacional siempre lo lleva/registra Equipo Técnico, municipal/departamental la Enlace Territorial.
  const agentePorNivel = (nivel) => (nivel === "nacional" ? "Equipo Técnico" : "Enlace Territorial");

  const entidadDeBarrera = (origen) => {
    const caso = casos.find((c) => c.id === origen.casoId);
    const detalle = caso ? (detallesPorCaso[caso.id] ?? generarDetalleGenerico(caso)) : null;
    return detalle?.derivaciones?.barreras?.find((b) => String(b.id) === String(origen.barrierId))?.entidad ?? null;
  };

  const crearTareaDerivada = (origen, { sufijoId, diasVencimiento = 3, ...campos }) => {
    const vencimiento = new Date();
    vencimiento.setDate(vencimiento.getDate() + diasVencimiento);
    return {
      id: `CT-${sufijoId}${origen.id.replace(/\D/g, "")}`,
      casoId: origen.casoId,
      casoNombre: origen.casoNombre,
      casoDocNumero: origen.casoDocNumero,
      casoTelefono: origen.casoTelefono,
      casoRiesgo: origen.casoRiesgo,
      casoCiudad: origen.casoCiudad,
      casoEstado: origen.casoEstado,
      casoEquipo: origen.casoEquipo,
      entidad: null,
      status: "Pendiente",
      fechaLimite: vencimiento.toISOString().split("T")[0],
      completedAt: null,
      barrierId: origen.barrierId,
      barreraDescripcion: origen.barreraDescripcion,
      entityLetterId: null,
      entityLetterAsunto: null,
      result: null,
      formData: {},
      ...campos,
    };
  };

  const handleCompletar = (tareaId, formData) => {
    setTareas((prev) => {
      const origen = prev.find((t) => t.id === tareaId);
      const actualizadas = prev.map((t) =>
        t.id === tareaId
          ? { ...t, status: "Completada", completedAt: new Date().toISOString(), formData: formData ?? t.formData }
          : t
      );

      const nuevasTareas = [];

      if (origen.type === "comite_caso" && formData?.decisiones?.includes("activar_enlace")) {
        const esNueva = formData.entidadEnlaceOpcion === "otra";
        const entidadDestino = esNueva ? (formData.nuevaEntidadEnlace?.entidad ?? null) : entidadDeBarrera(origen);
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "E",
          type: "atender_solicitud_enlace",
          assignedUserName: formData.enlaceSeleccionado || "Enlace Territorial",
          entidad: entidadDestino,
          entidadEsNueva: esNueva,
          entidadDetalle: esNueva ? formData.nuevaEntidadEnlace : null,
          description: formData.solicitudEnlace,
        }));
      }

      if (origen.type === "comite_caso" && formData?.quienLlenaMecanismo === "agente_seguimiento") {
        const responsable = casos.find((c) => c.id === origen.casoId)?.responsable ?? origen.assignedUserName;
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "M",
          type: "llenar_form_mecanismo",
          assignedUserName: responsable,
          nivelMecanismo: formData.nivelMecanismo,
          nivelMecanismoTexto: formData.nivelMecanismoTexto,
          description: `Diligenciar el formulario del mecanismo articulador (${formData.nivelMecanismoTexto}) para este caso.${formData.analisisMesaTecnica ? ` Análisis de la mesa técnica: ${formData.analisisMesaTecnica}` : ""}`,
        }));
      } else if (origen.type === "comite_caso" && formData?.quienLlenaMecanismo === "equipo_tecnico") {
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "L",
          type: "llevar_form_mecanismo",
          assignedUserName: agentePorNivel(formData.nivelMecanismo),
          nivelMecanismo: formData.nivelMecanismo,
          nivelMecanismoTexto: formData.nivelMecanismoTexto,
          formMecanismo: formData.formMecanismo ?? null,
          description: `Llevar el formulario del mecanismo articulador (${formData.nivelMecanismoTexto}) diligenciado por Equipo Técnico.`,
        }));
      } else if (origen.type === "llenar_form_mecanismo") {
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "L",
          type: "llevar_form_mecanismo",
          assignedUserName: agentePorNivel(origen.nivelMecanismo),
          nivelMecanismo: origen.nivelMecanismo,
          nivelMecanismoTexto: origen.nivelMecanismoTexto,
          formMecanismo: formData?.formMecanismo ?? null,
          description: `Llevar el formulario del mecanismo articulador (${origen.nivelMecanismoTexto}) diligenciado por ${origen.assignedUserName}.`,
        }));
      } else if (origen.type === "llevar_form_mecanismo") {
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "R",
          diasVencimiento: 90,
          type: "registrar_compromisos_mecanismo",
          assignedUserName: agentePorNivel(origen.nivelMecanismo),
          nivelMecanismo: origen.nivelMecanismo,
          nivelMecanismoTexto: origen.nivelMecanismoTexto,
          description: `Registrar los compromisos adquiridos en la sesión del mecanismo articulador (${origen.nivelMecanismoTexto}) para este caso.`,
        }));
      } else if (origen.type === "registrar_compromisos_mecanismo" && formData?.compromisoSalvia) {
        const responsable = casos.find((c) => c.id === origen.casoId)?.responsable ?? origen.assignedUserName;
        nuevasTareas.push(crearTareaDerivada(origen, {
          sufijoId: "C",
          diasVencimiento: 90,
          type: "cumplir_compromiso_mecanismo",
          assignedUserName: responsable,
          nivelMecanismo: origen.nivelMecanismo,
          nivelMecanismoTexto: origen.nivelMecanismoTexto,
          description: formData.compromisoSalvia,
        }));
      }

      return nuevasTareas.length > 0 ? [...nuevasTareas, ...actualizadas] : actualizadas;
    });
  };

  const tareasDeAgente = tareas.filter((t) => t.assignedUserName === agente);

  const equiposDisponibles = useMemo(
    () => [...new Set(tareasDeAgente.map((t) => t.casoEquipo).filter(Boolean))],
    [tareasDeAgente]
  );

  const tareasFiltradas = tareasDeAgente
    .filter((t) => {
      const enTab = tabActiva === "pendientes" ? t.status === "Pendiente" : t.status === "Completada";
      const tipo = !filtroTipo || t.type === filtroTipo;
      const q = filtroCaso.trim().toLowerCase();
      const caso = !q || t.casoNombre.toLowerCase().includes(q) || t.casoDocNumero.includes(q) || t.casoTelefono?.includes(q);
      const ciudad = !filtroCiudad || t.casoCiudad.toLowerCase().includes(filtroCiudad.toLowerCase());
      const riesgo = filtroRiesgo === "Todos" || t.casoRiesgo === filtroRiesgo;
      const estadoCaso = filtroEstadoCaso === "Todos" || t.casoEstado === filtroEstadoCaso;
      const equipo = filtroEquipo === "Todos" || t.casoEquipo === filtroEquipo;
      const vinculo =
        filtroVinculo === "Todos" ||
        (filtroVinculo === "barrera" && t.barrierId != null) ||
        (filtroVinculo === "oficio" && t.entityLetterId != null) ||
        (filtroVinculo === "ninguno" && t.barrierId == null && t.entityLetterId == null);
      return enTab && tipo && caso && ciudad && riesgo && estadoCaso && equipo && vinculo;
    })
    .sort((a, b) => {
      const fechaDe = (t) => new Date(tabActiva === "pendientes" ? t.fechaLimite : t.completedAt);
      switch (orden) {
        case "fecha-asc":   return fechaDe(a) - fechaDe(b);
        case "fecha-desc":  return fechaDe(b) - fechaDe(a);
        case "nombre-asc":  return a.casoNombre.localeCompare(b.casoNombre);
        case "nombre-desc": return b.casoNombre.localeCompare(a.casoNombre);
        case "riesgo-asc":  return (RIESGO_RANK[a.casoRiesgo] ?? 0) - (RIESGO_RANK[b.casoRiesgo] ?? 0);
        case "riesgo-desc": return (RIESGO_RANK[b.casoRiesgo] ?? 0) - (RIESGO_RANK[a.casoRiesgo] ?? 0);
        default: return 0;
      }
    });

  const countPendientes = tareasDeAgente.filter((t) => t.status === "Pendiente").length;
  const countCompletadas = tareasDeAgente.filter((t) => t.status === "Completada").length;

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Tareas</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tareas asignadas a tu usuario en todos los casos</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Usuario (prototipo):</span>
          <select
            value={agente}
            onChange={(e) => setAgente(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {AGENTES_CON_TAREAS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      {/* Pestañas */}
      <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: "pendientes", label: "Pendientes", count: countPendientes },
          { id: "completadas", label: "Completadas", count: countCompletadas },
        ].map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setTabActiva(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tabActiva === id ? "bg-white text-violet-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${tabActiva === id ? "bg-violet-100 text-violet-700" : "bg-gray-200 text-gray-500"}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Filtros — fila 1 (réplica de TablaCasos: riesgo / estado del caso / equipo) */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-3 flex flex-wrap items-end gap-3">
        <div className="w-52">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Tipo de tarea</label>
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className={`w-full ${inputBase}`}
          >
            <option value="">Todos</option>
            {TIPOS_TAREA.map((t) => <option key={t.value} value={t.value}>{t.icono} {t.label}</option>)}
          </select>
        </div>
        <div className="w-40">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Nivel de riesgo</label>
          <select
            value={filtroRiesgo}
            onChange={(e) => setFiltroRiesgo(e.target.value)}
            className={`w-full ${inputBase}`}
          >
            <option value="Todos">Todos / Todas</option>
            <option value="Crítico">Crítico</option>
            <option value="Alto">Alto</option>
            <option value="Medio">Medio</option>
            <option value="Bajo">Bajo</option>
          </select>
        </div>
        <div className="w-44">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Estado del caso</label>
          <select
            value={filtroEstadoCaso}
            onChange={(e) => setFiltroEstadoCaso(e.target.value)}
            className={`w-full ${inputBase}`}
          >
            <option value="Todos">Todos / Todas</option>
            <option value="Activo">Activo</option>
            <option value="En seguimiento">En seguimiento</option>
            <option value="Cerrado">Cerrado</option>
          </select>
        </div>
        <div className="w-40">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Por equipo</label>
          <select
            value={filtroEquipo}
            onChange={(e) => setFiltroEquipo(e.target.value)}
            className={`w-full ${inputBase}`}
          >
            <option value="Todos">Todos / Todas</option>
            {equiposDisponibles.map((eq) => <option key={eq} value={eq}>{eq}</option>)}
          </select>
        </div>
        <div className="w-48">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Vinculada a</label>
          <select
            value={filtroVinculo}
            onChange={(e) => setFiltroVinculo(e.target.value)}
            className={`w-full ${inputBase}`}
          >
            <option value="Todos">Todos / Todas</option>
            <option value="barrera">Con barrera</option>
            <option value="oficio">Con oficio</option>
            <option value="ninguno">Sin vínculo</option>
          </select>
        </div>
      </div>

      {/* Filtros — fila 2 (búsqueda ampliada a teléfono + ciudad + ordenar, igual que TablaCasos) */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Caso, documento o teléfono</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              value={filtroCaso}
              onChange={(e) => setFiltroCaso(e.target.value)}
              placeholder="Ej: María González"
              className={`w-full ${inputBase} pl-9`}
            />
          </div>
        </div>
        <div className="w-44">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Ciudad</label>
          <input
            type="text"
            value={filtroCiudad}
            onChange={(e) => setFiltroCiudad(e.target.value)}
            placeholder="Ej: San Salvador"
            className={`w-full ${inputBase}`}
          />
        </div>
        <div className="w-64 ml-auto">
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Ordenar por</label>
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
            className={`w-full ${inputBase} border-violet-300 text-violet-700 font-medium`}
          >
            {ORDEN_OPCIONES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Caso</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tarea</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-48">Relaciones</th>
              {tabActiva === "completadas" && (
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Resultado</th>
              )}
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">
                {tabActiva === "pendientes" ? "Fecha límite" : "Completada"}
              </th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tareasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={tabActiva === "completadas" ? 6 : 5} className="text-center py-12 text-gray-400 text-sm">
                  No hay tareas que coincidan con los filtros
                </td>
              </tr>
            ) : (
              tareasFiltradas.map((tarea) => {
                const info = tipoInfo(tarea.type);
                const vencida = estaVencida(tarea);
                return (
                  <tr key={tarea.id} className="hover:bg-gray-50 transition-colors">
                    {/* Caso */}
                    <td className="px-5 py-4 align-top">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-gray-900 leading-tight">{tarea.casoNombre}</p>
                        <p className="text-xs text-gray-400">{tarea.casoId} · {tarea.casoDocNumero}</p>
                        <p className="text-xs text-gray-400">📍 {tarea.casoCiudad}</p>
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-lg ${riesgoColor[tarea.casoRiesgo] ?? "bg-gray-100 text-gray-600"}`}>
                          {tarea.casoRiesgo}
                        </span>
                        <div>
                          <button
                            onClick={() => onVerCaso?.(tarea.casoId)}
                            className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                          >
                            Ver caso →
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Tarea */}
                    <td className="px-5 py-4 align-top">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${tipoColor[tarea.type] ?? "bg-gray-100 text-gray-600"}`}>
                            {info.icono} {info.label}
                          </span>
                          {vencida && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                              Vencida
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-700 leading-snug">{tarea.description}</p>
                      </div>
                    </td>

                    {/* Relaciones: entidad + barrera (link si existe registro real) + oficio */}
                    <td className="px-5 py-4 align-top">
                      <div className="space-y-1">
                        {tarea.entidad && (
                          <p className="text-xs text-gray-700">🏛️ {tarea.entidad}</p>
                        )}
                        {tarea.barreraDescripcion && (
                          <p className="text-xs text-gray-500 leading-snug">
                            ⚠️ {tarea.barreraDescripcion}
                            {tarea.barrierId != null && (
                              <>
                                {" "}
                                <button
                                  onClick={() => onVerBarrera?.(tarea.casoId, tarea.barrierId)}
                                  className="text-violet-600 hover:text-violet-800 font-medium"
                                >
                                  Ver barrera →
                                </button>
                              </>
                            )}
                          </p>
                        )}
                        {tarea.entityLetterId && (
                          <p className="text-xs text-gray-500">
                            📄 {tarea.entityLetterId}
                            {tarea.entityLetterAsunto && <span className="text-gray-400"> · {tarea.entityLetterAsunto}</span>}
                          </p>
                        )}
                        {!tarea.entidad && !tarea.barreraDescripcion && !tarea.entityLetterId && (
                          <p className="text-xs text-gray-300">—</p>
                        )}
                      </div>
                    </td>

                    {/* Resultado (solo Completadas) */}
                    {tabActiva === "completadas" && (
                      <td className="px-5 py-4 align-top">
                        <p className="text-xs text-gray-600 leading-snug">{tarea.result ?? "—"}</p>
                      </td>
                    )}

                    {/* Fecha */}
                    <td className="px-5 py-4 align-top">
                      <p className="text-xs text-gray-500">
                        {tabActiva === "pendientes"
                          ? tarea.fechaLimite ?? "—"
                          : tarea.completedAt?.split("T")[0] ?? "—"}
                      </p>
                    </td>

                    {/* Acción */}
                    <td className="px-5 py-4 align-top">
                      {tabActiva === "pendientes" ? (
                        <button
                          onClick={() => setTareaAGestionar(tarea)}
                          className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                        >
                          Gestionar
                        </button>
                      ) : (
                        <button
                          onClick={() => setTareaEnDetalle(tarea)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                        >
                          Ver detalle →
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {tareaEnDetalle && (
        <ModalDetalleTareaCompletada
          tarea={tareaEnDetalle}
          onCerrar={() => setTareaEnDetalle(null)}
        />
      )}

      {tareaAGestionar && (
        <ModalCompletarTarea
          tarea={tareaAGestionar}
          onCerrar={() => setTareaAGestionar(null)}
          onGuardar={(formData) => {
            handleCompletar(tareaAGestionar.id, formData);
            setTareaAGestionar(null);
          }}
        />
      )}
    </div>
  );
}
