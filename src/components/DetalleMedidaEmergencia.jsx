import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import TabInfoMedida from "./medidas/TabInfoMedida";
import TabTareasMedida from "./medidas/TabTareasMedida";
import TabTimelineMedida from "./medidas/TabTimelineMedida";
import { detallePorRemision, generarDetalleGenerico } from "../data/detalleMedidaData";
import { AGENTES_MEDIDAS, ESTADOS_MEDIDA } from "../data/remisionesMedidasData";

const TABS = [
  { id: "info",     label: "Info Medida", icono: "📋" },
  { id: "tareas",   label: "Tareas",      icono: "✅" },
  { id: "timeline", label: "Timeline",    icono: "📊" },
];

const ROLES = ["Agente Medidas", "Enlace Territorial", "Supervisor Medidas", "Supervisión del Convenio", "Cruz Roja", "Agente Seguimiento"];

const urgenciaBadge = {
  "Riesgo inminente": "bg-red-100 text-red-700 border-red-200",
  "Normal":           "bg-yellow-100 text-yellow-700 border-yellow-200",
};

export default function DetalleMedidaEmergencia({ remision: remisionInicial, onVolver }) {
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState("info");
  const [rol, setRol] = useState("Agente Medidas");
  const [remision, setRemision] = useState(remisionInicial);

  const detalle = detallePorRemision[remision.id] ?? generarDetalleGenerico();
  const esSupervisor = rol === "Supervisor Medidas";

  const handleReasignar = (agenteId) => {
    const agente = AGENTES_MEDIDAS.find((a) => a.id === agenteId);
    setRemision((prev) => ({ ...prev, agenteAsignado: agente }));
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500 flex-wrap">
        <button
          onClick={onVolver ?? (() => navigate(-1))}
          className="flex items-center gap-1 hover:text-emerald-600 transition-colors"
        >
          ← Medidas
        </button>
        <span>/</span>
        <span
          className="hover:text-emerald-600 cursor-pointer transition-colors"
          onClick={() => navigate(`/casos/${remision.caso.id}`)}
        >
          {remision.caso.nombre}
        </span>
        <span>/</span>
        <span className="text-gray-800 font-medium">{remision.id}</span>
      </div>

      {/* Header card */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg flex-shrink-0">
              {remision.caso.nombre.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-gray-900">{remision.caso.nombre}</h2>
                <BadgeRiesgo nivel={remision.caso.nivelRiesgo} />
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${ESTADOS_MEDIDA[remision.estado]}`}>
                  {remision.estado}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${urgenciaBadge[remision.urgencia]}`}>
                  Urgencia {remision.urgencia}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {remision.caso.docNumero} &nbsp;·&nbsp; {remision.caso.municipio}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {remision.agenteAsignado && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold">
                  {remision.agenteAsignado.nombre.charAt(0)}
                </div>
                <div>
                  <p className="text-xs text-gray-400">Agente</p>
                  <p className="text-sm font-medium text-gray-800">{remision.agenteAsignado.nombre}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 border-l border-gray-100 pl-4">
              <span className="text-xs text-gray-400">Rol (prototipo):</span>
              <select
                value={rol}
                onChange={(e) => setRol(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Medidas chips */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3 flex-wrap">
          <p className="text-xs text-gray-400 font-medium">Medidas solicitadas</p>
          {remision.medidasSolicitadas.map((m) => (
            <span key={m} className="text-xs px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
              {m}
            </span>
          ))}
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
                  ? "border-emerald-600 text-emerald-700 bg-emerald-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span>{tab.icono}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {tabActiva === "info" && (
            <TabInfoMedida
              remision={remision}
              detalle={detalle}
              esSupervisor={esSupervisor}
              onReasignar={handleReasignar}
            />
          )}
          {tabActiva === "tareas"   && <TabTareasMedida remision={remision} rol={rol} />}
          {tabActiva === "timeline" && <TabTimelineMedida timeline={detalle.timeline} />}
        </div>
      </div>
    </div>
  );
}
