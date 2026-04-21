import { useState, useEffect } from "react";

export default function ModalReasignarSeguimiento({ seguimiento, casoResponsable, onCerrar, onGuardar }) {
  const [agente, setAgente] = useState(seguimiento.agente);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const handleGuardar = () => {
    if (!agente.trim()) { setError("El nombre del agente es requerido"); return; }
    if (agente.trim() === seguimiento.agente) { setError("El agente nuevo debe ser diferente al actual"); return; }
    onGuardar({ agenteAnterior: seguimiento.agente, agenteNuevo: agente.trim(), motivo, seguimientoId: seguimiento.id });
    onCerrar();
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Reasignar seguimiento</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                📅 {seguimiento.fecha} &nbsp;·&nbsp; 🕐 {seguimiento.hora}
              </p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">
            {/* Agente actual (solo lectura) */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Agente actual</label>
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                  {seguimiento.agente.charAt(0)}
                </div>
                <span className="text-sm text-gray-500">{seguimiento.agente}</span>
              </div>
            </div>

            {/* Flecha */}
            <div className="flex justify-center text-gray-300 text-xl">↓</div>

            {/* Nuevo agente */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Nuevo agente <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={agente}
                onChange={(e) => { setAgente(e.target.value); setError(""); }}
                placeholder="Nombre del nuevo agente"
                className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                  error ? "border-red-300 bg-red-50" : "border-gray-200"
                }`}
              />
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>

            {/* Motivo */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Motivo de reasignación
              </label>
              <textarea
                rows={3}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Ej: El agente está de vacaciones, sobrecarga de casos..."
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button
              onClick={onCerrar}
              className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleGuardar}
              className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium"
            >
              Confirmar reasignación
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
