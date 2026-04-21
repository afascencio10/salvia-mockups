import { useState, useEffect, useRef } from "react";

const ENTIDADES = [
  "Policía", "Fiscalía", "Hospital / EPS", "ICBF", "Comisaría de familia", "Otra",
];

export default function ModalArticularBarrera({ barrera, onCerrar, onGuardar }) {
  const [tipo, setTipo] = useState(null);           // "llamada" | "oficio"
  const [entidad, setEntidad] = useState(barrera.entidad ?? "");
  const [notas, setNotas] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [errores, setErrores] = useState({});
  const fileRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const validar = () => {
    const e = {};
    if (!tipo) e.tipo = "Selecciona el tipo de articulación";
    if (!entidad) e.entidad = "Selecciona la entidad";
    if (tipo === "oficio" && !archivo) e.archivo = "Adjunta el documento del oficio";
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }
    onGuardar({
      tipo,
      entidad,
      notas,
      archivo: archivo ? { nombre: archivo.name, tamaño: archivo.size } : null,
      fecha: new Date().toISOString().split("T")[0],
    });
    onCerrar();
  };

  const handleArchivo = (e) => {
    const file = e.target.files?.[0];
    if (file) { setArchivo(file); setErrores((prev) => ({ ...prev, archivo: undefined })); }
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
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Articular barrera</h2>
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

            {/* Tipo de articulación */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                Tipo de articulación <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "llamada", label: "Llamada telefónica", icono: "📞" },
                  { id: "oficio",  label: "Oficio / Documento",  icono: "📄" },
                ].map(({ id, label, icono }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setTipo(id); setErrores((p) => ({ ...p, tipo: undefined })); }}
                    className={`flex flex-col items-center gap-1.5 py-4 rounded-xl border-2 text-sm font-medium transition-colors ${
                      tipo === id
                        ? "border-violet-600 bg-violet-50 text-violet-700"
                        : "border-gray-200 text-gray-600 hover:border-violet-300 hover:bg-violet-50"
                    }`}
                  >
                    <span className="text-2xl">{icono}</span>
                    {label}
                  </button>
                ))}
              </div>
              {errores.tipo && <p className="text-xs text-red-500 mt-1.5">{errores.tipo}</p>}
            </div>

            {/* Entidad */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Entidad con la que se articula <span className="text-red-400">*</span>
              </label>
              <select
                value={entidad}
                onChange={(e) => { setEntidad(e.target.value); setErrores((p) => ({ ...p, entidad: undefined })); }}
                className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white ${
                  errores.entidad ? "border-red-300 bg-red-50" : "border-gray-200"
                }`}
              >
                <option value="">Selecciona una entidad...</option>
                {ENTIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
              {errores.entidad && <p className="text-xs text-red-500 mt-1">{errores.entidad}</p>}
            </div>

            {/* Adjuntar oficio — solo si tipo === oficio */}
            {tipo === "oficio" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Documento del oficio <span className="text-red-400">*</span>
                </label>
                <input ref={fileRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.png,.jpg" onChange={handleArchivo} />
                {archivo ? (
                  <div className="flex items-center gap-3 px-3 py-2.5 bg-violet-50 border border-violet-200 rounded-lg">
                    <span className="text-lg">📎</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-violet-800 truncate">{archivo.name}</p>
                      <p className="text-xs text-violet-500">{(archivo.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setArchivo(null); fileRef.current.value = ""; }}
                      className="text-xs text-violet-400 hover:text-red-500 transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current.click()}
                    className={`w-full flex flex-col items-center gap-1 py-5 border-2 border-dashed rounded-xl text-sm transition-colors ${
                      errores.archivo
                        ? "border-red-300 bg-red-50 text-red-500"
                        : "border-gray-200 text-gray-400 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-500"
                    }`}
                  >
                    <span className="text-2xl">📂</span>
                    <span>Seleccionar archivo</span>
                    <span className="text-xs opacity-70">PDF, Word, imagen</span>
                  </button>
                )}
                {errores.archivo && <p className="text-xs text-red-500 mt-1">{errores.archivo}</p>}
              </div>
            )}

            {/* Notas */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notas de la articulación</label>
              <textarea
                rows={3}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Describe el resultado o el objetivo de esta articulación..."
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
              Registrar articulación
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
