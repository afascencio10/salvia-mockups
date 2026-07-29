import { useState, useEffect } from "react";
import { SECTORES_DIRECTORIO, DEPARTAMENTOS_CO } from "../../data/directorioEntidadesData";

const ESTADO_VACIO = {
  nombre: "",
  sector: "",
  departamento: "",
  ciudad: "",
  municipio: "",
  direccion: "",
  telefono: "",
  correo: "",
  lat: "",
  lng: "",
};

export default function ModalEntidadDirectorio({ entidad, onCerrar, onGuardar }) {
  const esEdicion = Boolean(entidad);
  const [form, setForm] = useState(
    entidad
      ? {
          nombre: entidad.nombre,
          sector: entidad.sector,
          departamento: entidad.departamento,
          ciudad: entidad.ciudad,
          municipio: entidad.municipio,
          direccion: entidad.direccion,
          telefono: entidad.telefono ?? "",
          correo: entidad.correo ?? "",
          lat: String(entidad.lat),
          lng: String(entidad.lng),
        }
      : ESTADO_VACIO
  );
  const [errores, setErrores] = useState({});
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [errorUbicacion, setErrorUbicacion] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const usarUbicacionActual = () => {
    if (!navigator.geolocation) {
      setErrorUbicacion("Este navegador no soporta geolocalización.");
      return;
    }
    setBuscandoUbicacion(true);
    setErrorUbicacion("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set("lat", String(pos.coords.latitude.toFixed(6)));
        set("lng", String(pos.coords.longitude.toFixed(6)));
        setBuscandoUbicacion(false);
      },
      () => {
        setErrorUbicacion("No se pudo obtener la ubicación. Ingrésala manualmente.");
        setBuscandoUbicacion(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const inputBase = (campo) =>
    `w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white ${
      errores[campo] ? "border-red-300 bg-red-50" : "border-gray-200"
    }`;

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es requerido";
    if (!form.sector) e.sector = "Selecciona el sector";
    if (!form.departamento) e.departamento = "Selecciona el departamento";
    if (!form.ciudad.trim()) e.ciudad = "La ciudad es requerida";
    if (!form.municipio.trim()) e.municipio = "El municipio es requerido";
    if (!form.direccion.trim()) e.direccion = "La dirección es requerida";
    const latNum = Number(form.lat);
    const lngNum = Number(form.lng);
    if (!form.lat || Number.isNaN(latNum) || latNum < -90 || latNum > 90) e.lat = "Latitud inválida";
    if (!form.lng || Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) e.lng = "Longitud inválida";
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }

    onGuardar({
      nombre: form.nombre.trim(),
      sector: form.sector,
      departamento: form.departamento,
      ciudad: form.ciudad.trim(),
      municipio: form.municipio.trim(),
      direccion: form.direccion.trim(),
      telefono: form.telefono.trim(),
      correo: form.correo.trim(),
      lat: Number(form.lat),
      lng: Number(form.lng),
    });
    onCerrar();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[2000]" onClick={onCerrar} />

      <div className="fixed inset-0 z-[2001] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
            <div>
              <h2 className="text-base font-bold text-gray-900">{esEdicion ? "Editar entidad" : "Agregar entidad"}</h2>
              <p className="text-xs text-gray-400 mt-0.5">Directorio de entidades</p>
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
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Nombre de la entidad <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => set("nombre", e.target.value)}
                placeholder="Ej: Policía Nacional - Cuscatlán"
                className={inputBase("nombre")}
              />
              {errores.nombre && <p className="text-xs text-red-500 mt-1">{errores.nombre}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Sector <span className="text-red-400">*</span>
              </label>
              <select value={form.sector} onChange={(e) => set("sector", e.target.value)} className={inputBase("sector")}>
                <option value="">Selecciona un sector...</option>
                {SECTORES_DIRECTORIO.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errores.sector && <p className="text-xs text-red-500 mt-1">{errores.sector}</p>}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Departamento <span className="text-red-400">*</span>
                </label>
                <select value={form.departamento} onChange={(e) => set("departamento", e.target.value)} className={inputBase("departamento")}>
                  <option value="">Depto.</option>
                  {DEPARTAMENTOS_CO.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {errores.departamento && <p className="text-xs text-red-500 mt-1">{errores.departamento}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Ciudad <span className="text-red-400">*</span>
                </label>
                <input type="text" value={form.ciudad} onChange={(e) => set("ciudad", e.target.value)} className={inputBase("ciudad")} />
                {errores.ciudad && <p className="text-xs text-red-500 mt-1">{errores.ciudad}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Municipio <span className="text-red-400">*</span>
                </label>
                <input type="text" value={form.municipio} onChange={(e) => set("municipio", e.target.value)} className={inputBase("municipio")} />
                {errores.municipio && <p className="text-xs text-red-500 mt-1">{errores.municipio}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Dirección <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => set("direccion", e.target.value)}
                placeholder="Dirección física de la entidad"
                className={inputBase("direccion")}
              />
              {errores.direccion && <p className="text-xs text-red-500 mt-1">{errores.direccion}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Teléfono</label>
                <input type="text" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} className={inputBase("telefono")} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Correo</label>
                <input type="text" value={form.correo} onChange={(e) => set("correo", e.target.value)} className={inputBase("correo")} />
              </div>
            </div>

            {/* Geolocalización */}
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-gray-600">
                  Geolocalización <span className="text-red-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={usarUbicacionActual}
                  disabled={buscandoUbicacion}
                  className="text-xs font-medium text-violet-600 hover:text-violet-800 transition-colors disabled:opacity-50"
                >
                  {buscandoUbicacion ? "Obteniendo ubicación..." : "📍 Usar mi ubicación actual"}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input
                    type="text"
                    value={form.lat}
                    onChange={(e) => set("lat", e.target.value)}
                    placeholder="Latitud"
                    className={inputBase("lat")}
                  />
                  {errores.lat && <p className="text-xs text-red-500 mt-1">{errores.lat}</p>}
                </div>
                <div>
                  <input
                    type="text"
                    value={form.lng}
                    onChange={(e) => set("lng", e.target.value)}
                    placeholder="Longitud"
                    className={inputBase("lng")}
                  />
                  {errores.lng && <p className="text-xs text-red-500 mt-1">{errores.lng}</p>}
                </div>
              </div>
              {errorUbicacion && <p className="text-xs text-red-500 mt-1.5">{errorUbicacion}</p>}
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
              {esEdicion ? "Guardar cambios" : "Agregar entidad"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
