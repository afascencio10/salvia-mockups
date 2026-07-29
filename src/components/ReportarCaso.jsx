import { useState } from "react";
import { DEPARTAMENTOS_SV } from "../data/entidadesData";

const TIPOS_AGRESOR = ["Ex pareja", "Cónyuge", "Familiar", "Desconocido", "Otro"];
const NIVELES_RIESGO = ["Bajo", "Medio", "Alto", "Crítico"];

const ESTADO_INICIAL = {
  nombre: "",
  docNumero: "",
  edad: "",
  departamento: "",
  municipio: "",
  tieneHijos: null,
  agresor: "",
  denunciasAnteriores: "",
  nivelRiesgoPercibido: "",
  descripcionHechos: "",
};

function ChipSelect({ opciones, valor, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map((op) => (
        <button
          key={op}
          type="button"
          onClick={() => onChange(op)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
            valor === op
              ? "bg-violet-600 text-white border-violet-600"
              : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
          }`}
        >
          {op}
        </button>
      ))}
    </div>
  );
}

export default function ReportarCaso({ onGuardar, onVerCaso, onVolver }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errores, setErrores] = useState({});
  const [casoCreado, setCasoCreado] = useState(null);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const inputBase = (campo) =>
    `w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white ${
      errores[campo] ? "border-red-300 bg-red-50" : "border-gray-200"
    }`;

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es requerido";
    if (!form.docNumero.trim()) e.docNumero = "El documento es requerido";
    if (!form.edad) e.edad = "La edad es requerida";
    if (!form.departamento) e.departamento = "Selecciona el departamento";
    if (!form.municipio.trim()) e.municipio = "El municipio es requerido";
    if (form.tieneHijos === null) e.tieneHijos = "Indica si tiene hijos";
    if (!form.agresor) e.agresor = "Selecciona el tipo de agresor";
    if (!form.nivelRiesgoPercibido) e.nivelRiesgoPercibido = "Selecciona el nivel de riesgo percibido";
    if (!form.descripcionHechos.trim()) e.descripcionHechos = "Describe brevemente los hechos";
    return e;
  };

  const handleEnviar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }

    const nuevo = onGuardar?.({
      nombre: form.nombre.trim(),
      docNumero: form.docNumero.trim(),
      edad: Number(form.edad),
      departamento: form.departamento,
      municipio: form.municipio.trim(),
      fechaReporte: new Date().toISOString().split("T")[0],
      nivelRiesgo: form.nivelRiesgoPercibido,
      estadoCaso: "Activo",
      agresor: form.agresor,
      denunciasAnteriores: Number(form.denunciasAnteriores) || 0,
      tieneHijos: form.tieneHijos,
      responsable: "Sin asignar",
      descripcionHechos: form.descripcionHechos.trim(),
    });

    setCasoCreado(nuevo);
  };

  const handleReportarOtro = () => {
    setForm(ESTADO_INICIAL);
    setErrores({});
    setCasoCreado(null);
  };

  if (casoCreado) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl">✓</div>
        <h2 className="text-xl font-bold text-gray-900">Caso reportado</h2>
        <p className="text-sm text-gray-500 max-w-sm">
          El caso de {casoCreado.nombre} fue registrado con el ID {casoCreado.id}. Un supervisor lo asignará a un agente.
        </p>
        <div className="flex gap-3 mt-2">
          <button
            onClick={handleReportarOtro}
            className="text-sm text-gray-600 border border-gray-200 rounded-lg px-5 py-2 hover:bg-gray-50 transition-colors"
          >
            Reportar otro caso
          </button>
          <button
            onClick={() => onVerCaso?.(casoCreado.id)}
            className="bg-violet-600 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-violet-700 transition-colors"
          >
            Ver caso
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button onClick={onVolver} className="hover:text-violet-600 transition-colors">←</button>
        <span className="text-gray-800 font-medium">Reportar caso</span>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reportar caso</h1>
        <p className="text-sm text-gray-500 mt-0.5">Registra un caso nuevo del que te enteraste en territorio</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-6 max-w-2xl">

        {/* Datos de la víctima */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Datos de la víctima</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Nombre completo <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => set("nombre", e.target.value)}
                placeholder="Nombre y apellidos"
                className={inputBase("nombre")}
              />
              {errores.nombre && <p className="text-xs text-red-500 mt-1">{errores.nombre}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Documento de identidad <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.docNumero}
                onChange={(e) => set("docNumero", e.target.value)}
                placeholder="N.º de documento"
                className={inputBase("docNumero")}
              />
              {errores.docNumero && <p className="text-xs text-red-500 mt-1">{errores.docNumero}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Edad <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={form.edad}
                onChange={(e) => set("edad", e.target.value)}
                className={inputBase("edad")}
              />
              {errores.edad && <p className="text-xs text-red-500 mt-1">{errores.edad}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                ¿Tiene hijos? <span className="text-red-400">*</span>
              </label>
              <div className="flex gap-3">
                {[{ val: true, label: "Sí" }, { val: false, label: "No" }].map(({ val, label }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => set("tieneHijos", val)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.tieneHijos === val
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {errores.tieneHijos && <p className="text-xs text-red-500 mt-1">{errores.tieneHijos}</p>}
            </div>
          </div>
        </div>

        {/* Ubicación */}
        <div className="border-t border-gray-100 pt-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Ubicación</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Departamento <span className="text-red-400">*</span>
              </label>
              <select
                value={form.departamento}
                onChange={(e) => set("departamento", e.target.value)}
                className={inputBase("departamento")}
              >
                <option value="">Selecciona un departamento...</option>
                {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errores.departamento && <p className="text-xs text-red-500 mt-1">{errores.departamento}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Municipio <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.municipio}
                onChange={(e) => set("municipio", e.target.value)}
                className={inputBase("municipio")}
              />
              {errores.municipio && <p className="text-xs text-red-500 mt-1">{errores.municipio}</p>}
            </div>
          </div>
        </div>

        {/* Hechos y riesgo */}
        <div className="border-t border-gray-100 pt-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">Hechos y riesgo</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Tipo de agresor <span className="text-red-400">*</span>
            </label>
            <ChipSelect opciones={TIPOS_AGRESOR} valor={form.agresor} onChange={(v) => set("agresor", v)} />
            {errores.agresor && <p className="text-xs text-red-500 mt-1">{errores.agresor}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Nivel de riesgo percibido <span className="text-red-400">*</span>
            </label>
            <ChipSelect opciones={NIVELES_RIESGO} valor={form.nivelRiesgoPercibido} onChange={(v) => set("nivelRiesgoPercibido", v)} />
            {errores.nivelRiesgoPercibido && <p className="text-xs text-red-500 mt-1">{errores.nivelRiesgoPercibido}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Denuncias anteriores</label>
            <input
              type="number"
              min={0}
              value={form.denunciasAnteriores}
              onChange={(e) => set("denunciasAnteriores", e.target.value)}
              placeholder="0"
              className={inputBase("denunciasAnteriores")}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Descripción de los hechos <span className="text-red-400">*</span>
            </label>
            <textarea
              rows={4}
              value={form.descripcionHechos}
              onChange={(e) => set("descripcionHechos", e.target.value)}
              placeholder="Describe brevemente lo que identificaste en territorio..."
              className={`${inputBase("descripcionHechos")} resize-none`}
            />
            {errores.descripcionHechos && <p className="text-xs text-red-500 mt-1">{errores.descripcionHechos}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 pt-5 flex justify-end">
          <button
            onClick={handleEnviar}
            className="bg-violet-600 text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-violet-700 transition-colors"
          >
            Reportar caso
          </button>
        </div>
      </div>
    </div>
  );
}
