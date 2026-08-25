import { useState, useMemo, useEffect } from "react";
import { tareasEntidad as tareasIniciales } from "../data/misTareasEntidadData";
import {
  entidadesPorCaso,
  ESTADO_RESPUESTA_INSTITUCIONAL_OPCIONES,
  ACCIONES_ADELANTADAS_POR_ENTIDAD,
} from "../data/entidadesData";

const riesgoColor = {
  "Crítico": "bg-red-100 text-red-700",
  "Alto":    "bg-orange-100 text-orange-700",
  "Medio":   "bg-yellow-100 text-yellow-700",
  "Bajo":    "bg-green-100 text-green-700",
};

const estadoRespuestaColor = {
  "Iniciado": "bg-yellow-100 text-yellow-700",
  "En proceso": "bg-blue-100 text-blue-700",
  "Concluido": "bg-green-100 text-green-700",
};

function ModalCompletarAccion({ tarea, onCerrar, onGuardar }) {
  const [accionesAdelantadas, setAccionesAdelantadas] = useState([]);
  const [otraActiva, setOtraActiva] = useState(false);
  const [otraAccion, setOtraAccion] = useState("");
  const [numeroRadicado, setNumeroRadicado] = useState("");
  const [infoAdicional, setInfoAdicional] = useState("");
  const [estadoRespuesta, setEstadoRespuesta] = useState("");
  const [error, setError] = useState("");

  const opcionesAcciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[tarea.entidad] ?? [];

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const toggleAccion = (accion) => {
    setAccionesAdelantadas((prev) =>
      prev.includes(accion) ? prev.filter((a) => a !== accion) : [...prev, accion]
    );
  };

  const handleGuardar = () => {
    if (!estadoRespuesta) { setError("Selecciona el estado general de la Respuesta Institucional"); return; }
    const accionesFinal = otraActiva && otraAccion.trim()
      ? [...accionesAdelantadas, `Otra: ${otraAccion.trim()}`]
      : accionesAdelantadas;
    onGuardar({
      tareaId: tarea.id,
      accionesAdelantadas: accionesFinal,
      numeroRadicado: numeroRadicado.trim() || null,
      infoAdicional: infoAdicional.trim() || null,
      estadoRespuesta,
    });
    onCerrar();
  };

  const inputBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Completar acción institucional</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-snug max-w-xs">{tarea.descripcion}</p>
            </div>
            <button onClick={onCerrar} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0">✕</button>
          </div>

          <div className="px-6 py-5 space-y-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Respuesta Institucional</p>

            {/* Acciones adelantadas */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Acciones adelantadas</label>
              <div className="flex flex-wrap gap-2">
                {opcionesAcciones.map((accion) => {
                  const activo = accionesAdelantadas.includes(accion);
                  return (
                    <button
                      key={accion}
                      type="button"
                      onClick={() => toggleAccion(accion)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        activo
                          ? "bg-violet-600 text-white border-violet-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                      }`}
                    >
                      {activo ? "✓ " : ""}{accion}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setOtraActiva((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    otraActiva
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                  }`}
                >
                  {otraActiva ? "✓ " : ""}Otra ¿Cuál?
                </button>
              </div>
              {otraActiva && (
                <input
                  type="text"
                  value={otraAccion}
                  onChange={(e) => setOtraAccion(e.target.value)}
                  placeholder="Describe la otra acción adelantada..."
                  className={`${inputBase} mt-2`}
                />
              )}
            </div>

            {/* N° de radicado / NUNC / MP */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                En línea con las acciones adelantadas, ¿cuenta con un N° de radicado, NUNC, MP, etc.?
              </label>
              <input
                type="text"
                value={numeroRadicado}
                onChange={(e) => setNumeroRadicado(e.target.value)}
                placeholder="Ej: NUNC 123456789012"
                className={inputBase}
              />
            </div>

            {/* Ampliar información */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                ¿Desea ampliar información sobre la gestión y atención del caso?
              </label>
              <textarea
                rows={4}
                value={infoAdicional}
                onChange={(e) => setInfoAdicional(e.target.value)}
                placeholder="Describe cómo se atendió esta acción institucional..."
                className={`${inputBase} resize-none`}
              />
            </div>

            {/* Estado general */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Estado general de la Respuesta Institucional <span className="text-red-400">*</span>
              </label>
              <select
                value={estadoRespuesta}
                onChange={(e) => { setEstadoRespuesta(e.target.value); setError(""); }}
                className={`${inputBase} ${error ? "border-red-300 bg-red-50" : ""}`}
              >
                <option value="">Selecciona una opción...</option>
                {ESTADO_RESPUESTA_INSTITUCIONAL_OPCIONES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">Cancelar</button>
            <button onClick={handleGuardar} className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium">Guardar</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function MisTareasEntidad({ onVerCaso, onVerDetalleEntidad }) {
  const entidadesDisponibles = useMemo(() => [...new Set(tareasIniciales.map((t) => t.entidad))], []);
  const [entidad, setEntidad] = useState(entidadesDisponibles[0] ?? "");
  const [tareas, setTareas] = useState(tareasIniciales);
  const [tabActiva, setTabActiva] = useState("pendientes");
  const [filtroDocumento, setFiltroDocumento] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [tareaActiva, setTareaActiva] = useState(null);

  const handleCompletar = ({ tareaId, accionesAdelantadas, numeroRadicado, infoAdicional, estadoRespuesta }) => {
    setTareas((prev) =>
      prev.map((t) =>
        t.id === tareaId
          ? {
              ...t,
              estado: "Completada",
              accionesAdelantadas,
              numeroRadicado,
              infoAdicional,
              estadoRespuesta,
              fechaCompletada: new Date().toISOString().split("T")[0],
            }
          : t
      )
    );
  };

  const relacionDe = (tarea) =>
    entidadesPorCaso[tarea.casoId]?.find((e) => e.entidad === tarea.entidad);

  const tareasDeEntidad = tareas.filter((t) => t.entidad === entidad);

  const tareasFiltradas = tareasDeEntidad.filter((t) => {
    const enTab = tabActiva === "pendientes" ? t.estado === "Pendiente" : t.estado === "Completada";
    const documento = !filtroDocumento || t.casoDocNumero.includes(filtroDocumento);
    const ciudad = !filtroCiudad || t.casoCiudad.toLowerCase().includes(filtroCiudad.toLowerCase());
    return enTab && documento && ciudad;
  });

  const countPendientes = tareasDeEntidad.filter((t) => t.estado === "Pendiente").length;
  const countCompletadas = tareasDeEntidad.filter((t) => t.estado === "Completada").length;

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Acciones Institucionales</h1>
          <p className="text-sm text-gray-500 mt-0.5">Acciones institucionales asignadas a tu entidad por caso</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Entidad (prototipo):</span>
          <select
            value={entidad}
            onChange={(e) => setEntidad(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {entidadesDisponibles.map((e) => <option key={e} value={e}>{e}</option>)}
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

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-2 gap-3 max-w-lg">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Documento de identidad</label>
          <input
            type="text"
            value={filtroDocumento}
            onChange={(e) => setFiltroDocumento(e.target.value)}
            placeholder="Ej: 1023456780"
            className={`w-full ${inputBase}`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Ciudad</label>
          <input
            type="text"
            value={filtroCiudad}
            onChange={(e) => setFiltroCiudad(e.target.value)}
            placeholder="Ej: San Salvador"
            className={`w-full ${inputBase}`}
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Caso</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Acción institucional</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Relación con Entidad</th>
              {tabActiva === "pendientes" ? (
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">Acción</th>
              ) : (
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Gestión realizada</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tareasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12 text-gray-400 text-sm">
                  No hay acciones institucionales que coincidan con los filtros
                </td>
              </tr>
            ) : (
              tareasFiltradas.map((tarea) => {
                const relacion = relacionDe(tarea);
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

                  {/* Acción institucional */}
                  <td className="px-5 py-4 align-top">
                    {tarea.solicitudes?.length > 0 ? (
                      <div className="space-y-2">
                        {tarea.solicitudes.map((s) => (
                          <div key={s.obligacion}>
                            <p className="text-xs font-semibold text-gray-700 leading-snug">{s.obligacion}</p>
                            <p className="text-xs text-gray-500 leading-snug">{s.descripcion}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">Sin solicitudes registradas</p>
                    )}
                  </td>

                  {/* Relación con Entidad */}
                  <td className="px-5 py-4 align-top">
                    {relacion ? (
                      <div className="space-y-1.5">
                        {(() => {
                          const obligaciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[relacion.entidad] ?? [];
                          const completadas = new Set(relacion.obligacionesCompletadas ?? []);
                          return obligaciones.length > 0 ? (
                            <div>
                              <span className="text-gray-400 text-xs block mb-0.5">
                                Checklist entidad <span className="text-gray-400">({completadas.size}/{obligaciones.length} completadas)</span>
                              </span>
                              <ul className="space-y-0.5">
                                {obligaciones.map((obligacion) => {
                                  const completa = completadas.has(obligacion);
                                  return (
                                    <li key={obligacion} className="flex items-start gap-1.5">
                                      <span className="mt-0.5 flex-shrink-0">{completa ? "✅" : "⭕"}</span>
                                      <span className="text-xs text-gray-700">{obligacion}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-400 italic">Sin checklist definido</p>
                          );
                        })()}
                        <div>
                          <button
                            onClick={() => onVerDetalleEntidad?.(relacion, tarea.casoId)}
                            className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                          >
                            Ver detalle →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">—</p>
                    )}
                  </td>

                  {/* Acción o Gestión */}
                  {tabActiva === "pendientes" ? (
                    <td className="px-5 py-4 align-top">
                      <button
                        onClick={() => setTareaActiva(tarea)}
                        className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                      >
                        Completar
                      </button>
                    </td>
                  ) : (
                    <td className="px-5 py-4 align-top">
                      <div className="space-y-1.5">
                        {tarea.estadoRespuesta && (
                          <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${estadoRespuestaColor[tarea.estadoRespuesta] ?? "bg-gray-100 text-gray-600"}`}>
                            {tarea.estadoRespuesta}
                          </span>
                        )}
                        {tarea.accionesAdelantadas?.length > 0 && (
                          <p className="text-xs text-gray-600 leading-relaxed">{tarea.accionesAdelantadas.join(", ")}</p>
                        )}
                        {tarea.infoAdicional && (
                          <p className="text-xs text-gray-600 leading-relaxed">{tarea.infoAdicional}</p>
                        )}
                        {tarea.numeroRadicado && (
                          <p className="text-xs text-gray-400">N° radicado: {tarea.numeroRadicado}</p>
                        )}
                      </div>
                      {tarea.fechaCompletada && (
                        <p className="text-xs text-gray-400 mt-1">📅 {tarea.fechaCompletada}</p>
                      )}
                    </td>
                  )}
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {tareaActiva && (
        <ModalCompletarAccion
          tarea={tareaActiva}
          onCerrar={() => setTareaActiva(null)}
          onGuardar={handleCompletar}
        />
      )}
    </div>
  );
}
