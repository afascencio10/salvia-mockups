import { useState } from "react";
import { AGENTES_MEDIDAS } from "../../data/remisionesMedidasData";

const urgenciaBadge = {
  "Riesgo inminente": "bg-red-100 text-red-700 border-red-200",
  "Normal":           "bg-yellow-100 text-yellow-700 border-yellow-200",
};

export default function TabInfoMedida({ remision, detalle, esSupervisor, onReasignar }) {
  const [mostrarReasignar, setMostrarReasignar] = useState(false);
  const [agenteDestino, setAgenteDestino] = useState("");

  const handleConfirmarReasignar = () => {
    onReasignar?.(agenteDestino);
    setMostrarReasignar(false);
    setAgenteDestino("");
  };

  return (
    <div className="space-y-5">

      {/* Datos de la remisión */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Datos de la remisión</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-1.5">Medidas solicitadas</p>
            <div className="flex flex-wrap gap-1.5">
              {remision.medidasSolicitadas.map((m) => (
                <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Urgencia</p>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${urgenciaBadge[remision.urgencia]}`}>
              {remision.urgencia}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Remitido por</p>
            <p className="font-medium text-gray-800">{remision.remitidoPor.nombre}</p>
            <p className="text-xs text-gray-500">{remision.remitidoPor.equipo}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Fecha de remisión</p>
            <p className="font-medium text-gray-800">{remision.fechaRemision}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-gray-400 mb-0.5">Motivo</p>
            <p className="text-gray-800 text-sm leading-relaxed">{remision.motivoRemision}</p>
          </div>
          {remision.motivoRechazo && (
            <div className="col-span-2">
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <p className="text-xs font-medium text-red-700 mb-0.5">Motivo de devolución</p>
                <p className="text-xs text-red-600">{remision.motivoRechazo}</p>
              </div>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Agente asignado</p>
            {remision.agenteAsignado ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-bold">
                  {remision.agenteAsignado.nombre.charAt(0)}
                </div>
                <p className="font-medium text-gray-800">{remision.agenteAsignado.nombre}</p>
              </div>
            ) : (
              <span className="text-gray-400 italic text-xs">Sin asignar</span>
            )}
          </div>
        </div>
      </div>

      {/* Situación */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Situación de la víctima</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm mb-4">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Agresor activo</p>
            <p className={`font-medium ${detalle.agresorActivo ? "text-red-700" : "text-gray-700"}`}>
              {detalle.agresorActivo ? "⚠ Sí — riesgo inminente" : "No reportado"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Hijos menores de edad</p>
            <p className="font-medium text-gray-800">
              {detalle.tieneHijos
                ? `Sí — ${detalle.cantidadHijos} hijo${detalle.cantidadHijos !== 1 ? "s" : ""} (${detalle.edadesHijos})`
                : "No"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Requiere intérprete</p>
            <p className="font-medium text-gray-800">{detalle.necesitaInterprete ? "Sí" : "No"}</p>
          </div>
        </div>
        {detalle.descripcionSituacion && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-400 mb-1.5">Descripción de la situación</p>
            <p className="text-sm text-gray-700 leading-relaxed">{detalle.descripcionSituacion}</p>
          </div>
        )}
        {detalle.observaciones && (
          <div className="border-t border-gray-100 pt-4 mt-4">
            <p className="text-xs text-gray-400 mb-1.5">Observaciones</p>
            <p className="text-sm text-gray-700">{detalle.observaciones}</p>
          </div>
        )}
      </div>

      {/* Reasignación — solo supervisor */}
      {esSupervisor && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Asignación</h3>
          {!mostrarReasignar ? (
            <button
              onClick={() => setMostrarReasignar(true)}
              className="text-sm font-medium px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              Reasignar agente de medidas
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <select
                value={agenteDestino}
                onChange={(e) => setAgenteDestino(e.target.value)}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              >
                <option value="">Seleccionar agente…</option>
                {AGENTES_MEDIDAS.filter((a) => a.id !== remision.agenteAsignado?.id).map((a) => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
              <button
                disabled={!agenteDestino}
                onClick={handleConfirmarReasignar}
                className="px-3 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-40"
              >
                Confirmar
              </button>
              <button
                onClick={() => { setMostrarReasignar(false); setAgenteDestino(""); }}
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
