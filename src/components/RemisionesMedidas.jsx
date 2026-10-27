import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisionesMedidas as remisionesIniciales, ESTADOS_MEDIDA, AGENTES_MEDIDAS, PROFESIONALES_TECNICO } from "../data/remisionesMedidasData";

const RESULTADOS_REVISION_TECNICA = [
  "Aprobado para caracterización ME",
  "Devuelto para ajuste",
  "Devuelto para acompañamiento",
];

const ESTADO_SEGUN_RESULTADO = {
  "Aprobado para caracterización ME": "Por asignar",
  "Devuelto para ajuste": "Devuelta para justificación",
  "Devuelto para acompañamiento": "Devuelta a seguimiento",
};

const urgenciaBadge = {
  "Riesgo inminente": "bg-red-100 text-red-700 border-red-200",
  "Normal":           "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const STATS = [
  { label: "Total",                key: "total",         color: "text-gray-800",   bg: "bg-white"     },
  { label: "🔥 Riesgo inminente",  key: "riesgoInminente",color: "text-red-700",   bg: "bg-red-50"    },
  { label: "Pendiente de Revisión",key: "revision",      color: "text-purple-700", bg: "bg-purple-50" },
  { label: "Por asignar",          key: "porAsignar",    color: "text-gray-600",   bg: "bg-gray-50"   },
  { label: "Asignadas",            key: "asignadas",     color: "text-blue-700",   bg: "bg-blue-50"   },
  { label: "En gestión documental",key: "gestion",       color: "text-yellow-700", bg: "bg-yellow-50" },
  { label: "Caracterizado",        key: "caracterizado", color: "text-sky-700",    bg: "bg-sky-50"    },
  { label: "Aprobadas",            key: "aprobadas",     color: "text-green-700",  bg: "bg-green-50"  },
];

// Las 4 bandejas de alerta de riesgo inminente (Supervisor ME → Supervisión del
// Convenio → Cruz Roja → Agente de Medidas), siempre a la espera de que alguien
// actúe de inmediato — ver TabTareasMedida.jsx (Vía A / Vía B).
const ESTADOS_RIESGO_INMINENTE = [
  "Riesgo inminente: por decidir vía",
  "Riesgo inminente: por escalar a Cruz Roja",
  "Riesgo inminente: por entregar medida",
  "Riesgo inminente: por confirmar seguridad",
];

function calcStats(list) {
  return {
    total:          list.length,
    riesgoInminente: list.filter((r) => ESTADOS_RIESGO_INMINENTE.includes(r.estado)).length,
    revision:       list.filter((r) => r.estado === "Pendiente de Revisión").length,
    porAsignar:     list.filter((r) => r.estado === "Por asignar").length,
    asignadas:      list.filter((r) => r.estado === "Asignada").length,
    gestion:        list.filter((r) => r.estado === "En gestión documental").length,
    caracterizado:  list.filter((r) => r.estado === "Caracterizado").length,
    aprobadas:      list.filter((r) => r.estado === "Aprobadas").length,
  };
}

