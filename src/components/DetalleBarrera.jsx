import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import TabInfoBarrera from "./barrera/TabInfoBarrera";
import TabTimelineBarrera from "./barrera/TabTimelineBarrera";
import { detallesPorBarrera } from "../data/detalleBarreraData";

const TABS = [
  { id: "info",     label: "Información General", icono: "⚠️" },
  { id: "timeline", label: "Timeline",             icono: "📋" },
];

export default function DetalleBarrera({ barrera, caso, onVolver }) {
  const [tabActiva, setTabActiva] = useState("info");

  const claveDetalle = `${caso.id}-${barrera.id}`;
  const detalle = detallesPorBarrera[claveDetalle] ?? {
    tareasCompletadas: [],
    tareasPendientes: barrera.tareas?.filter((t) => t.estado !== "Completada") ?? [],
    timeline: [],
  };

  // Complementar con tareas del propio objeto barrera si existen
  const detalleConTareas = {
    ...detalle,
    tareasPendientes: detalle.tareasPendientes.length > 0
      ? detalle.tareasPendientes
      : (barrera.tareas?.filter((t) => t.estado !== "Completada") ?? []),
    tareasCompletadas: detalle.tareasCompletadas.length > 0
      ? detalle.tareasCompletadas
      : (barrera.tareas?.filter((t) => t.estado === "Completada") ?? []),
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
        <span className="text-gray-800 font-medium truncate max-w-xs">{barrera.descripcion}</span>
      </div>

      {/* Card del caso */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg flex-shrink-0">
            {caso.nombre.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">{caso.nombre}</h2>
              <BadgeRiesgo nivel={caso.nivelRiesgo} />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {caso.edad} años &nbsp;·&nbsp; {caso.municipio}, {caso.departamento}
            </p>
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
          {tabActiva === "info" && (
            <TabInfoBarrera barrera={barrera} detalle={detalleConTareas} />
          )}
          {tabActiva === "timeline" && (
            <TabTimelineBarrera timeline={detalle.timeline} />
          )}
        </div>
      </div>
    </div>
  );
}
