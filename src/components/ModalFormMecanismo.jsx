import { useState, useEffect } from "react";
import { DEPARTAMENTOS_SV } from "../data/entidadesData";
import { POBLACIONES_OPCIONES, DISCAPACIDADES_OPCIONES, crearFormMecanismoVacio } from "../data/formMecanismoData";

const inputBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

function Seccion({ titulo, subtitulo, children }) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-gray-900">{titulo}</h3>
        {subtitulo && <p className="text-xs text-gray-400 mt-0.5">{subtitulo}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Campo({ label, children, ancho = 1 }) {
  return (
    <div className={ancho === 2 ? "col-span-2" : "col-span-2 sm:col-span-1"}>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function SiNoToggle({ value, onChange }) {
  return (
    <div className="flex gap-2">
      {[{ v: "si", l: "Sí" }, { v: "no", l: "No" }].map(({ v, l }) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`px-4 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            value === v
              ? "bg-violet-600 text-white border-violet-600"
              : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function ChipGroup({ opciones, seleccion, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map(({ value, label }) => {
        const activo = seleccion.includes(value);
        return (
          <button
            key={value}
            type="button"
            onClick={() => onToggle(value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              activo
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
            }`}
          >
            {activo ? "✓ " : ""}{label}
          </button>
        );
      })}
    </div>
  );
}

