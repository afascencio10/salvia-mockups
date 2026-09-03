import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import BadgeEstado from "./BadgeEstado";
import TabInfoGeneral from "./detalle/TabInfoGeneral";
import TabDerivaciones from "./detalle/TabDerivaciones";
import TabBarreras from "./detalle/TabBarreras";
import TabSeguimientos from "./detalle/TabSeguimientos";
import TabTimeline from "./detalle/TabTimeline";
import TabTareasCaso from "./detalle/TabTareasCaso";
import ModalNuevoSeguimiento from "./ModalNuevoSeguimiento";
import ModalReasignarSeguimiento from "./ModalReasignarSeguimiento";
import FormSeguimiento from "./FormSeguimiento";
import DetalleSeguimiento from "./DetalleSeguimiento";
import { detallesPorCaso, generarDetalleGenerico } from "../data/detalleCaso";

const TABS = [
  { id: "info",         label: "Info General",  icono: "👤" },
  { id: "derivaciones", label: "Derivaciones",   icono: "↗️" },
  { id: "barreras",     label: "Gestión institucional", icono: "🏛️" },
  { id: "seguimientos", label: "Seguimientos",   icono: "📞" },
  { id: "tareas",       label: "Tareas",         icono: "✅" },
  { id: "timeline",     label: "Timeline",       icono: "📋" },
];

