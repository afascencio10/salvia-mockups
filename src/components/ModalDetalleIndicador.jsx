import { useEffect } from "react";
import { ACCIONES_ADELANTADAS_POR_ENTIDAD } from "../data/entidadesData";

// Modal genérico de detalle para los indicadores clickeables del "Resumen de Gestión
// Institucional" (ResumenGestionInstitucional.jsx). `tipo` decide las columnas y cómo
// se renderiza cada fila; `filas` ya viene filtrada por el llamador según qué número
// se clickeó (ej. solo barreras "Articulando", o solo obligaciones del sector Salud).

const ESTADO_RUTA_COLOR = {
  "Activo": "bg-blue-100 text-blue-700",
  "Remitido": "bg-purple-100 text-purple-700",
  "Con barreras en gestión": "bg-red-100 text-red-700",
  "Concluido": "bg-green-100 text-green-700",
};

const BARRERA_ESTADO_COLOR = {
  Articulando: "bg-orange-100 text-orange-700",
  Activo: "bg-red-100 text-red-700",
  Resuelto: "bg-green-100 text-green-700",
};

const OFICIO_ESTADO_COLOR = {
  "Por proyectar": "bg-gray-100 text-gray-600",
  "En corrección (proyección)": "bg-orange-100 text-orange-700",
  "Para revisar": "bg-blue-100 text-blue-700",
  "En aprobación jurídica": "bg-purple-100 text-purple-700",
  "Para corregir (Notificaciones)": "bg-orange-100 text-orange-700",
  "Para radicar": "bg-amber-100 text-amber-700",
  "Radicado": "bg-teal-100 text-teal-700",
  "Respondido": "bg-green-100 text-green-700",
};

const sectorChip = "text-xs font-semibold px-2 py-0.5 rounded-lg bg-violet-50 text-violet-700";

const COLUMNAS = {
  entidades: ["Sector", "Entidad", "Ubicación", "Estado ruta", "Obligaciones"],
  obligaciones: ["Entidad", "Sector", "Obligación", "Estado"],
  barreras: ["Sector", "Entidad", "Descripción", "Estado", "Fecha"],
  oficios: ["Entidad", "Asunto", "Estado", "Prioridad", "Fecha"],
};

export default function ModalDetalleIndicador({ titulo, tipo, filas, onCerrar }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const columnas = COLUMNAS[tipo] ?? [];

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl pointer-events-auto max-h-[85vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
            <div>
              <h2 className="text-base font-bold text-gray-900">{titulo}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{filas.length} resultado{filas.length === 1 ? "" : "s"}</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Tabla */}
          <div className="overflow-y-auto flex-1">
            {filas.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">No hay registros para este indicador</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50 z-10">
                  <tr className="border-b border-gray-100">
                    {columnas.map((c) => (
                      <th key={c} className="text-left px-5 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tipo === "entidades" && filas.map((e) => (
                    <tr key={e.id}>
                      <td className="px-5 py-3"><span className={sectorChip}>{e.sector}</span></td>
                      <td className="px-5 py-3 font-medium text-gray-800">{e.entidad}</td>
                      <td className="px-5 py-3 text-gray-500 text-xs">{e.municipio}, {e.ciudad}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ESTADO_RUTA_COLOR[e.estadoRuta] ?? "bg-gray-100 text-gray-600"}`}>
                          {e.estadoRuta ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-600 text-xs">
                        {(e.obligacionesCompletadas ?? []).length}/{(ACCIONES_ADELANTADAS_POR_ENTIDAD[e.entidad] ?? []).length}
                      </td>
                    </tr>
                  ))}

                  {tipo === "obligaciones" && filas.map((o, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3 font-medium text-gray-800">{o.entidad}</td>
                      <td className="px-5 py-3"><span className={sectorChip}>{o.sector}</span></td>
                      <td className="px-5 py-3 text-gray-700 text-xs">{o.obligacion}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${o.completada ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {o.completada ? "✅ Completada" : "⭕ Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {tipo === "barreras" && filas.map((b) => (
                    <tr key={b.id}>
                      <td className="px-5 py-3"><span className={sectorChip}>{b.sector}</span></td>
                      <td className="px-5 py-3 font-medium text-gray-800">{b.entidad}</td>
                      <td className="px-5 py-3 text-gray-700 text-xs">{b.descripcion}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${BARRERA_ESTADO_COLOR[b.estado] ?? "bg-gray-100 text-gray-600"}`}>
                          {b.estado}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-400 text-xs">{b.fecha}</td>
                    </tr>
                  ))}

                  {tipo === "oficios" && filas.map((o) => (
                    <tr key={o.id}>
                      <td className="px-5 py-3 font-medium text-gray-800">{o.barreraEntidad}</td>
                      <td className="px-5 py-3 text-gray-700 text-xs">{o.asunto}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${OFICIO_ESTADO_COLOR[o.estado] ?? "bg-gray-100 text-gray-600"}`}>
                          {o.estado}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${o.prioridad === "Alta" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
                          {o.prioridad}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-400 text-xs">{o.fecha}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
