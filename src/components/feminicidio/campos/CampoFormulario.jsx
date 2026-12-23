// Campo editable del módulo de feminicidio. Cubre los tipos del esquema: text (largo), number, date, time,
// single (fichas o lista), dropdown, multiple (con opciones exclusivas y grupos) y auto (calculado por el sistema).

import { opcionesDe, valorAuto, campoVisible } from "../../../data/feminicidio/logica.js";
import { inputBase } from "../estilos.js";
import { usaFichas, anchoCampo } from "./utilCampos.js";

const chipActivo = "bg-violet-600 text-white border-violet-600";
const chipInactivo = "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-700";


function Etiqueta({ campo, id }) {
  return (
    <div className="mb-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {campo.codigo && <><span className="text-[10px] font-semibold text-violet-500 bg-violet-50 border border-violet-100 rounded px-1 py-0.5 align-middle">{campo.codigo}</span>{" "}</>}
        {campo.label}
        {campo.requerido && <span className="text-rose-500 ml-0.5" title="Obligatorio">*</span>}
        {campo.agregado && <span className="ml-1.5 text-[10px] font-medium text-amber-600" title="Pregunta añadida en el prototipo: no está en la hoja de especificación">añadida</span>}
      </label>
      {campo.ayuda && <p className="text-xs text-gray-400 mt-0.5 leading-snug">{campo.ayuda}</p>}
    </div>
  );
}

export default function CampoFormulario({ campo, valor, onChange, error, valores = {}, globales = {}, ctxAuto = {}, disabled = false, idPrefijo = "" }) {
  const id = `${idPrefijo}${campo.id}`;
  const opciones = campo.tipo === "single" || campo.tipo === "dropdown" || campo.tipo === "multiple" ? opcionesDe(campo, valores) : [];
  const borde = error ? "border-rose-300 focus:ring-rose-300" : "";

  let control = null;
  switch (campo.tipo) {
    case "auto": {
      const v = valorAuto(campo, valores, globales, ctxAuto);
      control = (
        <div className="flex items-center gap-2 text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700">
          <span className="flex-1">{v || <span className="text-gray-400">Se calcula con las demás respuestas</span>}</span>
          <span className="text-[10px] uppercase tracking-wide text-gray-400">Automático</span>
        </div>
      );
      break;
    }
    case "text":
      control = campo.largo ? (
        <textarea id={id} rows={3} value={valor ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde} resize-y`} />
      ) : (
        <input id={id} type="text" value={valor ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde}`} />
      );
      break;
    case "number":
      control = <input id={id} type="number" min="0" value={valor ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} className={`${inputBase} ${borde}`} />;
      break;
    case "date":
      control = <input id={id} type="date" value={valor ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde}`} />;
      break;
    case "time":
      control = <input id={id} type="time" value={valor ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde}`} />;
      break;
    case "dropdown":
      control = (
        <select id={id} value={valor ?? ""} disabled={disabled || (!opciones.length)} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde}`}>
          <option value="">{campo.depende && !opciones.length ? "Primero elija el departamento" : "Seleccione…"}</option>
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case "single":
      if (usaFichas(opciones)) {
        control = (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={campo.label}>
            {opciones.map((o) => (
              <button key={o} type="button" role="radio" aria-checked={valor === o} disabled={disabled}
                onClick={() => onChange(valor === o ? "" : o)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors disabled:opacity-60 ${valor === o ? chipActivo : chipInactivo}`}>{o}</button>
            ))}
          </div>
        );
      } else {
        control = (
          <select id={id} value={valor ?? ""} disabled={disabled || !opciones.length} onChange={(e) => onChange(e.target.value)} className={`${inputBase} ${borde}`}>
            <option value="">{campo.opcionesDinamicas && !opciones.length ? "Primero elija la opción anterior" : "Seleccione…"}</option>
            {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        );
      }
      break;
    case "multiple": {
      const actual = Array.isArray(valor) ? valor : [];
      const excl = campo.exclusivas || [];
      const alternar = (op) => {
        let nuevo;
        if (actual.includes(op)) nuevo = actual.filter((x) => x !== op);
        else if (excl.includes(op)) nuevo = [op];
        else nuevo = [...actual.filter((x) => !excl.includes(x)), op];
        onChange(nuevo);
      };
      const ficha = (o) => (
        <button key={o} type="button" aria-pressed={actual.includes(o)} disabled={disabled} onClick={() => alternar(o)}
          className={`px-3 py-1.5 rounded-full text-sm border text-left transition-colors disabled:opacity-60 ${actual.includes(o) ? chipActivo : chipInactivo}`}>{o}</button>
      );
      control = campo.opcionesAgrupadas ? (
        <div className="space-y-3">
          {campo.opcionesAgrupadas.map((g) => (
            <div key={g.grupo}>
              <p className="text-xs font-semibold text-gray-500 mb-1.5">{g.grupo}</p>
              <div className="flex flex-wrap gap-2">{g.opciones.map(ficha)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label={campo.label}>
          {opciones.length ? opciones.map(ficha) : <p className="text-xs text-gray-400">Primero elija la opción anterior.</p>}
        </div>
      );
      break;
    }
    default:
      control = null;
  }

  return (
    <div>
      <Etiqueta campo={campo} id={id} />
      {campo.recordatorio && (
        <div className="mb-2 text-xs text-violet-800 bg-violet-50 border border-violet-100 rounded-lg px-3 py-2 leading-snug">
          <span className="font-semibold">Recordatorio para el agente: </span>{campo.recordatorio}
        </div>
      )}
      {control}
      {error && <p className="text-xs text-rose-600 mt-1" role="alert">{error}</p>}
    </div>
  );
}

/** Rejilla de campos con sus condiciones aplicadas. `onCambio(id, valor)` recibe cada cambio. */
export function RejillaCampos({ campos, valores, onCambio, errores = {}, globales = {}, ctxAuto = {}, idPrefijo = "", deshabilitados = [] }) {
  return (
    <div className="grid md:grid-cols-2 gap-x-5 gap-y-4">
      {campos.filter((c) => campoVisible(c, valores)).map((c) => {
        const ops = ["single", "dropdown", "multiple"].includes(c.tipo) ? opcionesDe(c, valores) : [];
        return (
          <div key={c.id} data-campo={c.id} className={anchoCampo(c, ops)}>
            <CampoFormulario campo={c} valor={valores[c.id]} onChange={(v) => onCambio(c.id, v)} error={errores[c.id]} valores={valores} globales={globales} ctxAuto={ctxAuto} idPrefijo={idPrefijo} disabled={deshabilitados.includes(c.id)} />
          </div>
        );
      })}
    </div>
  );
}

