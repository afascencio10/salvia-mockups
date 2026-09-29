import { useState, useEffect } from "react";

const EQUIPOS = [
  { value: "medidas_emergencia", label: "Medidas de Emergencia" },
  { value: "atencion_psico", label: "Atención Psicosocial" },
  { value: "estabilizacion", label: "Estabilización" },
  { value: "atencion_hombres", label: "Atención Hombres" },
  { value: "salvia_dignidad", label: "Salvia Dignidad" },
  { value: "discapacidad", label: "Discapacidad" },
];

const MEDIDAS = [
  { value: "alojamiento", label: "Alojamiento" },
  { value: "transporte", label: "Transporte" },
  { value: "alimentacion", label: "Alimentación" },
  { value: "vestuario", label: "Vestuario" },
  { value: "apoyo_psico", label: "Apoyo psicosocial" },
  { value: "otras_me", label: "Otras ME" },
];

const CRITERIOS_PSICO = [
  { value: "criterio_obligatorio", label: "Mujeres en todas sus diversidades y personas no binarias, mayores de 18 años, víctimas de VBG o VpP con voluntariedad para la atención y en post-emergencia (criterio obligatorio)" },
  { value: "conducta_suicida", label: "Conducta suicida derivada de VBG o VpP (3 puntos)" },
  { value: "interseccionalidad", label: "Interseccionalidad (2 puntos)" },
  { value: "sin_ruta", label: "Que no haya activado la ruta (1 punto)" },
  { value: "condiciones_territoriales", label: "Condiciones territoriales y de orden público que impiden la atención (1 punto)" },
  { value: "sin_acceso_psico", label: "Sin acceso a la atención psicosocial o psicológica (1 punto)" },
  { value: "naturalizacion_vbg", label: "Naturalización de la Violencia Basada en Género y de los roles de género (1 punto)" },
];

const CRITERIOS_HOMBRES = [
  { value: "criterio_hombres", label: "Hombres diversos victimarios o posibles victimarios." },
];

const SERVICIOS_DISCAPACIDAD = [
  { value: "apoyo_lsc", label: "Apoyo comunicativo en Lengua de Señas Colombiana (LSC)" },
  { value: "enfoque_discapacidad", label: "Apoyo con enfoque de discapacidad (ley de capacidad legal)" },
];

const CRITERIOS_ESTABILIZACION = [
  { value: "sin_ingresos", label: "No tiene ninguna forma de ingresos o tiene ingresos de forma inestable" },
  { value: "vivienda_temporal", label: "La persona reside actualmente en vivienda temporal o familiar" },
  { value: "personas_cargo", label: "La persona tiene personas a cargo que limitan su tiempo para trabajar/estudiar" },
];

const PUNTAJES_PSICO = {
  conducta_suicida: 3,
  interseccionalidad: 2,
  sin_ruta: 1,
  condiciones_territoriales: 1,
  sin_acceso_psico: 1,
  naturalizacion_vbg: 1,
};

const CHIP_COLORS = {
  violet: "bg-violet-600 border-violet-600 text-white",
  red: "bg-red-600 border-red-600 text-white",
  blue: "bg-blue-600 border-blue-600 text-white",
  sky: "bg-sky-600 border-sky-600 text-white",
  purple: "bg-purple-600 border-purple-600 text-white",
  green: "bg-green-600 border-green-600 text-white",
};