export default function DetalleCaso({ caso, onVolver, onVerDetalleBarrera, onVerDetalleEntidad }) {
  const [tabActiva, setTabActiva] = useState(caso._initialTab ?? "info");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [seguimientoAReasignar, setSeguimientoAReasignar] = useState(null);
  const [seguimientoEnEjecucion, setSeguimientoEnEjecucion] = useState(null);
  const [seguimientoEnDetalle, setSeguimientoEnDetalle] = useState(null);

  const base = detallesPorCaso[caso.id] ?? generarDetalleGenerico(caso);
  const [seguimientos, setSeguimientos] = useState(base.seguimientos);
  const [timeline, setTimeline] = useState(base.timeline);
  const [comentariosEquipoTecnico, setComentariosEquipoTecnico] = useState(base.comentariosEquipoTecnico ?? []);
  const [remisionPsiDescartada, setRemisionPsiDescartada] = useState(false);

  const handleAgregarComentario = (texto) => {
    setComentariosEquipoTecnico((prev) => [
      { id: Date.now(), texto, fecha: new Date().toISOString().split("T")[0] },
      ...prev,
    ]);
  };

  const handleGuardarSeguimiento = (nuevo) => {
    setSeguimientos((prev) => [...prev, nuevo]);
    setTimeline((prev) => [...prev, {
      id: Date.now(),
      tipo: "Seguimiento ejecutado",
      fecha: nuevo.fecha,
      descripcion: nuevo.notas ? `Seguimiento programado. ${nuevo.notas}` : "Nuevo seguimiento programado.",
      agente: nuevo.agente,
    }]);
    setTabActiva("seguimientos");
  };

  const handleReasignarSeguimiento = ({ seguimientoId, agenteAnterior, agenteNuevo, motivo }) => {
    setSeguimientos((prev) =>
      prev.map((s) => s.id === seguimientoId ? { ...s, agente: agenteNuevo } : s)
    );
    setTimeline((prev) => [...prev, {
      id: Date.now(),
      tipo: "Reasignación de un seguimiento",
      fecha: new Date().toISOString().split("T")[0],
      descripcion: `Seguimiento #${seguimientoId} reasignado de ${agenteAnterior} a ${agenteNuevo}.${motivo ? ` Motivo: ${motivo}` : ""}`,
      agente: agenteNuevo,
    }]);
  };

  const handleGuardarForm = ({ seguimientoId, valores }) => {
    setSeguimientos((prev) =>
      prev.map((s) => s.id === seguimientoId ? { ...s, ejecutado: true, valores } : s)
    );
    setTimeline((prev) => [...prev, {
      id: Date.now(),
      tipo: "Seguimiento ejecutado",
      fecha: new Date().toISOString().split("T")[0],
      descripcion: `Seguimiento #${seguimientoId} ejecutado y registrado.`,
      agente: caso.responsable,
    }]);
    setSeguimientoEnEjecucion(null);
    setTabActiva("seguimientos");
  };

  const detalle = { ...base, seguimientos, timeline, comentariosEquipoTecnico };

  const hoy = new Date().toISOString().split("T")[0];
  const tieneSeguimientoHoy = seguimientos.some((s) => !s.ejecutado && s.fecha === hoy);
  const tieneBarrerasPendientes = base.derivaciones.barreras.some(
    (b) => b.estado !== "Resuelto" && b.tareas?.some((t) => t.estado !== "Completada")
  );

  const NOTIF_IDS = { seguimiento: "seguimiento-hoy", barrera: "barrera-pendiente" };
  const [notifsDismissed, setNotifsDismissed] = useState([]);
  const dismiss = (id) => setNotifsDismissed((prev) => [...prev, id]);

  // Vista: Formulario de seguimiento
  if (seguimientoEnEjecucion) {
    return (
      <FormSeguimiento
        caso={caso}
        seguimiento={seguimientoEnEjecucion}
        onVolver={() => setSeguimientoEnEjecucion(null)}
        onGuardar={handleGuardarForm}
      />
    );
  }

  // Vista: Detalle de seguimiento ejecutado
  if (seguimientoEnDetalle) {
    return (
      <DetalleSeguimiento
        caso={caso}
        seguimiento={seguimientoEnDetalle}
        onVolver={() => { setSeguimientoEnDetalle(null); setTabActiva("seguimientos"); }}
      />
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button onClick={onVolver} className="flex items-center gap-1 hover:text-violet-600 transition-colors">
          ← Casos reportados
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium">{caso.nombre}</span>
        <span className="font-mono text-xs text-gray-400 ml-1">({caso.id})</span>
      </div>

      {/* Header del caso */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg">
            {caso.nombre.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{caso.nombre}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {caso.edad} años &nbsp;·&nbsp; {caso.municipio}, {caso.departamento}
            </p>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <BadgeRiesgo nivel={caso.nivelRiesgo} />
            <BadgeEstado estado={caso.estadoCaso} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors">
            Reasignar
          </button>
          <button
            onClick={() => setModalAbierto(true)}
            className="text-sm bg-violet-600 text-white rounded-lg px-3 py-1.5 hover:bg-violet-700 transition-colors"
          >
            + Nuevo seguimiento
          </button>
        </div>
      </div>

      {/* Notificaciones */}
      {(tieneSeguimientoHoy || tieneBarrerasPendientes) && (
        <div className="space-y-2 mb-4">
          {tieneSeguimientoHoy && !notifsDismissed.includes(NOTIF_IDS.seguimiento) && (
            <div className="flex items-center justify-between gap-3 bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="text-violet-500 text-base">📞</span>
                <p className="text-sm text-violet-800 font-medium">Tienes un seguimiento de este caso asignado hoy</p>
              </div>
              <button
                onClick={() => dismiss(NOTIF_IDS.seguimiento)}
                className="text-violet-400 hover:text-violet-700 transition-colors text-lg leading-none flex-shrink-0"
              >
                ✕
              </button>
            </div>
          )}
          {tieneBarrerasPendientes && !notifsDismissed.includes(NOTIF_IDS.barrera) && (
            <div className="flex items-center justify-between gap-3 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="text-orange-500 text-base">⚠️</span>
                <p className="text-sm text-orange-800 font-medium">Debes gestionar una barrera de este caso (Llamada / Oficio)</p>
              </div>
              <button
                onClick={() => dismiss(NOTIF_IDS.barrera)}
                className="text-orange-400 hover:text-orange-700 transition-colors text-lg leading-none flex-shrink-0"
              >
                ✕
              </button>
            </div>
          )}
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
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tabActiva === "info" && <TabInfoGeneral caso={caso} remisionPsiDescartada={remisionPsiDescartada} />}
          {tabActiva === "derivaciones" && (
            <TabDerivaciones
              derivaciones={detalle.derivaciones}
              comentariosEquipoTecnico={detalle.comentariosEquipoTecnico}
              onAgregarComentario={handleAgregarComentario}
            />
          )}
          {tabActiva === "barreras" && (
            <TabBarreras
              barreras={detalle.derivaciones.barreras}
              onVerDetalle={(barrera) => onVerDetalleBarrera?.(barrera)}
              onVerDetalleEntidad={(entidad) => onVerDetalleEntidad?.(entidad)}
              casoId={caso.id}
            />
          )}
          {tabActiva === "seguimientos" && (
            <TabSeguimientos
              seguimientos={detalle.seguimientos}
              onReasignar={setSeguimientoAReasignar}
              onIniciar={setSeguimientoEnEjecucion}
              onVerDetalle={setSeguimientoEnDetalle}
            />
          )}
          {tabActiva === "tareas"   && <TabTareasCaso casoId={caso.id} onDescartar={() => setRemisionPsiDescartada(true)} />}
          {tabActiva === "timeline" && <TabTimeline timeline={detalle.timeline} />}
        </div>
      </div>

      {modalAbierto && (
        <ModalNuevoSeguimiento
          caso={caso}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={handleGuardarSeguimiento}
        />
      )}

      {seguimientoAReasignar && (
        <ModalReasignarSeguimiento
          seguimiento={seguimientoAReasignar}
          casoResponsable={caso.responsable}
          onCerrar={() => setSeguimientoAReasignar(null)}
          onGuardar={handleReasignarSeguimiento}
        />
      )}
    </div>
  );
}
