import { useState } from "react";
import { misSeguimientosHoy, seguimientosRealizadosHoy } from "../data/misSeguimientosData";
import BadgeRiesgo from "./BadgeRiesgo";
import FormSeguimiento from "./FormSeguimiento";
import DetalleSeguimiento from "./DetalleSeguimiento";
import { casos } from "../data/casos";

const INTENTOS_MAX = 3;

// ── Modal ¿Contestó? ──────────────────────────────────────────────────────────
function ModalContesto({ seguimiento, onContesto, onNoContesto, onCerrar }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">Iniciar seguimiento</h2>
            <p className="text-xs text-gray-400 mt-0.5">{seguimiento.casoNombre} · {seguimiento.casoId}</p>
          </div>

          <div className="px-6 py-6 text-center space-y-3">
            <div className="w-14 h-14 bg-violet-100 rounded-full flex items-center justify-center text-2xl mx-auto">📞</div>
            <p className="text-sm font-semibold text-gray-800">¿La víctima contestó el teléfono?</p>
            {seguimiento.intentos > 0 && (
              <p className="text-xs text-orange-500 font-medium">
                {seguimiento.intentos} intento{seguimiento.intentos > 1 ? "s" : ""} previo{seguimiento.intentos > 1 ? "s" : ""} sin respuesta
              </p>
            )}
          </div>

          <div className="px-6 pb-6 grid grid-cols-2 gap-3">
            <button
              onClick={onNoContesto}
              className="py-3 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              No contestó
            </button>
            <button
              onClick={onContesto}
              className="py-3 rounded-xl border-2 border-violet-600 bg-violet-600 text-sm font-medium text-white hover:bg-violet-700 transition-colors"
            >
              Sí contestó ✓
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Modal alerta 3 intentos ───────────────────────────────────────────────────
function ModalTresIntentos({ seguimiento, onReagendar, onSugerirCierre, onCerrar }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-5 border-b border-orange-100 bg-orange-50 rounded-t-2xl">
            <h2 className="text-base font-bold text-orange-800">3 intentos sin respuesta</h2>
            <p className="text-xs text-orange-500 mt-0.5">{seguimiento.casoNombre} · {seguimiento.casoId}</p>
          </div>
          <div className="px-6 py-5 text-center space-y-2">
            <p className="text-sm text-gray-700">
              Se alcanzó el máximo de intentos para este seguimiento. ¿Qué deseas hacer?
            </p>
          </div>
          <div className="px-6 pb-6 space-y-2">
            <button
              onClick={onReagendar}
              className="w-full py-2.5 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              📅 Reagendar seguimiento
            </button>
            <button
              onClick={onSugerirCierre}
              className="w-full py-2.5 rounded-xl border-2 border-orange-300 bg-orange-50 text-sm font-medium text-orange-700 hover:bg-orange-100 transition-colors"
            >
              🔒 Sugerir cierre del caso
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Tarjeta de seguimiento ────────────────────────────────────────────────────
function TarjetaSeguimiento({ seg, onClic }) {
  const puntosIntento = Array.from({ length: INTENTOS_MAX }).map((_, i) => i < seg.intentos);
  const agotado = seg.intentos >= INTENTOS_MAX;

  return (
    <div
      onClick={() => onClic(seg)}
      className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-violet-300 hover:shadow-sm transition-all"
    >
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold flex-shrink-0">
        {seg.casoNombre.charAt(0)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-sm font-semibold text-gray-900 truncate">{seg.casoNombre}</p>
          <BadgeRiesgo nivel={seg.nivelRiesgo} />
        </div>
        <p className="text-xs text-gray-400">{seg.casoId} · {seg.municipio}</p>
        {seg.hora && (
          <p className="text-xs text-violet-600 font-semibold mt-0.5">🕐 {seg.hora}</p>
        )}
      </div>

      {/* Intentos */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        {seg.intentos > 0 && (
          <div className="flex items-center gap-1">
            {puntosIntento.map((hecho, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${hecho ? "bg-orange-400" : "bg-gray-200"}`}
              />
            ))}
            <span className="text-xs text-orange-500 font-medium ml-1">
              {agotado ? "Máx. intentos" : `${seg.intentos} intento${seg.intentos > 1 ? "s" : ""}`}
            </span>
          </div>
        )}
        <span className="text-xs text-violet-600 font-medium">Iniciar →</span>
      </div>
    </div>
  );
}

// ── Pantalla principal ────────────────────────────────────────────────────────
export default function MisSeguimientos() {
  const [pendientes, setPendientes] = useState(misSeguimientosHoy);
  const [realizados, setRealizados] = useState(seguimientosRealizadosHoy);
  const [tabActiva, setTabActiva] = useState("seguimientos");
  const [modalContesto, setModalContesto] = useState(null);
  const [modalTresIntentos, setModalTresIntentos] = useState(null);
  const [enFormulario, setEnFormulario] = useState(null);    // { seg, caso }
  const [enDetalle, setEnDetalle] = useState(null);          // { seg, caso }

  const segHoy     = pendientes.filter((s) => !s.priorizado);
  const priorizados = pendientes.filter((s) => s.priorizado);
  const proximoPriorizado = priorizados
    .filter((s) => s.hora)
    .sort((a, b) => a.hora.localeCompare(b.hora))[0];

  const getCasoPorId = (casoId) => casos.find((c) => c.id === casoId) ?? {
    id: casoId, nombre: "Caso desconocido", nivelRiesgo: "—",
    edad: "—", municipio: "—", departamento: "—",
    estadoCaso: "—", responsable: "—",
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleClicSeguimiento = (seg) => {
    if (seg.intentos >= INTENTOS_MAX) {
      setModalTresIntentos(seg);
    } else {
      setModalContesto(seg);
    }
  };

  const handleContesto = () => {
    const seg = modalContesto;
    setModalContesto(null);
    setEnFormulario({ seg, caso: getCasoPorId(seg.casoId) });
  };

  const handleNoContesto = () => {
    const seg = modalContesto;
    setModalContesto(null);
    const nuevosIntentos = seg.intentos + 1;
    setPendientes((prev) => {
      const sin = prev.filter((s) => s.id !== seg.id);
      return [...sin, { ...seg, intentos: nuevosIntentos }];
    });
    if (nuevosIntentos >= INTENTOS_MAX) {
      setTimeout(() => setModalTresIntentos({ ...seg, intentos: nuevosIntentos }), 200);
    }
  };

  const handleGuardarForm = ({ seguimientoId, valores }) => {
    const seg = enFormulario.seg;
    setPendientes((prev) => prev.filter((s) => s.id !== seg.id));
    setRealizados((prev) => [...prev, {
      ...seg,
      id: seg.id,
      hora: new Date().toTimeString().slice(0, 5),
      valores,
    }]);
    setEnFormulario(null);
  };

  const handleReagendar = () => {
    setModalTresIntentos(null);
    // En prototipo solo cierra; en prod abriría un modal de fecha
  };

  const handleSugerirCierre = () => {
    const seg = modalTresIntentos;
    setModalTresIntentos(null);
    setPendientes((prev) => prev.filter((s) => s.id !== seg.id));
  };

  // ── Sub-vistas ────────────────────────────────────────────────────────────
  if (enFormulario) {
    return (
      <FormSeguimiento
        caso={enFormulario.caso}
        seguimiento={enFormulario.seg}
        onVolver={() => setEnFormulario(null)}
        onGuardar={handleGuardarForm}
      />
    );
  }

  if (enDetalle) {
    return (
      <DetalleSeguimiento
        caso={getCasoPorId(enDetalle.casoId)}
        seguimiento={enDetalle}
        onVolver={() => setEnDetalle(null)}
      />
    );
  }

  // ── Render principal ──────────────────────────────────────────────────────
  const tabs = [
    { id: "seguimientos",   label: "Seguimientos",             count: segHoy.length },
    { id: "priorizados",    label: "Priorizados",              extra: proximoPriorizado ? `· 🕐 ${proximoPriorizado.hora}` : null, count: priorizados.length },
    { id: "realizados",     label: "Realizados hoy",           count: realizados.length },
  ];

  const hoy = new Date().toLocaleDateString("es-CO", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Mis seguimientos</h1>
        <p className="text-sm text-gray-500 mt-0.5 capitalize">{hoy} · Agente López</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
          <p className="text-xs text-gray-400">Pendientes hoy</p>
          <p className="text-3xl font-bold text-gray-800 mt-0.5">{pendientes.length}</p>
        </div>
        <div className="bg-orange-50 border border-orange-100 rounded-xl px-5 py-4">
          <p className="text-xs text-orange-500">Priorizados</p>
          <p className="text-3xl font-bold text-orange-600 mt-0.5">{priorizados.length}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl px-5 py-4">
          <p className="text-xs text-green-500">Realizados</p>
          <p className="text-3xl font-bold text-green-700 mt-0.5">{realizados.length}</p>
        </div>
      </div>

      {/* Tabs + contenido */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTabActiva(tab.id)}
              className={`flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                tabActiva === tab.id
                  ? "border-violet-600 text-violet-700 bg-violet-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              {tab.label}
              {tab.extra && <span className="text-violet-500 font-semibold">{tab.extra}</span>}
              {tab.count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  tabActiva === tab.id ? "bg-violet-200 text-violet-700" : "bg-gray-100 text-gray-500"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Tab: Seguimientos del día */}
          {tabActiva === "seguimientos" && (
            <div className="space-y-3">
              {segHoy.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-3xl mb-2">✓</p>
                  <p className="text-sm">No hay seguimientos pendientes por hoy</p>
                </div>
              ) : (
                segHoy.map((seg) => (
                  <TarjetaSeguimiento key={seg.id} seg={seg} onClic={handleClicSeguimiento} />
                ))
              )}
            </div>
          )}

          {/* Tab: Priorizados */}
          {tabActiva === "priorizados" && (
            <div className="space-y-3">
              {priorizados.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-3xl mb-2">✓</p>
                  <p className="text-sm">No hay seguimientos priorizados para hoy</p>
                </div>
              ) : (
                <>
                  {proximoPriorizado && (
                    <div className="flex items-center gap-3 px-4 py-3 bg-violet-50 border border-violet-200 rounded-xl mb-4">
                      <span className="text-violet-600 text-lg">⏰</span>
                      <div>
                        <p className="text-sm font-semibold text-violet-800">Próximo seguimiento urgente</p>
                        <p className="text-xs text-violet-600">{proximoPriorizado.casoNombre} · {proximoPriorizado.hora}</p>
                      </div>
                    </div>
                  )}
                  {priorizados
                    .sort((a, b) => (a.hora ?? "99:99").localeCompare(b.hora ?? "99:99"))
                    .map((seg) => (
                      <TarjetaSeguimiento key={seg.id} seg={seg} onClic={handleClicSeguimiento} />
                    ))}
                </>
              )}
            </div>
          )}

          {/* Tab: Realizados */}
          {tabActiva === "realizados" && (
            <div className="space-y-3">
              {realizados.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-3xl mb-2">📋</p>
                  <p className="text-sm">Aún no has realizado seguimientos hoy</p>
                </div>
              ) : (
                realizados.map((seg) => (
                  <div
                    key={seg.id}
                    onClick={() => setEnDetalle(seg)}
                    className="bg-white border border-green-100 bg-green-50 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-green-300 transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">✓</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900 truncate">{seg.casoNombre}</p>
                        <BadgeRiesgo nivel={seg.nivelRiesgo} />
                      </div>
                      <p className="text-xs text-gray-400">{seg.casoId} · {seg.municipio} · 🕐 {seg.hora}</p>
                    </div>
                    <span className="text-xs text-green-600 font-medium flex-shrink-0">Ver detalle →</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modales */}
      {modalContesto && (
        <ModalContesto
          seguimiento={modalContesto}
          onContesto={handleContesto}
          onNoContesto={handleNoContesto}
          onCerrar={() => setModalContesto(null)}
        />
      )}
      {modalTresIntentos && (
        <ModalTresIntentos
          seguimiento={modalTresIntentos}
          onReagendar={handleReagendar}
          onSugerirCierre={handleSugerirCierre}
          onCerrar={() => setModalTresIntentos(null)}
        />
      )}
    </div>
  );
}
