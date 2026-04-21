import { useState, useEffect } from "react";

const hoy = new Date().toISOString().split("T")[0];

const ESTADO_INICIAL = {
  fecha: "",
  hora: "09:00",
  agente: "",
  notas: "",
};

export default function ModalNuevoSeguimiento({ caso, onCerrar, onGuardar }) {
  const [form, setForm] = useState({ ...ESTADO_INICIAL, agente: caso.responsable });
  const [errores, setErrores] = useState({});

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const validar = () => {
    const e = {};
    if (!form.fecha) e.fecha = "La fecha es requerida";
    if (!form.hora) e.hora = "La hora es requerida";
    if (!form.agente.trim()) e.agente = "El agente es requerido";
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }
    onGuardar({ ...form, id: Date.now(), ejecutado: false });
    onCerrar();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={onCerrar}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Nuevo seguimiento</h2>
              <p className="text-xs text-gray-400 mt-0.5">{caso.nombre} · {caso.id}</p>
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

            {/* Fecha y hora */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Fecha <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  min={hoy}
                  value={form.fecha}
                  onChange={(e) => set("fecha", e.target.value)}
                  className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                    errores.fecha ? "border-red-300 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errores.fecha && <p className="text-xs text-red-500 mt-1">{errores.fecha}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Hora <span className="text-red-400">*</span>
                </label>
                <input
                  type="time"
                  value={form.hora}
                  onChange={(e) => set("hora", e.target.value)}
                  className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                    errores.hora ? "border-red-300 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errores.hora && <p className="text-xs text-red-500 mt-1">{errores.hora}</p>}
              </div>
            </div>

            {/* Agente */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Agente responsable <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.agente}
                onChange={(e) => set("agente", e.target.value)}
                placeholder="Nombre del agente"
                className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${
                  errores.agente ? "border-red-300 bg-red-50" : "border-gray-200"
                }`}
              />
              {errores.agente && <p className="text-xs text-red-500 mt-1">{errores.agente}</p>}
            </div>

            {/* Notas */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Notas / Observaciones
              </label>
              <textarea
                rows={4}
                value={form.notas}
                onChange={(e) => set("notas", e.target.value)}
                placeholder="Observaciones previas, objetivo del seguimiento..."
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
              Guardar seguimiento
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
