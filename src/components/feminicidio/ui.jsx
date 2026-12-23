// Piezas visuales compartidas por las pantallas del módulo de feminicidio.

import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { ROLES_FEM, PERSONAS_FEM } from "../../data/feminicidio/personas.js";
import { ESTADOS_CASO } from "../../data/feminicidio/logica.js";
import { SIDEBAR_A_FEM, FEM_A_SIDEBAR } from "./rolesSidebar.js";


const TONOS = {
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  gray: "bg-gray-100 text-gray-600 border-gray-200",
};

export function Pastilla({ tono = "gray", children, className = "", title }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${TONOS[tono]} ${className}`}>
      {children}
    </span>
  );
}

export function BadgeEstadoFem({ estado }) {
  const e = ESTADOS_CASO[estado];
  if (!e) return null;
  return <Pastilla tono={e.tono}>{e.etiqueta}</Pastilla>;
}

export function BadgePrioridad({ prioridad }) {
  if (prioridad !== "alta") return null;
  return <Pastilla tono="rose" title="Hay riesgo inmediato para la familia">● Prioridad alta</Pastilla>;
}

export function Alertas({ alertas, max = 3 }) {
  if (!alertas.length) return <span className="text-xs text-gray-300">Sin alertas</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {alertas.slice(0, max).map((a) => <Pastilla key={a.id} tono={a.tono}>{a.texto}</Pastilla>)}
      {alertas.length > max && <Pastilla tono="gray" title={alertas.slice(max).map((a) => a.texto).join(" · ")}>+{alertas.length - max}</Pastilla>}
    </div>
  );
}

export function Avatar({ nombre = "?", tono = "violet", tamano = "w-8 h-8 text-xs" }) {
  const ini = nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const colores = { violet: "bg-violet-100 text-violet-700", teal: "bg-teal-100 text-teal-700", amber: "bg-amber-100 text-amber-700", gray: "bg-gray-100 text-gray-600" };
  return <div className={`${tamano} rounded-full flex items-center justify-center font-bold flex-shrink-0 ${colores[tono]}`}>{ini}</div>;
}

export function Encabezado({ titulo, subtitulo, acciones, migas }) {
  return (
    <div className="mb-5">
      {migas && (
        <nav className="text-xs text-gray-400 mb-2 flex items-center gap-1.5">
          {migas.map((m, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {m.to ? <Link to={m.to} className="hover:text-violet-600">{m.texto}</Link> : <span className="text-gray-600">{m.texto}</span>}
              {i < migas.length - 1 && <span>/</span>}
            </span>
          ))}
        </nav>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{titulo}</h1>
          {subtitulo && <p className="text-sm text-gray-500 mt-0.5 max-w-3xl">{subtitulo}</p>}
        </div>
        {acciones && <div className="flex items-center gap-2 flex-shrink-0">{acciones}</div>}
      </div>
    </div>
  );
}

export function Tarjeta({ titulo, descripcion, acciones, children, className = "", cuerpoClase = "p-5" }) {
  return (
    <section className={`bg-white border border-gray-200 rounded-xl shadow-sm ${className}`}>
      {(titulo || acciones) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-gray-100">
          <div>
            {titulo && <h2 className="text-sm font-semibold text-gray-900">{titulo}</h2>}
            {descripcion && <p className="text-xs text-gray-500 mt-0.5">{descripcion}</p>}
          </div>
          {acciones}
        </header>
      )}
      <div className={cuerpoClase}>{children}</div>
    </section>
  );
}

export function Modal({ titulo, subtitulo, onCerrar, children, pie, ancho = "max-w-lg" }) {
  useEffect(() => {
    const f = (e) => e.key === "Escape" && onCerrar?.();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onCerrar]);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onCerrar?.()}>
      <div role="dialog" aria-modal="true" aria-label={titulo} className={`bg-white rounded-2xl shadow-xl w-full ${ancho} max-h-[90vh] flex flex-col`}>
        <div className="px-6 pt-5 pb-3 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>
          {subtitulo && <p className="text-sm text-gray-500 mt-0.5">{subtitulo}</p>}
        </div>
        <div className="px-6 pb-4 overflow-y-auto flex-1">{children}</div>
        {pie && <div className="px-6 py-4 border-t border-gray-100 flex gap-2 justify-end flex-shrink-0">{pie}</div>}
      </div>
    </div>
  );
}

export function Aviso({ tono = "amber", titulo, children, className = "" }) {
  const t = {
    amber: "bg-amber-50 border-amber-200 text-amber-900",
    rose: "bg-rose-50 border-rose-200 text-rose-900",
    sky: "bg-sky-50 border-sky-200 text-sky-900",
    violet: "bg-violet-50 border-violet-200 text-violet-900",
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-900",
    gray: "bg-gray-50 border-gray-200 text-gray-700",
  };
  return (
    <div className={`border rounded-lg px-4 py-3 text-sm ${t[tono]} ${className}`}>
      {titulo && <p className="font-semibold mb-0.5">{titulo}</p>}
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

/** Dato en lectura: etiqueta pequeña y valor. */
export function Dato({ etiqueta, children, className = "" }) {
  return (
    <div className={className}>
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{etiqueta}</p>
      <div className="text-sm text-gray-800 mt-0.5 break-words">{children || <span className="text-gray-300">—</span>}</div>
    </div>
  );
}


/** Barra del prototipo: elegir con qué rol y persona se prueba el flujo. Se sincroniza con el filtro de rol del sidebar. */
export function BarraPrototipo() {
  const { persona, rol, acciones } = useFem();
  const ctx = useOutletContext() || {};
  const { rolFiltro, setRolFiltro } = ctx;

  useEffect(() => {
    const r = SIDEBAR_A_FEM[rolFiltro];
    if (r && r !== rol) acciones.cambiarPersona(r, PERSONAS_FEM[r][0].id);
    // Solo reacciona al cambio del filtro del sidebar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolFiltro]);

  const cambiarRol = (r) => {
    acciones.cambiarPersona(r, PERSONAS_FEM[r][0].id);
    setRolFiltro?.(FEM_A_SIDEBAR[r]);
  };

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 bg-white border border-dashed border-violet-200 rounded-xl px-4 py-2.5">
      <span className="text-[10px] font-bold uppercase tracking-wider text-violet-500">Prototipo</span>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Actuar como</span>
        <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
          {Object.values(ROLES_FEM).map((r) => (
            <button
              key={r.id}
              onClick={() => cambiarRol(r.id)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${rol === r.id ? "bg-violet-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >{r.corto}</button>
          ))}
        </div>
      </div>
      {PERSONAS_FEM[rol].length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Persona</span>
          <select
            value={persona.id}
            onChange={(e) => acciones.cambiarPersona(rol, e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-violet-400"
          >
            {PERSONAS_FEM[rol].map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
      )}
      {PERSONAS_FEM[rol].length === 1 && <span className="text-xs text-gray-600">{persona.nombre}</span>}
      <button
        onClick={() => { if (window.confirm("Se borran los cambios de esta sesión y vuelven los datos de ejemplo. ¿Continuar?")) acciones.restaurar(); }}
        className="ml-auto text-xs text-gray-400 hover:text-violet-600 transition-colors"
      >Restaurar datos de ejemplo</button>
    </div>
  );
}

/** Bloque que se despliega y se contrae (acción simbólica, ruta de atención). */
export function Plegable({ titulo, resumen, abiertoInicial = false, children }) {
  const [abierto, setAbierto] = useState(abiertoInicial);
  return (
    <div className="border border-gray-200 rounded-xl">
      <button type="button" data-plegable onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className="w-full flex items-center gap-2 px-4 py-3 text-left">
        <span className="text-gray-400 text-xs w-3">{abierto ? "▾" : "▸"}</span>
        <span className="flex-1 text-sm font-semibold text-gray-800">{titulo}</span>
        {resumen && <span className="text-xs text-gray-400">{resumen}</span>}
      </button>
      {abierto && <div className="px-4 pb-4 pt-1 border-t border-gray-100"><div className="pt-4">{children}</div></div>}
    </div>
  );
}
