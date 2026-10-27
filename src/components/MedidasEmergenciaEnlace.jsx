import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisionesMedidas, ESTADOS_MEDIDA } from "../data/remisionesMedidasData";

const urgenciaBadge = {
  "Riesgo inminente": "bg-red-100 text-red-700 border-red-200",
  "Normal":           "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const ESTADOS_NO_ACTIVOS = ["Pendiente de Revisión", "Por asignar", "Devuelta para justificación", "Devuelta a seguimiento"];

export default function MedidasEmergenciaEnlace() {
  const navigate = useNavigate();
  const [filtroMun,    setFiltroMun]    = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroUrg,    setFiltroUrg]    = useState("");

  const casosTerritoriales = useMemo(() => {
    return remisionesMedidas.filter((r) => {
      if (ESTADOS_NO_ACTIVOS.includes(r.estado)) return false;
      if (filtroMun    && !r.caso.municipio.toLowerCase().includes(filtroMun.toLowerCase())) return false;
      if (filtroEstado && r.estado !== filtroEstado) return false;
      if (filtroUrg    && r.urgencia !== filtroUrg) return false;
      return true;
    });
  }, [filtroMun, filtroEstado, filtroUrg]);

  const porGestionar = casosTerritoriales.filter((r) => r.estado === "Asignada").length;
  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Medidas de Emergencia — Gestión Territorial</h1>
        <p className="text-sm text-gray-500 mt-0.5">Casos que requieren gestión de medidas en campo</p>
      </div>

      {porGestionar > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <span className="text-emerald-600">🗺️</span>
          <p className="text-sm text-emerald-700 font-medium">
            {porGestionar} caso{porGestionar !== 1 ? "s" : ""} requiere{porGestionar !== 1 ? "n" : ""} gestión territorial activa.
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
          <p className="text-xs text-gray-500">Total activos</p>
          <p className="text-2xl font-bold text-gray-800">{casosTerritoriales.length}</p>
        </div>
        <div className="bg-yellow-50 border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
          <p className="text-xs text-gray-500">Por gestionar</p>
          <p className="text-2xl font-bold text-yellow-700">{porGestionar}</p>
        </div>
        <div className="bg-red-50 border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
          <p className="text-xs text-gray-500">Riesgo inminente</p>
          <p className="text-2xl font-bold text-red-700">{casosTerritoriales.filter((r) => r.urgencia === "Riesgo inminente").length}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="flex gap-3">
          <input placeholder="Municipio" value={filtroMun} onChange={(e) => setFiltroMun(e.target.value)} className={`${inputBase} flex-1`} />
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={`${inputBase} w-48`}>
            <option value="">Todos los estados</option>
            {Object.keys(ESTADOS_MEDIDA).filter((e) => !ESTADOS_NO_ACTIVOS.includes(e)).map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          <select value={filtroUrg} onChange={(e) => setFiltroUrg(e.target.value)} className={`${inputBase} w-40`}>
            <option value="">Urgencia</option>
            {["Riesgo inminente", "Normal"].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <button onClick={() => { setFiltroMun(""); setFiltroEstado(""); setFiltroUrg(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors px-2">Limpiar</button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <span>Caso</span>
          <span>Medidas y municipio</span>
          <span>Estado y agente</span>
        </div>

        {casosTerritoriales.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">No hay casos activos que requieran gestión territorial.</div>
        ) : (
          casosTerritoriales.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_1fr_1fr] gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors items-center">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900 text-sm truncate">{r.caso.nombre}</span>
                  <BadgeRiesgo nivel={r.caso.nivelRiesgo} />
                </div>
                <p className="text-xs text-gray-400 mb-1">{r.caso.docNumero}</p>
                <button onClick={() => navigate(`/casos/${r.caso.id}`)}
                  className="text-xs text-emerald-600 hover:text-emerald-800 font-medium transition-colors">Ver caso →</button>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {r.medidasSolicitadas.map((m) => (
                    <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">{m}</span>
                  ))}
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs text-gray-500">📍 {r.caso.municipio}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${urgenciaBadge[r.urgencia]}`}>{r.urgencia}</span>
                </div>
                <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                  className="text-xs text-emerald-600 hover:text-emerald-800 font-medium transition-colors">Ver detalle →</button>
              </div>
              <div>
                <span className={`inline-block text-xs px-2.5 py-1 rounded-full border font-medium mb-2 ${ESTADOS_MEDIDA[r.estado]}`}>{r.estado}</span>
                {r.agenteAsignado ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                      {r.agenteAsignado.nombre.charAt(0)}
                    </div>
                    <span className="text-xs text-gray-600 truncate">{r.agenteAsignado.nombre}</span>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400 italic">Sin agente</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">{casosTerritoriales.length} casos activos</p>
    </div>
  );
}
