// Vista de solo lectura de las respuestas de un conjunto de campos (secciones del registro y seguimientos).

import { campoVisible, formatearValor, valorAuto, esVacio } from "../../../data/feminicidio/logica.js";
import { Pastilla } from "../ui.jsx";

export default function LecturaCampos({ campos, valores, globales = {}, ctxAuto = {}, ocultarSinRespuesta = false, columnas = 2 }) {
  const visibles = campos.filter((c) => campoVisible(c, valores) && c.tipo !== "info");
  const filas = ocultarSinRespuesta ? visibles.filter((c) => !esVacio(c.tipo === "auto" ? valorAuto(c, valores, globales, ctxAuto) : valores[c.id])) : visibles;
  if (!filas.length) return <p className="text-sm text-gray-400">Sin respuestas todavía.</p>;
  return (
    <dl className={`grid gap-x-8 gap-y-3.5 ${columnas === 2 ? "md:grid-cols-2" : ""}`}>
      {filas.map((c) => {
        const crudo = c.tipo === "auto" ? valorAuto(c, valores, globales, ctxAuto) : valores[c.id];
        const vacio = esVacio(crudo);
        const ancho = c.largo || c.tipo === "multiple" ? "md:col-span-2" : "";
        return (
          <div key={c.id} className={ancho}>
            <dt className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide leading-snug">
              {c.codigo && <><span className="text-violet-400">{c.codigo}</span>{" "}</>}{c.label}
              {c.requerido && vacio && <span className="ml-1 normal-case text-rose-500 font-medium">· obligatorio</span>}
            </dt>
            <dd className="text-sm text-gray-800 mt-0.5 break-words">
              {vacio ? <span className="text-gray-300">Sin respuesta</span>
                : Array.isArray(crudo) ? <span className="flex flex-wrap gap-1.5 mt-1">{crudo.map((x) => <Pastilla key={x} tono="violet">{x}</Pastilla>)}</span>
                : c.largo ? <span className="whitespace-pre-wrap">{formatearValor(c, crudo)}</span>
                : formatearValor(c, crudo)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

