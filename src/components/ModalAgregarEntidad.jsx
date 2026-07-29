import { useState, useEffect } from "react";
import { SECTORES_ENTIDAD, DEPARTAMENTOS_SV, CATALOGO_ENTIDADES, CANAL_ACTIVACION_ENTIDAD_OPCIONES } from "../data/entidadesData";

const ESTADO_INICIAL = {
  sector: "",
  departamento: "",
  ciudad: "",
  municipio: "",
  entidad: "",
  canalActivacion: "",
};

export default function ModalAgregarEntidad({ onCerrar, onGuardar }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errores, setErrores] = useState({});
  const [sugerencias, setSugerencias] = useState([]);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const handleBusquedaEntidad = (val) => {
    set("entidad", val);
    if (val.trim().length < 1) { setSugerencias([]); return; }
    setSugerencias(
      CATALOGO_ENTIDADES.filter((e) => e.nombre.toLowerCase().includes(val.toLowerCase())).slice(0, 6)
    );
  };

  const seleccionarSugerencia = (item) => {
    setForm((f) => ({ ...f, entidad: item.nombre, sector: f.sector || item.sector }));
    setSugerencias([]);
  };

  const validar = () => {
    const e = {};
    if (!form.sector) e.sector = "Selecciona el sector";
    if (!form.departamento) e.departamento = "Selecciona el departamento";
    if (!form.ciudad.trim()) e.ciudad = "La ciudad es requerida";
    if (!form.municipio.trim()) e.municipio = "El municipio es requerido";
    if (!form.entidad.trim()) e.entidad = "Busca y selecciona una entidad";
    if (!form.canalActivacion) e.canalActivacion = "Selecciona el canal de activación";
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }
    onGuardar({
      id: Date.now(),
      sector: form.sector,
      departamento: form.departamento,
      ciudad: form.ciudad.trim(),
      municipio: form.municipio.trim(),
      entidad: form.entidad.trim(),
      canalActivacion: form.canalActivacion,
      ultimaAccion: null,
    });
    onCerrar();
  };

  const inputBase = "w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const errClass = (campo) => (errores[campo] ? "border-red-300 bg-red-50" : "border-gray-200");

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
              <h2 className="text-base font-bold text-gray-900">Agregar nueva entidad</h2>
              <p className="text-xs text-gray-400 mt-0.5">Entidad a la que la víctima debe acudir</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">

            {/* Sector */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Sector <span className="text-red-400">*</span>
              </label>
              <select
                value={form.sector}
                onChange={(e) => set("sector", e.target.value)}
                className={`${inputBase} ${errClass("sector")}`}
              >
                <option value="">Selecciona un sector...</option>
                {SECTORES_ENTIDAD.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errores.sector && <p className="text-xs text-red-500 mt-1">{errores.sector}</p>}
            </div>

            {/* Departamento */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Departamento <span className="text-red-400">*</span>
              </label>
              <select
                value={form.departamento}
                onChange={(e) => set("departamento", e.target.value)}
                className={`${inputBase} ${errClass("departamento")}`}
              >
                <option value="">Selecciona un departamento...</option>
                {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errores.departamento && <p className="text-xs text-red-500 mt-1">{errores.departamento}</p>}
            </div>

            {/* Ciudad */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Ciudad <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.ciudad}
                onChange={(e) => set("ciudad", e.target.value)}
                placeholder="Ciudad"
                className={`${inputBase} ${errClass("ciudad")}`}
              />
              {errores.ciudad && <p className="text-xs text-red-500 mt-1">{errores.ciudad}</p>}
            </div>

            {/* Municipio */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Municipio <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.municipio}
                onChange={(e) => set("municipio", e.target.value)}
                placeholder="Municipio"
                className={`${inputBase} ${errClass("municipio")}`}
              />
              {errores.municipio && <p className="text-xs text-red-500 mt-1">{errores.municipio}</p>}
            </div>

            {/* Autocomplete nombre entidad */}
            <div className="relative">
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Buscar entidad <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.entidad}
                onChange={(e) => handleBusquedaEntidad(e.target.value)}
                placeholder="Ej: Policía, Fiscalía, Hospital..."
                autoComplete="off"
                className={`${inputBase} ${errClass("entidad")}`}
              />
              {sugerencias.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden">
                  {sugerencias.map((item) => (
                    <button
                      key={item.nombre}
                      type="button"
                      onClick={() => seleccionarSugerencia(item)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-violet-50 text-left transition-colors"
                    >
                      <span className="text-sm text-gray-800">{item.nombre}</span>
                      <span className="text-xs text-gray-400">{item.sector}</span>
                    </button>
                  ))}
                </div>
              )}
              {errores.entidad && <p className="text-xs text-red-500 mt-1">{errores.entidad}</p>}
            </div>

            {/* Canal de activación */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Canal de activación <span className="text-red-400">*</span>
              </label>
              <select
                value={form.canalActivacion}
                onChange={(e) => set("canalActivacion", e.target.value)}
                className={`${inputBase} ${errClass("canalActivacion")}`}
              >
                <option value="">Selecciona una opción...</option>
                {CANAL_ACTIVACION_ENTIDAD_OPCIONES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errores.canalActivacion && <p className="text-xs text-red-500 mt-1">{errores.canalActivacion}</p>}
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
              Agregar entidad
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