export default function ModalFormMecanismo({ valorInicial, onGuardar, onCerrar }) {
  const [form, setForm] = useState(valorInicial ?? crearFormMecanismoVacio());

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const toggleEnLista = (campo, valor) => {
    setForm((f) => ({
      ...f,
      [campo]: f[campo].includes(valor) ? f[campo].filter((v) => v !== valor) : [...f[campo], valor],
    }));
  };

  const actualizarFilaEntidad = (idx, campo, valor) => {
    setForm((f) => ({
      ...f,
      entidadesConocenCaso: f.entidadesConocenCaso.map((row, i) => (i === idx ? { ...row, [campo]: valor } : row)),
    }));
  };
  const agregarFilaEntidad = () => setForm((f) => ({ ...f, entidadesConocenCaso: [...f.entidadesConocenCaso, { entidad: "", numeroProceso: "" }] }));
  const quitarFilaEntidad = (idx) => setForm((f) => ({ ...f, entidadesConocenCaso: f.entidadesConocenCaso.filter((_, i) => i !== idx) }));

  const textoInput = (campo, placeholder) => (
    <input type="text" value={form[campo]} onChange={(e) => set(campo, e.target.value)} placeholder={placeholder} className={inputBase} />
  );

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]" onClick={onCerrar} />
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl pointer-events-auto max-h-[92vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-8 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <div>
              <h2 className="text-base font-bold text-gray-900">Formulario del mecanismo articulador</h2>
              <p className="text-xs text-gray-400 mt-0.5">Formato de remisión — basado en el formato oficial de barreras</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-8 py-6 space-y-8">
            <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
              No es necesario llenar todos los campos si no tiene la información — entre más brinde, más fácil será identificar el caso y adelantar las gestiones.
            </p>

            <Seccion titulo="Información general de la remisión">
              <Campo label="Comité que remite">{textoInput("comiteQueRemite")}</Campo>
              <Campo label="Entidad a la que se remite">{textoInput("entidadQueRecibe")}</Campo>
              <Campo label="Nombre del/la secretario/a técnico/a">{textoInput("secretarioNombre")}</Campo>
              <Campo label="Datos de contacto del/la secretario/a técnico/a">{textoInput("secretarioContacto")}</Campo>
              <Campo label="Entidad que realiza la solicitud inicial">{textoInput("entidadSolicitudInicial")}</Campo>
              <Campo label="Delegado/a de la entidad que realiza la solicitud inicial">{textoInput("delegadoSolicitudInicial")}</Campo>
              <Campo label="Objetivo de la remisión" ancho={2}>
                <textarea rows={2} value={form.objetivoRemision} onChange={(e) => set("objetivoRemision", e.target.value)} className={`${inputBase} resize-none`} />
              </Campo>
            </Seccion>

            <Seccion titulo="Ubicación del hecho">
              <Campo label="Departamento">
                <select value={form.hechoDepartamento} onChange={(e) => set("hechoDepartamento", e.target.value)} className={inputBase}>
                  <option value="">Selecciona...</option>
                  {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Campo>
              <Campo label="Municipio">{textoInput("hechoMunicipio")}</Campo>
              <Campo label="Información adicional de ubicación" ancho={2}>{textoInput("hechoInfoAdicional")}</Campo>
            </Seccion>

            <Seccion titulo="Datos de la víctima">
              <Campo label="Nombres y apellidos">{textoInput("victimaNombre")}</Campo>
              <Campo label="Edad – Fecha de nacimiento">{textoInput("victimaEdadFechaNacimiento")}</Campo>
              <Campo label="Tipo y No. documento de identidad">{textoInput("victimaDocumento")}</Campo>
              <Campo label="Ubicación (dirección, municipio, departamento)">{textoInput("victimaUbicacion")}</Campo>
              <Campo label="Población objeto dentro del mecanismo">{textoInput("victimaPoblacionObjeto")}</Campo>
              <Campo label="Información adicional de contacto">{textoInput("victimaContactoAdicional")}</Campo>
              <Campo label="¿Víctima del conflicto armado?">
                <SiNoToggle value={form.victimaConflictoArmado} onChange={(v) => set("victimaConflictoArmado", v)} />
              </Campo>
              <Campo label="Nombre y contacto del representante legal (teléfono, dirección, municipio, departamento)" ancho={2}>
                {textoInput("victimaRepresentanteLegal")}
              </Campo>

              <Campo label="¿La víctima pertenece a alguna población?" ancho={2}>
                <SiNoToggle value={form.perteneceGrupoPoblacional} onChange={(v) => set("perteneceGrupoPoblacional", v)} />
              </Campo>
              {form.perteneceGrupoPoblacional === "si" && (
                <>
                  <Campo label="¿Cuál(es)?" ancho={2}>
                    <ChipGroup opciones={POBLACIONES_OPCIONES} seleccion={form.poblaciones} onToggle={(v) => toggleEnLista("poblaciones", v)} />
                  </Campo>
                  {form.poblaciones.includes("indigena") && (
                    <Campo label="Pueblo / comunidad indígena">{textoInput("indigenaPuebloComunidad")}</Campo>
                  )}
                  <Campo label="¿Requiere interpretación lingüística?">
                    <SiNoToggle value={form.requiereInterpretacion} onChange={(v) => set("requiereInterpretacion", v)} />
                  </Campo>
                  {form.requiereInterpretacion === "si" && (
                    <Campo label="Indique la lengua">{textoInput("interpretacionIdioma")}</Campo>
                  )}
                </>
              )}

              <Campo label="¿La víctima es una persona con alguna discapacidad?" ancho={2}>
                <SiNoToggle value={form.tieneDiscapacidad} onChange={(v) => set("tieneDiscapacidad", v)} />
              </Campo>
              {form.tieneDiscapacidad === "si" && (
                <>
                  <Campo label="¿Cuál(es)?" ancho={2}>
                    <ChipGroup opciones={DISCAPACIDADES_OPCIONES} seleccion={form.discapacidades} onToggle={(v) => toggleEnLista("discapacidades", v)} />
                  </Campo>
                  <Campo label="¿Requiere ajustes razonables?">
                    <SiNoToggle value={form.requiereAjustesRazonables} onChange={(v) => set("requiereAjustesRazonables", v)} />
                  </Campo>
                  {form.requiereAjustesRazonables === "si" && (
                    <Campo label="Especifique">{textoInput("ajustesRazonablesEspecifique")}</Campo>
                  )}
                </>
              )}
            </Seccion>

            <Seccion
              titulo="Datos de niños, niñas o adolescentes en riesgo"
              subtitulo="Solo si el NNA no es la misma víctima — ej. una mujer víctima de VBG y su hijo/a en riesgo"
            >
              <Campo label="¿Aplica esta sección?" ancho={2}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.aplicaNNA} onChange={(e) => set("aplicaNNA", e.target.checked)} className="rounded accent-violet-600" />
                  <span className="text-sm text-gray-700">Hay un NNA en riesgo distinto de la víctima principal</span>
                </label>
              </Campo>
              {form.aplicaNNA && (
                <>
                  <Campo label="Nombres y apellidos">{textoInput("nnaNombre")}</Campo>
                  <Campo label="Edad – Fecha de nacimiento">{textoInput("nnaEdadFechaNacimiento")}</Campo>
                  <Campo label="Tipo y número de documento de identidad">{textoInput("nnaDocumento")}</Campo>
                  <Campo label="Ubicación (dirección, municipio, departamento)">{textoInput("nnaUbicacion")}</Campo>
                  <Campo label="Nombres y apellidos del representante legal">{textoInput("nnaRepresentanteLegal")}</Campo>
                  <Campo label="Datos de contacto del representante legal">{textoInput("nnaContactoRepresentante")}</Campo>
                </>
              )}
            </Seccion>

            <Seccion titulo="Entidades que conocen el caso – No. proceso" subtitulo="Incluye todos los números de proceso sobre los que se tenga conocimiento">
              <div className="col-span-2 space-y-2">
                {form.entidadesConocenCaso.map((fila, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <input
                      type="text"
                      value={fila.entidad}
                      onChange={(e) => actualizarFilaEntidad(idx, "entidad", e.target.value)}
                      placeholder="Ej. ICBF, Fiscalía..."
                      className={inputBase}
                    />
                    <input
                      type="text"
                      value={fila.numeroProceso}
                      onChange={(e) => actualizarFilaEntidad(idx, "numeroProceso", e.target.value)}
                      placeholder="No. de proceso"
                      className={inputBase}
                    />
                    {form.entidadesConocenCaso.length > 1 && (
                      <button type="button" onClick={() => quitarFilaEntidad(idx)} className="text-xs text-red-500 hover:underline px-2 py-2 flex-shrink-0">
                        Quitar
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={agregarFilaEntidad} className="text-xs font-medium text-violet-700 hover:underline">
                  + Agregar entidad
                </button>
              </div>
            </Seccion>

            <Seccion titulo="Información detallada de esta remisión">
              <Campo label="Detalle" ancho={2}>
                <textarea
                  rows={6}
                  value={form.informacionDetallada}
                  onChange={(e) => set("informacionDetallada", e.target.value)}
                  placeholder="Describe el estado del caso, gestiones realizadas y lo que se solicita al mecanismo en esta remisión..."
                  className={`${inputBase} resize-none`}
                />
              </Campo>
            </Seccion>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-8 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
              Cancelar
            </button>
            <button onClick={() => onGuardar(form)} className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium">
              Guardar formulario
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