function ModalReasignar({ cantidad, onConfirmar, onCerrar }) {
  const [agenteId, setAgenteId] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Reasignar remisiones</h2>
        <p className="text-sm text-gray-500 mb-5">
          {cantidad} remisión{cantidad !== 1 ? "es" : ""} seleccionada{cantidad !== 1 ? "s" : ""}. Elige el agente destino.
        </p>
        <label className="block text-xs font-medium text-gray-700 mb-1.5">Agente de Medidas</label>
        <select value={agenteId} onChange={(e) => setAgenteId(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white mb-6">
          <option value="">Seleccionar agente…</option>
          {AGENTES_MEDIDAS.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
        </select>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!agenteId} onClick={() => onConfirmar(agenteId)}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Reasignar
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalRevisionTecnica({ remision, onConfirmar, onCerrar }) {
  const [profesional, setProfesional] = useState("");
  const [concepto, setConcepto] = useState("");
  const [resultado, setResultado] = useState("");
  const listo = profesional && concepto.trim() && resultado;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Revisión Equipo Técnico</h2>
        <p className="text-sm text-gray-500 mb-5">
          Caso <span className="font-medium text-gray-700">{remision.caso.nombre}</span> · {remision.caso.id}
        </p>

        <label className="block text-xs font-medium text-gray-700 mb-1.5">Profesional que revisa</label>
        <select value={profesional} onChange={(e) => setProfesional(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white mb-4">
          <option value="">Seleccionar profesional…</option>
          {PROFESIONALES_TECNICO.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>

        <label className="block text-xs font-medium text-gray-700 mb-1.5">Concepto técnico</label>
        <textarea rows={4} value={concepto} onChange={(e) => setConcepto(e.target.value)}
          placeholder="Análisis cualificado del caso: criterios identificados, condiciones de riesgo y recomendaciones de la revisión."
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-4" />

        <label className="block text-xs font-medium text-gray-700 mb-1.5">Resultado de la revisión</label>
        <div className="flex flex-col gap-2 mb-6">
          {RESULTADOS_REVISION_TECNICA.map((r) => (
            <button key={r} type="button" onClick={() => setResultado(r)}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                resultado === r
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50"
              }`}>
              {r}
            </button>
          ))}
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!listo} onClick={() => onConfirmar({ profesional, concepto, resultado })}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Guardar revisión
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RemisionesMedidas() {
  const navigate = useNavigate();
  const [rolVista, setRolVista] = useState("Supervisor Medidas");
  const [remisiones, setRemisiones] = useState(remisionesIniciales);
  const [seleccionadas, setSeleccionadas] = useState(new Set());
  const [mostrarModal, setMostrarModal] = useState(false);
  const [casoRevisionTecnica, setCasoRevisionTecnica] = useState(null);

  const [filtroDoc,    setFiltroDoc]    = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroAgente, setFiltroAgente] = useState("");
  const [filtroUrg,    setFiltroUrg]    = useState("");

  const esCruzRoja   = rolVista === "Operador Cruz Roja";
  const esSupervisor = rolVista === "Supervisor Medidas";
  const esTecnico     = rolVista === "Equipo Técnico";
  const esConvenio    = rolVista === "Supervisión del Convenio";
  // Supervisor y Equipo Técnico comparten la capacidad de revisar la bandeja
  // "Pendiente de Revisión" (concepto cualificado, enfoque jurídico).
  const puedeRevisarTecnico = esSupervisor || esTecnico;

  const remisionesFiltradas = useMemo(() => {
    const filtradas = remisiones.filter((r) => {
      if (esCruzRoja && r.estado !== "Aprobadas" && r.estado !== "Por cotizar" && r.estado !== "Riesgo inminente: por entregar medida") return false;
      if (esTecnico  && r.estado !== "Pendiente de Revisión") return false;
      if (esConvenio && r.estado !== "Por revisar trazabilidad" && r.estado !== "Por aprobar cotizaciones" && r.estado !== "Riesgo inminente: por escalar a Cruz Roja") return false;
      if (filtroDoc    && !r.caso.docNumero.includes(filtroDoc) && !r.caso.nombre.toLowerCase().includes(filtroDoc.toLowerCase())) return false;
      if (filtroEstado && r.estado !== filtroEstado) return false;
      if (filtroUrg    && r.urgencia !== filtroUrg) return false;
      if (filtroAgente) {
        if (filtroAgente === "sin-asignar") { if (r.agenteAsignado) return false; }
        else { if (r.agenteAsignado?.id !== filtroAgente) return false; }
      }
      return true;
    });
    // Los casos de riesgo inminente siempre aparecen primero, sin importar el
    // filtro o la vista de rol activa.
    return [...filtradas].sort((a, b) => {
      const prioridadA = a.urgencia === "Riesgo inminente" ? 0 : 1;
      const prioridadB = b.urgencia === "Riesgo inminente" ? 0 : 1;
      return prioridadA - prioridadB;
    });
  }, [remisiones, filtroDoc, filtroEstado, filtroAgente, filtroUrg, esCruzRoja, esTecnico, esConvenio]);

  const stats = calcStats(remisiones);
  const todasSeleccionadas = remisionesFiltradas.length > 0 && remisionesFiltradas.every((r) => seleccionadas.has(r.id));

  const toggleSeleccion = (id) => {
    setSeleccionadas((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  };

  const toggleTodas = () => {
    if (todasSeleccionadas) setSeleccionadas(new Set());
    else setSeleccionadas(new Set(remisionesFiltradas.map((r) => r.id)));
  };

  const handleAsignarUno = (remisionId) => {
    setSeleccionadas(new Set([remisionId]));
    setMostrarModal(true);
  };

  const handleReasignar = (agenteId) => {
    const agente = AGENTES_MEDIDAS.find((a) => a.id === agenteId);
    setRemisiones((prev) =>
      prev.map((r) =>
        seleccionadas.has(r.id)
          ? { ...r, agenteAsignado: agente, estado: "Asignada" }
          : r
      )
    );
    setSeleccionadas(new Set());
    setMostrarModal(false);
  };

  const handleRevisionTecnica = ({ profesional, concepto, resultado }) => {
    const remisionId = casoRevisionTecnica.id;
    setRemisiones((prev) =>
      prev.map((r) =>
        r.id === remisionId
          ? {
              ...r,
              estado: ESTADO_SEGUN_RESULTADO[resultado],
              revisionTecnica: { profesional, concepto, resultado, fecha: new Date().toISOString().slice(0, 10) },
            }
          : r
      )
    );
    setCasoRevisionTecnica(null);
  };

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white";

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Remisiones Medidas de Emergencia</h1>
          <p className="text-sm text-gray-500 mt-0.5">Gestión de remisiones al equipo de medidas de emergencia</p>
        </div>
        <div className="flex items-center gap-3">
          {seleccionadas.size > 0 && esSupervisor && (
            <button onClick={() => setMostrarModal(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              ↺ Reasignar {seleccionadas.size} seleccionada{seleccionadas.size !== 1 ? "s" : ""}
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-medium">Vista (prototipo):</span>
            <select value={rolVista} onChange={(e) => { setRolVista(e.target.value); setSeleccionadas(new Set()); }}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
              {["Supervisor Medidas", "Equipo Técnico", "Supervisión del Convenio", "Operador Cruz Roja"].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </div>

      {esSupervisor && (
        <div className="grid grid-cols-8 gap-4 mb-6">
          {STATS.map((s) => (
            <div key={s.key} className={`${s.bg} border border-gray-200 rounded-xl px-4 py-2 flex items-center justify-between`}>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{stats[s.key]}</p>
            </div>
          ))}
        </div>
      )}

      {esCruzRoja && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <span className="text-green-600">🤝</span>
          <p className="text-sm text-green-700">Mostrando casos "Por cotizar", "Riesgo inminente: por entregar medida" (prioritario) y "Aprobadas" pendientes de otorgamiento.</p>
        </div>
      )}

      {esTecnico && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <span className="text-purple-600">⚖️</span>
          <p className="text-sm text-purple-700">Bandeja "Pendiente de Revisión": casos remitidos a Medidas de Emergencia a la espera del concepto cualificado del Equipo Técnico.</p>
        </div>
      )}

      {esConvenio && (
        <div className="bg-fuchsia-50 border border-fuchsia-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <span className="text-fuchsia-600">📂</span>
          <p className="text-sm text-fuchsia-700">Mostrando casos "Por revisar trazabilidad", "Por aprobar cotizaciones" y "Riesgo inminente: por escalar a Cruz Roja" (prioritario) a cargo de Supervisión del Convenio.</p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <input placeholder="Nombre o doc. identidad" value={filtroDoc} onChange={(e) => setFiltroDoc(e.target.value)} className={inputBase} />
          {esSupervisor && (
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={inputBase}>
              <option value="">Estado remisión</option>
              {Object.keys(ESTADOS_MEDIDA).map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          )}
          {esSupervisor && (
            <select value={filtroAgente} onChange={(e) => setFiltroAgente(e.target.value)} className={inputBase}>
              <option value="">Agente asignado</option>
              <option value="sin-asignar">Sin asignar</option>
              {AGENTES_MEDIDAS.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          )}
          <select value={filtroUrg} onChange={(e) => setFiltroUrg(e.target.value)} className={inputBase}>
            <option value="">Urgencia</option>
            {["Riesgo inminente", "Normal"].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <button onClick={() => { setFiltroDoc(""); setFiltroEstado(""); setFiltroAgente(""); setFiltroUrg(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors text-left px-1">
            Limpiar filtros
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className={`grid gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide ${esSupervisor ? "grid-cols-[2.5rem_1fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1fr]"}`}>
          {esSupervisor && (
            <div className="flex items-center justify-center">
              <input type="checkbox" checked={todasSeleccionadas} onChange={toggleTodas} className="rounded accent-emerald-600 cursor-pointer" />
            </div>
          )}
          <span>Caso</span>
          <span>Remisión</span>
          <span>Estado y asignación</span>
        </div>

        {remisionesFiltradas.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">No hay remisiones que coincidan con los filtros.</div>
        ) : (
          remisionesFiltradas.map((r) => {
            const seleccionada = seleccionadas.has(r.id);
            return (
              <div key={r.id}
                className={`grid gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors ${esSupervisor ? "grid-cols-[2.5rem_1fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1fr]"} ${seleccionada ? "bg-emerald-50/40" : ""}`}>
                {esSupervisor && (
                  <div className="flex items-center justify-center pt-1">
                    <input type="checkbox" checked={seleccionada} onChange={() => toggleSeleccion(r.id)} className="rounded accent-emerald-600 cursor-pointer" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm truncate">{r.caso.nombre}</span>
                    <BadgeRiesgo nivel={r.caso.nivelRiesgo} />
                  </div>
                  <p className="text-xs text-gray-400 mb-0.5">{r.caso.id} · {r.caso.docNumero}</p>
                  <p className="text-xs text-gray-500 mb-1">{r.caso.municipio}</p>
                  <button onClick={() => navigate(`/casos/${r.caso.id}`)}
                    className="text-xs text-emerald-600 hover:text-emerald-800 font-medium transition-colors">Ver caso →</button>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {r.medidasSolicitadas.map((m) => (
                      <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">{m}</span>
                    ))}
                  </div>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full border font-medium mb-1 ${urgenciaBadge[r.urgencia]}`}>{r.urgencia}</span>
                  <p className="text-xs text-gray-500 mb-0.5"><span className="font-medium text-gray-700">Por:</span> {r.remitidoPor.nombre}</p>
                  <p className="text-xs text-gray-400 mb-1">{r.fechaRemision}</p>
                  <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                    className="text-xs text-emerald-600 hover:text-emerald-800 font-medium transition-colors">Ver detalle →</button>
                </div>
                <div className="min-w-0">
                  <span className={`inline-block text-xs px-2.5 py-1 rounded-full border font-medium mb-3 ${ESTADOS_MEDIDA[r.estado]}`}>{r.estado}</span>

                  {esSupervisor && r.estado === "Riesgo inminente: por decidir vía" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-red-600 hover:bg-red-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors animate-pulse">
                      🔥 Decidir vía de atención
                    </button>
                  ) : esConvenio && r.estado === "Riesgo inminente: por escalar a Cruz Roja" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      🔥 Escalar a Cruz Roja
                    </button>
                  ) : esCruzRoja && r.estado === "Riesgo inminente: por entregar medida" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-pink-600 hover:bg-pink-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      🔥 Entregar medida inmediata
                    </button>
                  ) : puedeRevisarTecnico && r.estado === "Pendiente de Revisión" ? (
                    <button onClick={() => setCasoRevisionTecnica(r)}
                      className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      ⚖️ Revisar (Equipo Técnico)
                    </button>
                  ) : esSupervisor && r.estado === "Por asignar" ? (
                    <button onClick={() => handleAsignarUno(r.id)}
                      className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      👤 Asignar agente
                    </button>
                  ) : esSupervisor && r.estado === "Caracterizado" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-sky-600 hover:bg-sky-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      📄 Revisar caracterización
                    </button>
                  ) : esConvenio && r.estado === "Por revisar trazabilidad" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      📂 Revisar trazabilidad
                    </button>
                  ) : esConvenio && r.estado === "Por aprobar cotizaciones" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-lime-600 hover:bg-lime-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      ✅ Aprobar cotizaciones
                    </button>
                  ) : esCruzRoja && r.estado === "Por cotizar" ? (
                    <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                      className="text-xs bg-orange-600 hover:bg-orange-700 text-white font-medium px-3 py-1.5 rounded-lg transition-colors">
                      💰 Cargar cotizaciones
                    </button>
                  ) : r.agenteAsignado ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                        {r.agenteAsignado.nombre.charAt(0)}
                      </div>
                      <span className="text-xs text-gray-700 truncate">{r.agenteAsignado.nombre}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Sin agente asignado</span>
                  )}

                  {r.revisionTecnica && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Concepto técnico ({r.revisionTecnica.fecha}):</span> {r.revisionTecnica.resultado}</p>
                      <p className="text-xs text-gray-400 italic truncate">Por: {r.revisionTecnica.profesional}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">
        {remisionesFiltradas.length} de {remisiones.length} remisiones
      </p>

      {mostrarModal && (
        <ModalReasignar cantidad={seleccionadas.size} onConfirmar={handleReasignar} onCerrar={() => setMostrarModal(false)} />
      )}

      {casoRevisionTecnica && (
        <ModalRevisionTecnica remision={casoRevisionTecnica} onConfirmar={handleRevisionTecnica} onCerrar={() => setCasoRevisionTecnica(null)} />
      )}
    </div>
  );
}
