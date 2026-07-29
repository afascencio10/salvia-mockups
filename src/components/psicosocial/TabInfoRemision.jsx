import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PSICOLOGAS } from "../../data/remisionesPsicosocialData";

const subtipoBadge = {
  Ideación: "bg-orange-100 text-orange-700 border-orange-200",
  Amenaza:  "bg-red-100 text-red-700 border-red-200",
  Intento:  "bg-red-200 text-red-800 border-red-300",
};

function SeccionPrivada({ titulo, children }) {
  return (
    <div className="bg-violet-50 border border-violet-100 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs">🔒</span>
        <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide">{titulo}</p>
        <span className="text-xs text-violet-400 font-normal">(solo equipo psicosocial)</span>
      </div>
      {children}
    </div>
  );
}

export default function TabInfoRemision({ remision, detalle, rol, onReasignar }) {
  const navigate = useNavigate();
  const [editandoHorario, setEditandoHorario] = useState(false);
  const [horario, setHorario] = useState(detalle.preferenciaHorario ?? "");
  const [horarioGuardado, setHorarioGuardado] = useState(detalle.preferenciaHorario ?? "");
  const [mostrarReasignar, setMostrarReasignar] = useState(false);
  const [psicologaDestino, setPsicologaDestino] = useState("");

  const esSupervisor  = rol === "Supervisor";
  const esPsicologo   = rol === "Psicóloga";

  const handleGuardarHorario = () => {
    setHorarioGuardado(horario);
    setEditandoHorario(false);
  };

  const handleConfirmarReasignar = () => {
    onReasignar?.(psicologaDestino);
    setMostrarReasignar(false);
    setPsicologaDestino("");
  };

  return (
    <div className="space-y-5">

      {/* Datos de la remisión */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Datos de la remisión</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Motivo</p>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-800">{remision.motivoRemision}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${subtipoBadge[remision.subtipo]}`}>
                {remision.subtipo}
              </span>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Fecha de remisión</p>
            <p className="font-medium text-gray-800">{remision.fechaRemision}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Remitido por</p>
            <p className="font-medium text-gray-800">{remision.remitidoPor.nombre}</p>
            <p className="text-xs text-gray-500">{remision.remitidoPor.equipo}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Requiere intérprete</p>
            <p className="font-medium text-gray-800">{remision.requiereInterprete ? "Sí" : "No"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Consentimiento informado</p>
            {detalle.consentimientoAceptado ? (
              <span className="inline-flex items-center gap-1 text-green-700 font-medium">
                <span>✓</span> Aceptado
                {detalle.fechaConsentimiento && (
                  <span className="text-xs text-gray-400 font-normal">— {detalle.fechaConsentimiento}</span>
                )}
              </span>
            ) : (
              <span className="text-yellow-600 font-medium">Pendiente</span>
            )}
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Psicóloga asignada</p>
            {remision.psicologaAsignada ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold">
                  {remision.psicologaAsignada.nombre.charAt(0)}
                </div>
                <p className="font-medium text-gray-800">{remision.psicologaAsignada.nombre}</p>
              </div>
            ) : (
              <span className="text-gray-400 italic text-xs">Sin asignar</span>
            )}
          </div>

          {remision.criterios && remision.criterios.length > 0 && (
            <div className="col-span-2">
              <p className="text-xs text-gray-400 mb-1">Criterios de remisión</p>
              <div className="flex flex-wrap gap-1.5">
                {remision.criterios.map((c, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                    {c.tipo}{c.subtipo ? ` — ${c.subtipo}` : ""}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="col-span-2 pt-1">
            <button
              onClick={() => navigate(`/casos/${remision.caso.id}`)}
              className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
            >
              Ver expediente completo del caso →
            </button>
          </div>
        </div>
      </div>

      {/* Preferencia de horario — solo psicosocial */}
      <SeccionPrivada titulo="Preferencia de horario de la paciente">
        {editandoHorario ? (
          <div className="flex gap-2">
            <input
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              placeholder="Ej: Lunes y miércoles por la mañana"
              className="flex-1 text-sm border border-violet-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            />
            <button
              onClick={handleGuardarHorario}
              className="px-3 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700 transition-colors"
            >
              Guardar
            </button>
            <button
              onClick={() => { setHorario(horarioGuardado); setEditandoHorario(false); }}
              className="px-3 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-gray-700">
              {horarioGuardado || <span className="text-gray-400 italic">Sin preferencia registrada</span>}
            </p>
            {esPsicologo && (
              <button
                onClick={() => setEditandoHorario(true)}
                className="text-xs text-violet-600 hover:text-violet-800 font-medium flex-shrink-0 transition-colors"
              >
                Editar
              </button>
            )}
          </div>
        )}
      </SeccionPrivada>

      {/* Observaciones clínicas — solo psicosocial */}
      <SeccionPrivada titulo="Observaciones de la remisión">
        <p className="text-sm text-gray-700">
          {detalle.observacionesRemision || <span className="text-gray-400 italic">Sin observaciones</span>}
        </p>
      </SeccionPrivada>

      {/* Reasignación — solo supervisor */}
      {esSupervisor && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Asignación</h3>
          {!mostrarReasignar ? (
            <button
              onClick={() => setMostrarReasignar(true)}
              className="text-sm font-medium px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
            >
              Reasignar psicóloga
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <select
                value={psicologaDestino}
                onChange={(e) => setPsicologaDestino(e.target.value)}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
              >
                <option value="">Seleccionar psicóloga…</option>
                {PSICOLOGAS.filter((p) => p.id !== remision.psicologaAsignada?.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
              <button
                disabled={!psicologaDestino}
                onClick={handleConfirmarReasignar}
                className="px-3 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-40"
              >
                Confirmar
              </button>
              <button
                onClick={() => { setMostrarReasignar(false); setPsicologaDestino(""); }}
                className="px-3 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
