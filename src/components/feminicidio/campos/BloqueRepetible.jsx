// Bloque repetible: huérfanas/os, dependientes, vocería, barreras y medidas de emergencia.
// Edición: agregar y quitar ítems. Lectura: una tarjeta por ítem.

import { useState } from "react";
import { uid } from "../../../data/feminicidio/store.js";
import { RejillaCampos } from "./CampoFormulario.jsx";
import { aplicarCambio } from "./utilCampos.js";
import LecturaCampos from "./LecturaCampos.jsx";
import { Pastilla } from "../ui.jsx";
import { btnSecundario } from "../estilos.js";
import { formatearValor } from "../../../data/feminicidio/logica.js";

function tituloItem(def, item, i) {
  const base = `${def.etiqueta} ${i + 1}`;
  const claves = def.resumen || (def.campoTitulo ? [def.campoTitulo] : []);
  const partes = claves.map((k) => formatearValor(null, item[k])).filter(Boolean);
  return { base, resto: partes.join(" · ") };
}

/**
 * `marcar(item)`: texto opcional para la ficha del ítem (por ejemplo «Nueva en este seguimiento»).
 * `noQuitar(item)`: true si el ítem no se puede quitar (ya hace parte del historial del caso).
 */
export function BloqueEditable({ def, items, onCambio, max = Infinity, errores = {}, aviso, globales, ctxAuto, soloLectura = false, idPrefijo = "", marcar, noQuitar }) {
  const [cerrados, setCerrados] = useState({});
  const puedeAgregar = items.length < max && !soloLectura;

  const agregar = () => onCambio([...items, { _id: uid("it") }]);
  const quitar = (i) => {
    if (window.confirm(`¿Quitar ${def.etiqueta.toLowerCase()} ${i + 1}?`)) onCambio(items.filter((_, k) => k !== i));
  };
  const cambiar = (i, id, v) => onCambio(items.map((it, k) => (k === i ? aplicarCambio(def.campos, it, id, v) : it)));

  return (
    <div className="space-y-3">
      {def.ayuda && <p className="text-xs text-gray-500">{def.ayuda}</p>}
      {items.length === 0 && (
        <div className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg px-4 py-6 text-center">
          Todavía no hay {def.etiqueta.toLowerCase()}s registradas.
        </div>
      )}
      {items.map((it, i) => {
        const t = tituloItem(def, it, i);
        const abierto = !cerrados[it._id];
        const e = errores[i] || {};
        const nErr = Object.keys(e).length;
        return (
          <div key={it._id || i} className={`border rounded-xl ${nErr ? "border-rose-200" : "border-gray-200"} bg-gray-50/40`}>
            <div className="flex items-center gap-2 px-4 py-2.5">
              <button type="button" onClick={() => setCerrados((c) => ({ ...c, [it._id]: abierto }))} className="flex-1 flex items-center gap-2 text-left" aria-expanded={abierto}>
                <span className="text-gray-400 text-xs w-3">{abierto ? "▾" : "▸"}</span>
                <span className="text-sm font-semibold text-gray-800">{t.base}</span>
                {t.resto && <span className="text-sm text-gray-500 truncate">{t.resto}</span>}
                {marcar?.(it) && <Pastilla tono="sky">{marcar(it)}</Pastilla>}
                {nErr > 0 && <Pastilla tono="rose">{nErr} por completar</Pastilla>}
              </button>
              {!soloLectura && (noQuitar?.(it)
                ? <span className="text-[11px] text-gray-400 px-2" title="Ya hace parte del historial del caso: se actualiza su estado, no se borra">Se conserva</span>
                : <button type="button" onClick={() => quitar(i)} className="text-xs text-gray-400 hover:text-rose-600 px-2 py-1">Quitar</button>)}
            </div>
            {abierto && (
              <div className="px-4 pb-4 pt-1">
                <RejillaCampos campos={def.campos} valores={it} onCambio={(id, v) => cambiar(i, id, v)} errores={e} globales={globales} ctxAuto={ctxAuto} idPrefijo={`${idPrefijo}${i}-`} />
              </div>
            )}
          </div>
        );
      })}
      {aviso && <p className="text-xs text-rose-600" role="alert">{aviso}</p>}
      {!soloLectura && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={agregar} disabled={!puedeAgregar} className={btnSecundario}>
            + {def.boton || `Agregar ${def.etiqueta.toLowerCase()}`}
          </button>
          {max !== Infinity && <span className="text-xs text-gray-400">{items.length} de {max} permitidos</span>}
        </div>
      )}
    </div>
  );
}

export function BloqueLectura({ def, items, globales, ctxAuto }) {
  if (!items.length) return <p className="text-sm text-gray-400">Sin {def.etiqueta.toLowerCase()}s registradas.</p>;
  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const t = tituloItem(def, it, i);
        return (
          <div key={it._id || i} className="border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/40">
            <p className="text-sm font-semibold text-gray-800 mb-2.5">{t.base}{t.resto && <span className="font-normal text-gray-500"> · {t.resto}</span>}</p>
            <LecturaCampos campos={def.campos} valores={it} globales={globales} ctxAuto={ctxAuto} />
          </div>
        );
      })}
    </div>
  );
}
