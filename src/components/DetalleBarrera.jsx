import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import TabInfoBarrera from "./barrera/TabInfoBarrera";
import TabTimelineBarrera from "./barrera/TabTimelineBarrera";
import { detallesPorBarrera } from "../data/detalleBarreraData";

const TABS = [
  { id: "info",     label: "Información General", icono: "⚠️" },
  { id: "timeline", label: "Timeline",             icono: "📋" },
];

const ROLES = ["Enlace Territorial", "Agente de Seguimiento", "Supervisor"];

export default function DetalleBarrera({ barrera, caso, onVolver }) {
  const [tabActiva, setTabActiva] = useState("info");
  const [rol, setRol] = useState("Enlace Territorial");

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

  const [tareasCompletadas, setTareasCompletadas] = useState(detalleConTareas.tareasCompletadas);
  const [timeline, setTimeline] = useState(detalle.timeline);

  const handleRegistrarGestion = (gestion) => {
    setTareasCompletadas((prev) => [...prev, {
      id: Date.now(),
      tipo: gestion.tipo,
      estado: "Completada",
      asignadoA: "Enlace Territorial",
      descripcion: gestion.descripcion,
      iniciativaPropia: true,
    }]);
    setTimeline((prev) => [...prev, {
      id: Date.now() + 1,
      tipo: "Gestión propia registrada",
      fecha: new Date().toISOString().split("T")[0],
      descripcion: `Enlace territorial registró una gestión por iniciativa propia (${gestion.tipo}): ${gestion.descripcion}`,
      agente: "Enlace Territorial",
    }]);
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
        <div className="flex items-center justify-between gap-4 flex-wrap">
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
          {tabActiva === "info" && (
            <TabInfoBarrera
              barrera={barrera}
              detalle={{ ...detalleConTareas, tareasCompletadas }}
              rol={rol}
              onRegistrarGestion={handleRegistrarGestion}
            />
          )}
          {tabActiva === "timeline" && (
            <TabTimelineBarrera timeline={timeline} />
          )}
        </div>
      </div>
    </div>
  );
}
