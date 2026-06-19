import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisionesMedidas as todasLasRemisiones, ESTADOS_MEDIDA, AGENTES_MEDIDAS } from "../data/remisionesMedidasData";

const urgenciaBadge = {
  Alta:  "bg-red-100 text-red-700 border-red-200",
  Media: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

export default function MisRemisionesMedidas() {
  const navigate = useNavigate();
  const [agenteActivo, setAgenteActivo] = useState("am-1");

  const misRemisiones = useMemo(
    () => todasLasRemisiones.filter((r) => r.agenteAsignado?.id === agenteActivo),
    [agenteActivo]
  );

  const [filtroDoc,    setFiltroDoc]    = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const remisionesFiltradas = useMemo(() => {
    return misRemisiones.filter((r) => {
      if (filtroDoc    && !r.caso.docNumero.includes(filtroDoc) && !r.caso.nombre.toLowerCase().includes(filtroDoc.toLowerCase())) return false;
      if (filtroEstado && r.estado !== filtroEstado) return false;
      return true;
    });
  }, [misRemisiones, filtroDoc, filtroEstado]);

  const stats = useMemo(() => ({
    total:      misRemisiones.length,
    activas:    misRemisiones.filter((r) => r.estado === "Asignada" || r.estado === "Por Aprobar").length,
    aprobadas:  misRemisiones.filter((r) => r.estado === "Aprobada" || r.estado === "Otorgada").length,
    rechazadas: misRemisiones.filter((r) => r.estado === "Rechazada").length,
  }), [misRemisiones]);

  const STATS_DEF = [
    { label: "Mis remisiones", key: "total",      color: "text-gray-800",  bg: "bg-white"    },
    { label: "En gestión",     key: "activas",    color: "text-blue-700",  bg: "bg-blue-50"  },
    { label: "Aprobadas",      key: "aprobadas",  color: "text-green-700", bg: "bg-green-50" },
    { label: "Rechazadas",     key: "rechazadas", color: "text-red-700",   bg: "bg-red-50"   },
  ];

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white";

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Remisiones — Medidas de Emergencia</h1>
          <p className="text-sm text-gray-500 mt-0.5">Remisiones asignadas a tu perfil</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">Agente (prototipo):</span>
          <select value={agenteActivo} onChange={(e) => setAgenteActivo(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
            {AGENTES_MEDIDAS.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {STATS_DEF.map((s) => (
          <div key={s.key} className={`${s.bg} border border-gray-200 rounded-xl px-4 py-2 flex items-center justify-between`}>
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{stats[s.key]}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="flex gap-3">
          <input placeholder="Nombre o número de identidad" value={filtroDoc} onChange={(e) => setFiltroDoc(e.target.value)} className={`${inputBase} flex-1`} />
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={`${inputBase} w-56`}>
            <option value="">Estado remisión</option>
            {Object.keys(ESTADOS_MEDIDA).map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          <button onClick={() => { setFiltroDoc(""); setFiltroEstado(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors px-2">Limpiar</button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <span>Caso</span>
          <span>Medidas</span>
          <span>Estado</span>
        </div>

        {remisionesFiltradas.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            {misRemisiones.length === 0 ? "No tienes remisiones asignadas." : "No hay remisiones que coincidan con los filtros."}
          </div>
        ) : (
          remisionesFiltradas.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_1fr_1fr] gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors items-center">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold flex-shrink-0">
                    {r.caso.nombre.charAt(0)}
                  </div>
                  <span className="font-semibold text-gray-900 text-sm truncate">{r.caso.nombre}</span>
                </div>
                <p className="text-xs text-gray-400 mb-0.5 pl-9">{r.caso.docNumero}</p>
                <div className="flex items-center gap-2 pl-9">
                  <BadgeRiesgo nivel={r.caso.nivelRiesgo} />
                  <span className="text-xs text-gray-400">{r.caso.municipio}</span>
                </div>
                <button onClick={() => navigate(`/casos/${r.caso.id}`)}
                  className="text-xs text-emerald-600 hover:text-emerald-800 font-medium mt-1 pl-9 block transition-colors">Ver caso →</button>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {r.medidasSolicitadas.map((m) => (
                    <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">{m}</span>
                  ))}
                </div>
                <span className={`inline-block text-xs px-2 py-0.5 rounded-full border font-medium mb-1 ${urgenciaBadge[r.urgencia]}`}>{r.urgencia}</span>
                <p className="text-xs text-gray-400 mb-1">desde {r.fechaRemision}</p>
                <button onClick={() => navigate(`/medidas-emergencia/${r.id}`)}
                  className="text-xs text-emerald-600 hover:text-emerald-800 font-medium transition-colors">Ver detalle →</button>
              </div>
              <div>
                <span className={`inline-block text-xs px-2.5 py-1 rounded-full border font-medium ${ESTADOS_MEDIDA[r.estado]}`}>{r.estado}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">
        {remisionesFiltradas.length} de {misRemisiones.length} remisiones
      </p>
    </div>
  );
}
