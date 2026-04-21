import { useState, useEffect } from "react";

export default function ModalGestionarBarrera({ barrera, onCerrar, onGuardar }) {
  const [gestion, setGestion] = useState(barrera.gestionRealizada ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const handleGuardar = () => {
    if (!gestion.trim()) { setError("Describe la gestión realizada"); return; }
    onGuardar({ barreraId: barrera.id, gestion });
    onCerrar();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Gestionar barrera</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-snug max-w-xs">
                {barrera.barreraEntidad} · {barrera.barreraDescripcion}
              </p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Describe la gestión realizada con la barrera <span className="text-red-400">*</span>
            </label>
            <textarea
              rows={5}
              value={gestion}
              onChange={(e) => { setGestion(e.target.value); setError(""); }}
              placeholder="Describe las acciones realizadas en territorio para gestionar esta barrera..."
              className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none ${error ? "border-red-300 bg-red-50" : "border-gray-200"}`}
            />
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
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
              Guardar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
