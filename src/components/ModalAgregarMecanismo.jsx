import { useState, useEffect } from "react";
import { DEPARTAMENTOS_SV } from "../data/entidadesData";
import { CIUDADES_POR_DEPARTAMENTO, MUNICIPIOS_POR_CIUDAD } from "../data/geoData";
import {
  NIVEL_MECANISMO_OPCIONES,
  MECANISMOS_NACIONALES_PLACEHOLDER,
  MECANISMOS_MUNICIPALES_PLACEHOLDER,
  MECANISMOS_POR_MUNICIPIO,
} from "../data/mecanismosData";

const ESTADO_INICIAL = {
  nivel: "",
  mecanismoNacional: "",
  departamento: "",
  ciudad: "",
  municipio: "",
  mecanismoMunicipal: "",
  compromisoInicial: "",
};

export default function ModalAgregarMecanismo({ onCerrar, onGuardar }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errores, setErrores] = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const handleNivel = (valor) => {
    setForm((f) => ({
      ...ESTADO_INICIAL,
      nivel: valor,
      compromisoInicial: f.compromisoInicial,
    }));
    setErrores({});
  };

  const ciudadesDisponibles = form.departamento ? (CIUDADES_POR_DEPARTAMENTO[form.departamento] ?? []) : [];
  const municipiosDisponibles = form.ciudad ? (MUNICIPIOS_POR_CIUDAD[form.ciudad] ?? []) : [];
  const mecanismosMunicipioDisponibles = MECANISMOS_POR_MUNICIPIO[form.municipio] ?? MECANISMOS_MUNICIPALES_PLACEHOLDER;

  const validar = () => {
    const e = {};
    if (!form.nivel) { e.nivel = "Selecciona el alcance"; return e; }
    if (form.nivel === "nacional" && !form.mecanismoNacional) e.mecanismoNacional = "Selecciona el mecanismo nacional";
    if (form.nivel === "municipal") {
      if (!form.departamento) e.departamento = "Selecciona el departamento";
      if (!form.ciudad) e.ciudad = "Selecciona la ciudad";
      if (!form.municipio) e.municipio = "Selecciona el municipio";
      if (!form.mecanismoMunicipal) e.mecanismoMunicipal = "Selecciona el mecanismo municipal";
    }
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }

    const nombreMecanismo = form.nivel === "nacional"
      ? form.mecanismoNacional
      : form.nivel === "municipal"
      ? form.mecanismoMunicipal
      : null;

    onGuardar({
      id: Date.now(),
      mecanismo: nombreMecanismo,
      nivelTexto: NIVEL_MECANISMO_OPCIONES.find((n) => n.value === form.nivel)?.label,
      ubicacionMecanismoMunicipal: form.nivel === "municipal"
        ? { departamento: form.departamento, ciudad: form.ciudad, municipio: form.municipio }
        : null,
      ultimoCompromisoSalvia: form.compromisoInicial.trim() || null,
      comentarios: [],
    });
    onCerrar();
  };

  const inputBase = "w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const disabledBase = "disabled:bg-gray-100 disabled:text-gray-400";
  const errClass = (campo) => (errores[campo] ? "border-red-300 bg-red-50" : "border-gray-200");

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <div>
              <h2 className="text-base font-bold text-gray-900">Agregar mecanismo articulador</h2>
              <p className="text-xs text-gray-400 mt-0.5">Instancia a la que se escaló o se va a escalar este caso</p>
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
                Alcance <span className="text-red-400">*</span>
              </label>
              <select
                value={form.nivel}
                onChange={(e) => handleNivel(e.target.value)}
                className={`${inputBase} ${errClass("nivel")}`}
              >
                <option value="">Selecciona...</option>
                {NIVEL_MECANISMO_OPCIONES.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
              </select>
              {errores.nivel && <p className="text-xs text-red-500 mt-1">{errores.nivel}</p>}
            </div>

            {form.nivel === "nacional" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Mecanismo Nacional <span className="text-red-400">*</span>
                </label>
                <select
                  value={form.mecanismoNacional}
                  onChange={(e) => set("mecanismoNacional", e.target.value)}
                  className={`${inputBase} ${errClass("mecanismoNacional")}`}
                >
                  <option value="">Selecciona...</option>
                  {MECANISMOS_NACIONALES_PLACEHOLDER.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                {errores.mecanismoNacional && <p className="text-xs text-red-500 mt-1">{errores.mecanismoNacional}</p>}
                <p className="text-xs text-gray-400 mt-1">Nombres provisionales — pendiente confirmar los 3 mecanismos nacionales reales.</p>
              </div>
            )}

            {form.nivel === "municipal" && (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Departamento <span className="text-red-400">*</span></label>
                    <select
                      value={form.departamento}
                      onChange={(e) => { set("departamento", e.target.value); set("ciudad", ""); set("municipio", ""); set("mecanismoMunicipal", ""); }}
                      className={`${inputBase} ${errClass("departamento")}`}
                    >
                      <option value="">Selecciona...</option>
                      {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ciudad <span className="text-red-400">*</span></label>
                    <select
                      value={form.ciudad}
                      onChange={(e) => { set("ciudad", e.target.value); set("municipio", ""); set("mecanismoMunicipal", ""); }}
                      disabled={!form.departamento}
                      className={`${inputBase} ${disabledBase} ${errClass("ciudad")}`}
                    >
                      <option value="">Selecciona...</option>
                      {ciudadesDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Municipio <span className="text-red-400">*</span></label>
                    <select
                      value={form.municipio}
                      onChange={(e) => { set("municipio", e.target.value); set("mecanismoMunicipal", ""); }}
                      disabled={!form.ciudad}
                      className={`${inputBase} ${disabledBase} ${errClass("municipio")}`}
                    >
                      <option value="">Selecciona...</option>
                      {municipiosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                {errores.departamento && <p className="text-xs text-red-500">{errores.departamento}</p>}
                {errores.ciudad && <p className="text-xs text-red-500">{errores.ciudad}</p>}
                {errores.municipio && <p className="text-xs text-red-500">{errores.municipio}</p>}

                {form.municipio && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Mecanismo Municipal <span className="text-red-400">*</span></label>
                    <select
                      value={form.mecanismoMunicipal}
                      onChange={(e) => set("mecanismoMunicipal", e.target.value)}
                      className={`${inputBase} ${errClass("mecanismoMunicipal")}`}
                    >
                      <option value="">Selecciona...</option>
                      {mecanismosMunicipioDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    {errores.mecanismoMunicipal && <p className="text-xs text-red-500 mt-1">{errores.mecanismoMunicipal}</p>}
                    <p className="text-xs text-gray-400 mt-1">Nombres provisionales — pendiente el mapeo real de mecanismos por municipio.</p>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Compromiso de Salvia (opcional)</label>
              <textarea
                rows={3}
                value={form.compromisoInicial}
                onChange={(e) => set("compromisoInicial", e.target.value)}
                placeholder="Si ya se adquirió un compromiso, regístralo aquí..."
                className={`${inputBase} resize-none`}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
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
              Agregar mecanismo
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
