import { useEffect } from "react";

const estadoColor = {
  "Por proyectar":               "bg-gray-100 text-gray-600",
  "En corrección (proyección)":  "bg-orange-100 text-orange-700",
  "Para revisar":                "bg-blue-100 text-blue-700",
  "En aprobación jurídica":      "bg-purple-100 text-purple-700",
  "Para corregir (Notificaciones)": "bg-orange-100 text-orange-700",
  "Para radicar":                "bg-amber-100 text-amber-700",
  "Radicado":                    "bg-teal-100 text-teal-700",
  "Respondido":                  "bg-green-100 text-green-700",
};

const prioridadColor = {
  Alta: "bg-red-100 text-red-700",
};

export default function ModalDetalleOficio({ oficio, barrera, onCerrar, onVerBarrera }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${estadoColor[oficio.estado] ?? "bg-gray-100 text-gray-600"}`}>
                  {oficio.estado}
                </span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${prioridadColor[oficio.prioridad] ?? "bg-gray-100 text-gray-600"}`}>
                  {oficio.prioridad?.toUpperCase()}
                </span>
              </div>
              <h2 className="text-base font-bold text-gray-900">{oficio.barreraEntidad}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{oficio.id}</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5">

            {/* Asunto */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Asunto</p>
              <p className="text-sm text-gray-800 leading-relaxed">{oficio.asunto || "—"}</p>
            </div>

            {/* Documento */}
            {oficio.rutaKoffan && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Documento</p>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
                  <span>📄</span>
                  <span className="text-sm text-violet-700 truncate">{oficio.rutaKoffan}</span>
                </div>
              </div>
            )}

            {/* Correo entidad */}
            {oficio.correoEntidad && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Correo de la entidad</p>
                <p className="text-sm text-gray-800">{oficio.correoEntidad}</p>
              </div>
            )}

            {/* Radicación y respuesta */}
            {oficio.numeroRadicado && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Radicación</p>
                <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
                  <p className="text-sm text-gray-800">N.º {oficio.numeroRadicado}</p>
                  <p className="text-xs text-gray-400 mt-0.5">📅 {oficio.fechaRadicado}</p>
                </div>
              </div>
            )}

            {/* Barrera relacionada */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Barrera relacionada</p>
              <div className="flex items-start justify-between gap-3 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
                <p className="text-sm text-gray-800 flex-1 min-w-0">{oficio.barreraDescripcion}</p>
                {barrera && onVerBarrera && (
                  <button
                    onClick={() => { onVerBarrera(barrera); onCerrar(); }}
                    className="flex-shrink-0 text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    Ver barrera →
                  </button>
                )}
              </div>
            </div>

            {/* Fecha */}
            <p className="text-xs text-gray-400">📅 Creado el {oficio.fecha}</p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button
              onClick={onCerrar}
              className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
