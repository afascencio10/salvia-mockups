import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import TabResumenSeguimiento from "./seguimiento/TabResumenSeguimiento";
import TabFormularioSeguimiento from "./seguimiento/TabFormularioSeguimiento";

const TABS = [
  { id: "resumen",    label: "Resumen",    icono: "📊" },
  { id: "formulario", label: "Formulario", icono: "📋" },
];

export default function DetalleSeguimiento({ caso, seguimiento, onVolver }) {
  const [tabActiva, setTabActiva] = useState("resumen");

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button onClick={onVolver} className="hover:text-violet-600 transition-colors">
          ← {caso.nombre}
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium">Seguimiento #{seguimiento.id}</span>
      </div>

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 flex items-center gap-5 shadow-sm">
        <div className="w-11 h-11 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-lg flex-shrink-0">
          ✓
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-lg font-bold text-gray-900">Seguimiento #{seguimiento.id}</h2>
            <span className="text-xs bg-green-100 text-green-700 font-semibold px-2.5 py-0.5 rounded-full">Ejecutado</span>
          </div>
          <p className="text-sm text-gray-500">
            📅 {seguimiento.fecha} &nbsp;·&nbsp; 🕐 {seguimiento.hora} &nbsp;·&nbsp; 👤 {seguimiento.agente}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right">
            <p className="text-xs text-gray-400 mb-1">Caso</p>
            <p className="text-sm font-semibold text-gray-800">{caso.nombre}</p>
          </div>
          <BadgeRiesgo nivel={caso.nivelRiesgo} />
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`flex items-center gap-1.5 px-6 py-3.5 text-sm font-medium transition-colors border-b-2 ${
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
          {tabActiva === "resumen" && (
            <TabResumenSeguimiento
              seguimiento={seguimiento}
              nivelRiesgoOriginal={caso.nivelRiesgo}
            />
          )}
          {tabActiva === "formulario" && (
            <TabFormularioSeguimiento valores={seguimiento.valores} />
          )}
        </div>
      </div>
    </div>
  );
}
