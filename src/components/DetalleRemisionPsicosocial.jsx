import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import TabInfoRemision from "./psicosocial/TabInfoRemision";
import TabSesiones from "./psicosocial/TabSesiones";
import TabTareas from "./psicosocial/TabTareas";
import TabTimelineRemision from "./psicosocial/TabTimelineRemision";
import FormSesionPsicosocial from "./psicosocial/FormSesionPsicosocial";
import { detallesPorRemision, generarDetalleGenerico } from "../data/detalleRemisionData";
import { PSICOLOGAS } from "../data/remisionesPsicosocialData";

const TABS = [
  { id: "info",     label: "Info Remisión", icono: "📋" },
  { id: "sesiones", label: "Contactos",      icono: "🗓" },
  { id: "tareas",   label: "Tareas",        icono: "✅" },
  { id: "timeline", label: "Timeline",      icono: "📊" },
];

const ESTADOS_REMISION = {
  "Pendiente asignación":           "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Abierto":                        "bg-blue-100 text-blue-700 border-blue-200",
  "En gestión":                     "bg-indigo-100 text-indigo-700 border-indigo-200",
  "En devolución":                  "bg-orange-100 text-orange-700 border-orange-200",
  "Conclusión del ciclo":           "bg-green-100 text-green-700 border-green-200",
  "Conclusión sin contacto (3×3)":  "bg-gray-100 text-gray-600 border-gray-200",
  "Descartada":                     "bg-red-100 text-red-700 border-red-200",
};

const ROLES = ["Psicóloga", "Supervisor", "Otro equipo"];

export default function DetalleRemisionPsicosocial({ remision: remisionInicial, onVolver }) {
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState("info");
  const [rol, setRol] = useState("Psicóloga");
  const [remision, setRemision] = useState(remisionInicial);

  const detalle = detallesPorRemision[remision.id] ?? generarDetalleGenerico(remision.id);

  const esPsicologo  = rol === "Psicóloga";
  const esSupervisor = rol === "Supervisor";
  const [sesionEnForm,  setSesionEnForm]  = useState(null);
  const [contactos,     setContactos]     = useState(detalle.contactos ?? []);
  const [sesionesData,  setSesionesData]  = useState({});

  const handleGuardarSesion = ({ sesionId, valores }) => {
    setSesionesData((prev) => ({ ...prev, [sesionId]: valores }));
    setContactos((prev) =>
      prev.map((c) => c.id === sesionId ? { ...c, resultado: "sesion_realizada" } : c)
    );
    setSesionEnForm(null);
  };

  if (sesionEnForm !== null) {
    return (
      <FormSesionPsicosocial
        remision={remision}
        sesion={sesionEnForm}
        soloLectura={sesionEnForm.soloLectura ?? false}
        valoresIniciales={sesionEnForm.valoresIniciales ?? null}
        onVolver={() => setSesionEnForm(null)}
        onGuardar={handleGuardarSesion}
      />
    );
  }

  const handleReasignar = (psicologaId) => {
    const psi = PSICOLOGAS.find((p) => p.id === psicologaId);
    setRemision((prev) => ({ ...prev, psicologaAsignada: psi }));
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500 flex-wrap">
        <button onClick={onVolver ?? (() => navigate(-1))} className="flex items-center gap-1 hover:text-violet-600 transition-colors">
          ← Remisiones
        </button>
        <span>/</span>
        <span
          className="hover:text-violet-600 cursor-pointer transition-colors"
          onClick={() => navigate(`/casos/${remision.caso.id}`)}
        >
          {remision.caso.nombre}
        </span>
        <span>/</span>
        <span className="text-gray-800 font-medium">{remision.id}</span>
      </div>

      {/* Card del caso */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg flex-shrink-0">
              {remision.caso.nombre.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-gray-900">{remision.caso.nombre}</h2>
                <BadgeRiesgo nivel={remision.caso.nivelRiesgo} />
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${ESTADOS_REMISION[remision.estado]}`}>
                  {remision.estado}
                </span>
                {remision.requiereInterprete && (
                  <span className="text-xs px-2 py-0.5 rounded-full border bg-cyan-50 text-cyan-700 border-cyan-200 font-medium">
                    Intérprete
                  </span>
                )}
                <button
                  onClick={() => navigate(`/casos/${remision.caso.id}`)}
                  className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                >
                  Ver expediente completo →
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {remision.caso.docNumero} &nbsp;·&nbsp; {remision.caso.telefono} &nbsp;·&nbsp; {remision.caso.municipio}
              </p>
            </div>
          </div>

          {/* Psicóloga + selector rol */}
          <div className="flex items-center gap-4">
            {remision.psicologaAsignada && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold">
                  {remision.psicologaAsignada.nombre.charAt(0)}
                </div>
                <div>
                  <p className="text-xs text-gray-400">Psicóloga</p>
                  <p className="text-sm font-medium text-gray-800">{remision.psicologaAsignada.nombre}</p>
                </div>
              </div>
            )}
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

        {/* Puntos de sesiones en el card */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
          <p className="text-xs text-gray-400 font-medium">Sesiones <span className="text-gray-300">(4–6)</span></p>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`w-2.5 h-2.5 rounded-full ${i < remision.sesionesCompletadas ? "bg-violet-500" : "bg-gray-200"}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">{remision.sesionesCompletadas} realizada{remision.sesionesCompletadas !== 1 ? "s" : ""}</span>
        </div>
      </div>

      {/* Banner descarte */}
      {remision.estado === "Descartada" && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6">
          <span className="text-base">🚫</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">Remisión descartada definitivamente</p>
            {remision.motivoDescarte && (
              <p className="text-xs text-red-600 mt-0.5">{remision.motivoDescarte}</p>
            )}
          </div>
        </div>
      )}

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
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {tabActiva === "info"     && (
            <TabInfoRemision
              remision={remision}
              detalle={detalle}
              rol={rol}
              onReasignar={handleReasignar}
            />
          )}
          {tabActiva === "sesiones" && (
            <TabSesiones
              detalle={detalle}
              contactos={contactos}
              sesionesData={sesionesData}
              esPsicologo={esPsicologo}
              onNuevoContacto={(c) => setContactos((prev) => [...prev, c])}
              onUpdateContacto={(id, updates) =>
                setContactos((prev) => prev.map((c) => c.id === id ? { ...c, ...updates } : c))
              }
              onRegistrarSesion={(sesion) => setSesionEnForm(sesion)}
              onVerSesion={(sesion) =>
                setSesionEnForm({
                  ...sesion,
                  soloLectura: true,
                  valoresIniciales: sesionesData[sesion.id] ?? null,
                })
              }
              onCerrarRemision={() => setRemision((r) => ({ ...r, estado: "Conclusión sin contacto (3×3)" }))}
              onCambiarEstado={(nuevoEstado) => setRemision((r) => ({ ...r, estado: nuevoEstado }))}
            />
          )}
          {tabActiva === "tareas"   && <TabTareas tareas={detalle.tareas} esPsicologo={esPsicologo} esSupervisor={esSupervisor} criterios={remision.criterios} />}
          {tabActiva === "timeline" && <TabTimelineRemision timeline={detalle.timeline} />}
        </div>
      </div>
    </div>
  );
}
