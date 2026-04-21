import { useState, useEffect } from "react";

const NIVELES = ["Municipal", "Departamental", "Nacional"];

const INFO_OFICIO =
  "Redacta el oficio asociado a la barrera y agrega abajo la ruta al oficio en el Koffan. Notificaremos a un agente de Seguimiento para que inicie la revisión del oficio.";

export default function ModalArticularTarea({ tarea, barrera, onCerrar, onGuardar }) {
  const [descripcionLlamada, setDescripcionLlamada] = useState("");
  const [rutaOficio, setRutaOficio] = useState("");
  const [nivel, setNivel] = useState("");
  const [entidadMecanismo, setEntidadMecanismo] = useState("");
  const [errores, setErrores] = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const validar = () => {
    const e = {};
    if (tarea.tipo === "Llamada" && !descripcionLlamada.trim())
      e.descripcionLlamada = "Describe lo que ocurrió en la llamada";
    if (tarea.tipo === "Oficio a entidad" && !rutaOficio.trim())
      e.rutaOficio = "Ingresa la ruta al oficio en el Koffan";
    if (tarea.tipo === "Oficio a mecanismo articulador") {
      if (!nivel) e.nivel = "Selecciona el nivel";
      if (!entidadMecanismo.trim()) e.entidadMecanismo = "Ingresa la entidad";
      if (!rutaOficio.trim()) e.rutaOficio = "Ingresa la ruta al oficio en el Koffan";
    }
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }
    onGuardar({
      tipo: tarea.tipo,
      descripcionLlamada: descripcionLlamada || null,
      rutaOficio: rutaOficio || null,
      nivel: nivel || null,
      entidadMecanismo: entidadMecanismo || null,
      fecha: new Date().toISOString().split("T")[0],
    });
    onCerrar();
  };

  const titulos = {
    "Llamada": "Registrar llamada a entidad",
    "Oficio a entidad": "Oficio a entidad",
    "Oficio a mecanismo articulador": "Oficio a mecanismo articulador",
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
              <h2 className="text-base font-bold text-gray-900">{titulos[tarea.tipo]}</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-snug max-w-xs">{barrera.descripcion}</p>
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

            {/* LLAMADA */}
            {tarea.tipo === "Llamada" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Descripción de lo que pasó en la llamada <span className="text-red-400">*</span>
                </label>
                <textarea
                  rows={4}
                  value={descripcionLlamada}
                  onChange={(e) => { setDescripcionLlamada(e.target.value); setErrores((p) => ({ ...p, descripcionLlamada: undefined })); }}
                  placeholder="Describe el resultado de la llamada a la entidad..."
                  className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none ${errores.descripcionLlamada ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                />
                {errores.descripcionLlamada && <p className="text-xs text-red-500 mt-1">{errores.descripcionLlamada}</p>}
              </div>
            )}

            {/* OFICIO A ENTIDAD */}
            {tarea.tipo === "Oficio a entidad" && (
              <>
                <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-xs text-violet-700 leading-relaxed">
                  {INFO_OFICIO}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Ruta al oficio en el Koffan <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={rutaOficio}
                    onChange={(e) => { setRutaOficio(e.target.value); setErrores((p) => ({ ...p, rutaOficio: undefined })); }}
                    placeholder="Ej: Oficios/2026/Salud/OF-001"
                    className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${errores.rutaOficio ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                  />
                  {errores.rutaOficio && <p className="text-xs text-red-500 mt-1">{errores.rutaOficio}</p>}
                </div>
              </>
            )}

            {/* OFICIO A MECANISMO ARTICULADOR */}
            {tarea.tipo === "Oficio a mecanismo articulador" && (
              <>
                <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-xs text-violet-700 leading-relaxed">
                  {INFO_OFICIO}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Nivel <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={nivel}
                    onChange={(e) => { setNivel(e.target.value); setErrores((p) => ({ ...p, nivel: undefined })); }}
                    className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white ${errores.nivel ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                  >
                    <option value="">Selecciona el nivel...</option>
                    {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  {errores.nivel && <p className="text-xs text-red-500 mt-1">{errores.nivel}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Entidad <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={entidadMecanismo}
                    onChange={(e) => { setEntidadMecanismo(e.target.value); setErrores((p) => ({ ...p, entidadMecanismo: undefined })); }}
                    placeholder="Ej: Defensoría del Pueblo"
                    className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${errores.entidadMecanismo ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                  />
                  {errores.entidadMecanismo && <p className="text-xs text-red-500 mt-1">{errores.entidadMecanismo}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Ruta al oficio en el Koffan <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={rutaOficio}
                    onChange={(e) => { setRutaOficio(e.target.value); setErrores((p) => ({ ...p, rutaOficio: undefined })); }}
                    placeholder="Ej: Oficios/2026/Mecanismo/OF-002"
                    className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${errores.rutaOficio ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                  />
                  {errores.rutaOficio && <p className="text-xs text-red-500 mt-1">{errores.rutaOficio}</p>}
                </div>
              </>
            )}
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
              Registrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