function Chip({ selected, onClick, color = "violet", children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
        selected ? CHIP_COLORS[color] : "border-gray-300 text-gray-700 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}

export default function ModalRemisionEquipos({ onCerrar, onGuardar }) {
  const [equipos, setEquipos] = useState([]);
  const [medidas, setMedidas] = useState([]);
  const [criteriosPsico, setCriteriosPsico] = useState([]);
  const [criteriosHombres, setCriteriosHombres] = useState([]);
  const [serviciosDiscapacidad, setServiciosDiscapacidad] = useState([]);
  const [criteriosEstabilizacion, setCriteriosEstabilizacion] = useState([]);
  const [evidencia, setEvidencia] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const toggle = (arr, setArr, val) => {
    setArr(arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]);
  };

  const muestraMedidas = equipos.includes("medidas_emergencia");
  const muestraPsico = equipos.includes("atencion_psico");
  const muestraHombres = equipos.includes("atencion_hombres");
  const muestraDiscapacidad = equipos.includes("discapacidad");
  const muestraEstabilizacion = equipos.includes("estabilizacion");
  const muestraAviso = muestraMedidas && muestraPsico;

  const puntajePsico = criteriosPsico.reduce((acc, c) => acc + (PUNTAJES_PSICO[c] || 0), 0);
  const cumplePsico = criteriosPsico.includes("criterio_obligatorio") && puntajePsico >= 3;

  const valido =
    equipos.length > 0 &&
    (!muestraHombres || criteriosHombres.length > 0) &&
    (!muestraDiscapacidad || serviciosDiscapacidad.length > 0) &&
    (!muestraEstabilizacion || criteriosEstabilizacion.length > 0) &&
    evidencia.trim().length > 0;

  const handleGuardar = () => {
    if (!valido) return;
    onGuardar({
      equipos,
      medidas,
      criteriosPsico,
      criteriosHombres,
      serviciosDiscapacidad,
      criteriosEstabilizacion,
      evidencia: evidencia.trim(),
      fecha: new Date().toISOString().split("T")[0],
    });
    onCerrar();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
            <div>
              <h2 className="text-base font-bold text-gray-900">Remisión a equipos</h2>
              <p className="text-xs text-gray-400 mt-0.5">Equipo Técnico</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          <div className="px-6 py-5 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                ¿Cuáles equipos? <span className="text-red-400">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {EQUIPOS.map((opt) => (
                  <Chip key={opt.value} selected={equipos.includes(opt.value)} onClick={() => toggle(equipos, setEquipos, opt.value)}>
                    {opt.label}
                  </Chip>
                ))}
              </div>
            </div>

            {muestraAviso && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 leading-relaxed">
                Has seleccionado Medidas de Emergencia y Apoyo Psicosocial, pero no se puede remitir a estos equipos al tiempo, solo se remitirá a Medidas de Emergencia.
              </div>
            )}

            {muestraMedidas && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">¿Cuáles medidas de emergencia?</label>
                <div className="flex flex-wrap gap-2">
                  {MEDIDAS.map((opt) => (
                    <Chip key={opt.value} selected={medidas.includes(opt.value)} onClick={() => toggle(medidas, setMedidas, opt.value)} color="red">
                      {opt.label}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {muestraPsico && (
              <>
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-800 leading-relaxed">
                  Para que la remisión sea válida se debe marcar el criterio obligatorio y sumar mínimo 3 puntos con los otros criterios.
                  {" "}Estado de la remisión: <strong>{cumplePsico ? "Cumple" : "No cumple"}</strong>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-2">Criterios de remisión — Atención Psicosocial</label>
                  <div className="flex flex-wrap gap-2">
                    {CRITERIOS_PSICO.map((opt) => (
                      <Chip key={opt.value} selected={criteriosPsico.includes(opt.value)} onClick={() => toggle(criteriosPsico, setCriteriosPsico, opt.value)} color="blue">
                        {opt.label}
                      </Chip>
                    ))}
                  </div>
                </div>
              </>
            )}

            {muestraHombres && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">
                  Criterios de remisión — Atención Hombres <span className="text-red-400">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {CRITERIOS_HOMBRES.map((opt) => (
                    <Chip key={opt.value} selected={criteriosHombres.includes(opt.value)} onClick={() => toggle(criteriosHombres, setCriteriosHombres, opt.value)} color="sky">
                      {opt.label}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {muestraDiscapacidad && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">
                  Seleccione los servicios del Equipo de Discapacidad <span className="text-red-400">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {SERVICIOS_DISCAPACIDAD.map((opt) => (
                    <Chip key={opt.value} selected={serviciosDiscapacidad.includes(opt.value)} onClick={() => toggle(serviciosDiscapacidad, setServiciosDiscapacidad, opt.value)} color="purple">
                      {opt.label}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {muestraEstabilizacion && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">
                  Criterios de remisión — Estabilización <span className="text-red-400">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {CRITERIOS_ESTABILIZACION.map((opt) => (
                    <Chip key={opt.value} selected={criteriosEstabilizacion.includes(opt.value)} onClick={() => toggle(criteriosEstabilizacion, setCriteriosEstabilizacion, opt.value)} color="green">
                      {opt.label}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {equipos.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Describa los elementos que evidencia para realizar la remisión <span className="text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  value={evidencia}
                  onChange={(e) => setEvidencia(e.target.value)}
                  placeholder="Describa los elementos que evidencian la necesidad de esta remisión..."
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
              Cancelar
            </button>
            <button
              onClick={handleGuardar}
              disabled={!valido}
              className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Guardar remisión
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
