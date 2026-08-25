import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import TabInfoEntidad from "./entidad/TabInfoEntidad";
import TabBarrerasEntidad from "./entidad/TabBarrerasEntidad";
import TabTareasEntidad from "./entidad/TabTareasEntidad";
import TabOficiosEntidad from "./entidad/TabOficiosEntidad";
import TabTimelineEntidad from "./entidad/TabTimelineEntidad";
import { timelinePorEntidad, generarTimelineEntidadGenerico } from "../data/detalleEntidadData";

const TABS = [
  { id: "info",     label: "Info General", icono: "🏛️" },
  { id: "barreras", label: "Barreras",     icono: "⚠️" },
  { id: "tareas",   label: "Acciones institucionales", icono: "✅" },
  { id: "oficios",  label: "Notificaciones", icono: "📄" },
  { id: "timeline", label: "Time Line",    icono: "📋" },
];

const ROLES = ["Agente de Seguimiento", "Supervisor", "Enlace Territorial", "Entidad"];

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

export default function DetalleEntidad({ entidad, caso, barreras, onVolver, onVerDetalleBarrera }) {
  const [tabActiva, setTabActiva] = useState("info");
  const [rol, setRol] = useState("Agente de Seguimiento");

  const claveDetalle = `${caso.id}-${entidad.id}`;
  const [timeline, setTimeline] = useState(timelinePorEntidad[claveDetalle] ?? generarTimelineEntidadGenerico());

  const handleNuevoEvento = (evento) => {
    setTimeline((prev) => [...prev, { id: Date.now(), fecha: new Date().toISOString().split("T")[0], ...evento }]);
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500 flex-wrap">
        <button onClick={onVolver} className="flex items-center gap-1 hover:text-violet-600 transition-colors">
          ←
        </button>
        <span className="hover:text-violet-600 cursor-pointer" onClick={onVolver}>{caso.nombre}</span>
        <span>/</span>
        <span className="text-gray-800 font-medium">{entidad.entidad}</span>
      </div>

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg flex-shrink-0">
              🏛️
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-gray-900">{entidad.entidad}</h2>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[entidad.sector] ?? "bg-gray-100 text-gray-600"}`}>
                  {entidad.sector}
                </span>
                <BadgeRiesgo nivel={caso.nivelRiesgo} />
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {caso.nombre} &nbsp;·&nbsp; {entidad.departamento}, {entidad.ciudad}
              </p>
            </div>
          </div>

          {/* Selector de rol (prototipo) */}
          <div className="flex items-center gap-2 border-l border-gray-100 pl-4">
            <span className="text-xs text-gray-400">Rol (prototipo):</span>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                tabActiva === tab.id
                  ? "border-violet-600 text-violet-700 bg-violet-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span>{tab.icono}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tabActiva === "info"     && <TabInfoEntidad entidad={entidad} caso={caso} />}
          {tabActiva === "barreras" && (
            <TabBarrerasEntidad entidad={entidad} barreras={barreras} onVerDetalleBarrera={onVerDetalleBarrera} />
          )}
          {tabActiva === "tareas"   && (
            <TabTareasEntidad entidad={entidad} casoId={caso.id} rol={rol} onNuevoEvento={handleNuevoEvento} />
          )}
          {tabActiva === "oficios"  && (
            <TabOficiosEntidad
              casoId={caso.id}
              entidadNombre={entidad.entidad}
              barreras={barreras}
              onVerDetalleBarrera={onVerDetalleBarrera}
            />
          )}
          {tabActiva === "timeline" && <TabTimelineEntidad timeline={timeline} />}
        </div>
      </div>
    </div>
  );
}
