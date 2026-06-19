import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisionesMedidas as remisionesIniciales, ESTADOS_MEDIDA, AGENTES_MEDIDAS } from "../data/remisionesMedidasData";

const urgenciaBadge = {
  Alta:  "bg-red-100 text-red-700 border-red-200",
  Media: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const STATS = [
  { label: "Total",              key: "total",      color: "text-gray-800",   bg: "bg-white"     },
  { label: "Pendiente asig.",    key: "pendiente",  color: "text-yellow-700", bg: "bg-yellow-50" },
  { label: "Por Aprobar",        key: "porAprobar", color: "text-orange-700", bg: "bg-orange-50" },
  { label: "Aprobadas/Otorgadas",key: "aprobadas",  color: "text-green-700",  bg: "bg-green-50"  },
];

function calcStats(list) {
  return {
    total:      list.length,
    pendiente:  list.filter((r) => r.estado === "Pendiente asignación").length,
    porAprobar: list.filter((r) => r.estado === "Por Aprobar").length,
    aprobadas:  list.filter((r) => r.estado === "Aprobada" || r.estado === "Otorgada").length,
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

export default function RemisionesMedidas() {
  const navigate = useNavigate();
  const [rolVista, setRolVista] = useState("Supervisor Medidas");
  const [remisiones, setRemisiones] = useState(remisionesIniciales);
  const [seleccionadas, setSeleccionadas] = useState(new Set());
  const [mostrarModal, setMostrarModal] = useState(false);

  const [filtroDoc,    setFiltroDoc]    = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroAgente, setFiltroAgente] = useState("");
  const [filtroUrg,    setFiltroUrg]    = useState("");

  const esCruzRoja = rolVista === "Operador Cruz Roja";

  const remisionesFiltradas = useMemo(() => {
    return remisiones.filter((r) => {
      if (esCruzRoja && r.estado !== "Aprobada" && r.estado !== "Otorgada") return false;
      if (filtroDoc    && !r.caso.docNumero.includes(filtroDoc) && !r.caso.nombre.toLowerCase().includes(filtroDoc.toLowerCase())) return false;
      if (filtroEstado && r.estado !== filtroEstado) return false;
      if (filtroUrg    && r.urgencia !== filtroUrg) return false;
      if (filtroAgente) {
        if (filtroAgente === "sin-asignar") { if (r.agenteAsignado) return false; }
        else { if (r.agenteAsignado?.id !== filtroAgente) return false; }
      }
      return true;
    });
  }, [remisiones, filtroDoc, filtroEstado, filtroAgente, filtroUrg, esCruzRoja]);

  const stats = calcStats(remisiones);
  const todasSeleccionadas = remisionesFiltradas.length > 0 && remisionesFiltradas.every((r) => seleccionadas.has(r.id));

  const toggleSeleccion = (id) => {
    setSeleccionadas((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  };

  const toggleTodas = () => {
    if (todasSeleccionadas) setSeleccionadas(new Set());
    else setSeleccionadas(new Set(remisionesFiltradas.map((r) => r.id)));
  };

  const handleReasignar = (agenteId) => {
    const agente = AGENTES_MEDIDAS.find((a) => a.id === agenteId);
    setRemisiones((prev) =>
      prev.map((r) =>
        seleccionadas.has(r.id)
          ? { ...r, agenteAsignado: agente, estado: r.estado === "Pendiente asignación" ? "Asignada" : r.estado }
          : r
      )
    );
    setSeleccionadas(new Set());
    setMostrarModal(false);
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
          {seleccionadas.size > 0 && !esCruzRoja && (
            <button onClick={() => setMostrarModal(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              ↺ Reasignar {seleccionadas.size} seleccionada{seleccionadas.size !== 1 ? "s" : ""}
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-medium">Vista (prototipo):</span>
            <select value={rolVista} onChange={(e) => { setRolVista(e.target.value); setSeleccionadas(new Set()); }}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
              {["Supervisor Medidas", "Operador Cruz Roja"].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </div>

      {!esCruzRoja && (
        <div className="grid grid-cols-4 gap-4 mb-6">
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
          <p className="text-sm text-green-700">Mostrando medidas aprobadas pendientes de otorgamiento.</p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <input placeholder="Nombre o doc. identidad" value={filtroDoc} onChange={(e) => setFiltroDoc(e.target.value)} className={inputBase} />
          {!esCruzRoja && (
            <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={inputBase}>
              <option value="">Estado remisión</option>
              {Object.keys(ESTADOS_MEDIDA).map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          )}
          {!esCruzRoja && (
            <select value={filtroAgente} onChange={(e) => setFiltroAgente(e.target.value)} className={inputBase}>
              <option value="">Agente asignado</option>
              <option value="sin-asignar">Sin asignar</option>
              {AGENTES_MEDIDAS.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          )}
          <select value={filtroUrg} onChange={(e) => setFiltroUrg(e.target.value)} className={inputBase}>
            <option value="">Urgencia</option>
            {["Alta", "Media"].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <button onClick={() => { setFiltroDoc(""); setFiltroEstado(""); setFiltroAgente(""); setFiltroUrg(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors text-left px-1">
            Limpiar filtros
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className={`grid gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide ${!esCruzRoja ? "grid-cols-[2.5rem_1fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1fr]"}`}>
          {!esCruzRoja && (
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
                className={`grid gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors ${!esCruzRoja ? "grid-cols-[2.5rem_1fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1fr]"} ${seleccionada ? "bg-emerald-50/40" : ""}`}>
                {!esCruzRoja && (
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
                  {r.agenteAsignado ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                        {r.agenteAsignado.nombre.charAt(0)}
                      </div>
                      <span className="text-xs text-gray-700 truncate">{r.agenteAsignado.nombre}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Sin agente asignado</span>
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
    </div>
  );
}
