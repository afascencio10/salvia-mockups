import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisiones as todasLasRemisiones, ESTADOS_REMISION, PSICOLOGAS } from "../data/remisionesPsicosocialData";

const MAX_SESIONES = 6;
const MAX_SESIONES_DIA = 3;

const subtipoBadge = {
  Ideación: "bg-orange-100 text-orange-700 border-orange-200",
  Amenaza:  "bg-red-100 text-red-700 border-red-200",
  Intento:  "bg-red-200 text-red-800 border-red-300",
};

const accionPorEstado = {
  "Pendiente asignación": { label: "Primer contacto",   color: "bg-violet-600 hover:bg-violet-700 text-white" },
  "En proceso":           { label: "Registrar sesión",  color: "bg-violet-600 hover:bg-violet-700 text-white" },
  "Cerrada":              { label: "Ver resumen",        color: "bg-gray-100 hover:bg-gray-200 text-gray-700" },
  "Cerrada sin contacto": { label: "Ver resumen",        color: "bg-gray-100 hover:bg-gray-200 text-gray-700" },
};

function PuntosSesiones({ completadas }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: MAX_SESIONES }).map((_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full transition-colors ${i < completadas ? "bg-violet-500" : "bg-gray-200"}`}
        />
      ))}
      <span className="text-xs text-gray-500 ml-1">
        {completadas} realizada{completadas !== 1 ? "s" : ""}
      </span>
    </div>
  );
}

function IndicadorCargaDia({ sesionesHoy }) {
  const disponibles = MAX_SESIONES_DIA - sesionesHoy;
  const pct = Math.min((sesionesHoy / MAX_SESIONES_DIA) * 100, 100);
  const colorBarra = sesionesHoy >= MAX_SESIONES_DIA ? "bg-red-400" : sesionesHoy === 2 ? "bg-orange-400" : "bg-green-400";
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-5 py-3 flex items-center gap-4">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-medium text-gray-600">Carga del día</p>
          <p className="text-xs text-gray-400">máx. {MAX_SESIONES_DIA} sesiones</p>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all ${colorBarra}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-lg font-bold text-gray-900">{sesionesHoy}<span className="text-gray-400 font-normal text-sm">/{MAX_SESIONES_DIA}</span></p>
        <p className={`text-xs font-medium ${disponibles > 0 ? "text-green-600" : "text-red-500"}`}>
          {disponibles > 0 ? `${disponibles} disponible${disponibles !== 1 ? "s" : ""}` : "Sin cupo hoy"}
        </p>
      </div>
    </div>
  );
}

export default function MisRemisionesPsicosocial() {
  const navigate = useNavigate();

  // Simular psicóloga activa (en producción vendría del auth)
  const [psicologaActiva, setPsicologaActiva] = useState("psi-1");

  const miRemisiones = useMemo(
    () => todasLasRemisiones.filter((r) => r.psicologaAsignada?.id === psicologaActiva),
    [psicologaActiva]
  );

  // Filtros
  const [filtroDoc,    setFiltroDoc]    = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const remisionesFiltradas = useMemo(() => {
    return miRemisiones.filter((r) => {
      if (filtroDoc    && !r.caso.docNumero.includes(filtroDoc) && !r.caso.nombre.toLowerCase().includes(filtroDoc.toLowerCase())) return false;
      if (filtroEstado && r.estado !== filtroEstado) return false;
      return true;
    });
  }, [miRemisiones, filtroDoc, filtroEstado]);

  // Stats
  const stats = useMemo(() => ({
    total:      miRemisiones.length,
    activas:    miRemisiones.filter((r) => r.estado === "En proceso").length,
    pendientes: miRemisiones.filter((r) => r.estado === "Pendiente asignación").length,
    cerradas:   miRemisiones.filter((r) => r.estado === "Cerrada" || r.estado === "Cerrada sin contacto").length,
  }), [miRemisiones]);

  // Simulamos 1 sesión ya agendada hoy
  const sesionesHoy = 1;

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  const STATS_DEF = [
    { label: "Mis remisiones", key: "total",      color: "text-gray-800",   bg: "bg-white" },
    { label: "En proceso",     key: "activas",    color: "text-blue-700",   bg: "bg-blue-50" },
    { label: "Sin contacto",   key: "pendientes", color: "text-yellow-700", bg: "bg-yellow-50" },
    { label: "Cerradas",       key: "cerradas",   color: "text-green-700",  bg: "bg-green-50" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Remisiones Psicosocial</h1>
          <p className="text-sm text-gray-500 mt-0.5">Remisiones asignadas a tu perfil</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">Psicóloga (prototipo):</span>
          <select
            value={psicologaActiva}
            onChange={(e) => setPsicologaActiva(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {PSICOLOGAS.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="flex gap-3">
          <input
            placeholder="Nombre o número de identidad"
            value={filtroDoc}
            onChange={(e) => setFiltroDoc(e.target.value)}
            className={`${inputBase} flex-1`}
          />
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={`${inputBase} w-56`}
          >
            <option value="">Estado remisión</option>
            {Object.keys(ESTADOS_REMISION).map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          <button
            onClick={() => { setFiltroDoc(""); setFiltroEstado(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors px-2"
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_1.2fr] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <span>Caso</span>
          <span>Remisión</span>
          <span>Sesiones</span>
        </div>

        {remisionesFiltradas.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            {miRemisiones.length === 0
              ? "No tienes remisiones asignadas."
              : "No hay remisiones que coincidan con los filtros."}
          </div>
        ) : (
          remisionesFiltradas.map((r) => {
            const accion = accionPorEstado[r.estado];
            const esCerrada = r.estado === "Cerrada" || r.estado === "Cerrada sin contacto";
            return (
              <div
                key={r.id}
                className="grid grid-cols-[1fr_1fr_1.2fr] gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors items-center"
              >
                {/* Caso */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
                      {r.caso.nombre.charAt(0)}
                    </div>
                    <span className="font-semibold text-gray-900 text-sm truncate">{r.caso.nombre}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-0.5 pl-9">{r.caso.docNumero} · {r.caso.telefono}</p>
                  <div className="flex items-center gap-2 pl-9">
                    <BadgeRiesgo nivel={r.caso.nivelRiesgo} />
                    <span className="text-xs text-gray-400">{r.caso.municipio}</span>
                  </div>
                  <button
                    onClick={() => navigate(`/casos/${r.caso.id}`)}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium mt-1 pl-9 block transition-colors"
                  >
                    Ver caso →
                  </button>
                </div>

                {/* Remisión */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${subtipoBadge[r.subtipo]}`}>
                      {r.subtipo}
                    </span>
                    {r.requiereInterprete && (
                      <span className="text-xs px-2 py-0.5 rounded-full border bg-cyan-50 text-cyan-700 border-cyan-200 font-medium">
                        Intérprete
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-0.5">
                    <span className="font-medium text-gray-700">Remitido:</span> {r.remitidoPor.equipo}
                  </p>
                  <p className="text-xs text-gray-400 mb-2">desde {r.fechaRemision}</p>
                  <div className="mb-2">
                    <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full border font-medium ${ESTADOS_REMISION[r.estado]}`}>
                      {r.estado}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate(`/remisiones-psicosocial/${r.id}`)}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    Ver remisión →
                  </button>
                </div>

                {/* Sesiones */}
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    Sesiones <span className="text-gray-400 font-normal">(4–6)</span>
                  </p>
                  <PuntosSesiones completadas={r.sesionesCompletadas} />
                  {!esCerrada && r.sesionesCompletadas >= 4 && (
                    <p className="text-xs text-violet-600 font-medium mt-1.5">
                      ¿Cerrar remisión?
                    </p>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">
        {remisionesFiltradas.length} de {miRemisiones.length} remisiones
      </p>
    </div>
  );
}
