// Trazabilidad del caso: todo lo que va pasando, quién lo hizo y cuándo. Tres vistas:
// línea de tiempo (cada evento con su antes → después), llamadas, y validación y asignaciones.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../../context/feminicidioCtx.js";
import { RESULTADOS_LLAMADA } from "../../../data/feminicidio/store.js";
import { fmtFecha, fmtFechaHora, hoyISO, seccionPorId, diasEntre } from "../../../data/feminicidio/logica.js";
import Cambios from "./Cambios.jsx";
import { Pastilla } from "../ui.jsx";
import { btnPrimario, inputBase } from "../estilos.js";

const CATEGORIAS = {
  entrada: { etiqueta: "Entrada", icono: "📥", color: "bg-sky-100 text-sky-700" },
  supervision: { etiqueta: "Supervisión", icono: "🛡️", color: "bg-indigo-100 text-indigo-700" },
  llamada: { etiqueta: "Llamadas", icono: "📞", color: "bg-emerald-100 text-emerald-700" },
  registro: { etiqueta: "Registro", icono: "📝", color: "bg-violet-100 text-violet-700" },
  seguimiento: { etiqueta: "Seguimiento", icono: "🔁", color: "bg-amber-100 text-amber-700" },
  gestion: { etiqueta: "Gestiones", icono: "🧭", color: "bg-teal-100 text-teal-700" },
  cierre: { etiqueta: "Cierre", icono: "🔒", color: "bg-gray-200 text-gray-700" },
  nota: { etiqueta: "Notas", icono: "💬", color: "bg-gray-100 text-gray-600" },
};

const ROL = { agente_integral: "Agente Integral", agente_familiares: "Agente de familiares", supervision: "Supervisión", sistema: "Sistema" };

function tituloDia(iso) {
  const d = diasEntre(iso.slice(0, 10), hoyISO());
  if (d === 0) return "Hoy";
  if (d === 1) return "Ayer";
  return fmtFecha(iso.slice(0, 10));
}

const duracion = (l) => {
  if (!l.fin) return "en curso";
  const m = Math.max(1, Math.round((new Date(l.fin) - new Date(l.inicio)) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};

/** Junta los eventos de gestión consecutivos de un mismo seguimiento (un cierre puede generar muchos). */
function agruparGestiones(items) {
  const out = [];
  for (const e of items) {
    const previo = out[out.length - 1];
    if (e.categoria !== "gestion") { out.push(e); continue; }
    if (previo?.grupo && previo.ref?.id === e.ref?.id && previo.llamadaId === e.llamadaId) previo.items.push(e);
    else out.push({ grupo: true, id: `g-${e.id}`, ref: e.ref, llamadaId: e.llamadaId, ts: e.ts, actor: e.actor, items: [e] });
  }
  return out.map((x) => (x.grupo && x.items.length === 1 ? x.items[0] : x));
}

function GrupoGestiones({ g, caso }) {
  const [abierto, setAbierto] = useState(false);
  const seg = caso.seguimientos.find((s) => s.id === g.ref?.id);
  const c = CATEGORIAS.gestion;
  return (
    <li className="ml-6 relative">
      <span className={`absolute -left-[2.35rem] top-0 w-7 h-7 rounded-full flex items-center justify-center text-sm ring-4 ring-white ${c.color}`} aria-hidden="true">{c.icono}</span>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <p className="text-sm font-semibold text-gray-900">Gestiones actualizadas{seg ? ` en el seguimiento ${seg.n}` : ""} · {g.items.length} cambios</p>
        <span className="text-xs text-gray-400">{new Date(g.ts).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
        <span className="text-xs text-gray-400">{g.actor?.nombre}</span>
        <button onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className="text-xs text-violet-600 hover:text-violet-800">{abierto ? "Ocultar el detalle" : "Ver el detalle"}</button>
        {seg && <Link to={`/feminicidio/casos/${caso.id}/seguimiento/${seg.id}`} className="text-xs text-violet-600 hover:underline">Ver seguimiento {seg.n}</Link>}
      </div>
      {abierto && (
        <ul className="mt-2 space-y-2.5 border-l-2 border-gray-100 pl-4">
          {g.items.map((e) => (
            <li key={e.id}>
              <p className="text-sm text-gray-800">{e.titulo}</p>
              {e.detalle && <p className="text-xs text-gray-500">{e.detalle}</p>}
              <Cambios cambios={e.cambios} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Linea({ caso, onIrASeccion, puedeNota }) {
  const { acciones } = useFem();
  const [cat, setCat] = useState("todas");
  const [llamada, setLlamada] = useState("");
  const [q, setQ] = useState("");
  const [recientes, setRecientes] = useState(true);
  const [nota, setNota] = useState("");

  const conteo = useMemo(() => {
    const c = { todas: caso.eventos.length };
    for (const e of caso.eventos) c[e.categoria] = (c[e.categoria] || 0) + 1;
    return c;
  }, [caso.eventos]);

  const eventos = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = caso.eventos.filter((e) => (cat === "todas" || e.categoria === cat) && (!llamada || e.llamadaId === llamada)
      && (!t || `${e.titulo} ${e.detalle || ""} ${e.actor?.nombre || ""}`.toLowerCase().includes(t)));
    return recientes ? l.slice().reverse() : l;
  }, [caso.eventos, cat, llamada, q, recientes]);

  const dias = useMemo(() => {
    const grupos = [];
    for (const e of eventos) {
      const dia = e.ts.slice(0, 10);
      const g = grupos[grupos.length - 1];
      if (g && g.dia === dia) g.items.push(e);
      else grupos.push({ dia, items: [e] });
    }
    return grupos;
  }, [eventos]);

  const enviarNota = () => { if (nota.trim()) { acciones.agregarNota(caso.id, nota.trim()); setNota(""); } };

  return (
    <div>
      {puedeNota && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-5">
          <label htmlFor="nota-caso" className="block text-xs font-semibold text-gray-500 mb-1.5">Agregar una nota a la trazabilidad</label>
          <div className="flex gap-2">
            <textarea id="nota-caso" value={nota} onChange={(e) => setNota(e.target.value)} rows={2} className={`${inputBase} flex-1`} placeholder="Hechos, acuerdos o pendientes que no son una respuesta del formulario" />
            <button onClick={enviarNota} disabled={!nota.trim()} className={`${btnPrimario} self-end`}>Agregar nota</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[["todas", "Todo"], ...Object.entries(CATEGORIAS).map(([id, c]) => [id, c.etiqueta])].filter(([id]) => id === "todas" || conteo[id]).map(([id, t]) => (
          <button key={id} onClick={() => setCat(id)} aria-pressed={cat === id}
            className={`px-3 py-1 rounded-full text-xs border transition-colors ${cat === id ? "bg-violet-600 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:border-violet-300"}`}>
            {t} <span className="opacity-70">{conteo[id] || 0}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <select value={llamada} onChange={(e) => setLlamada(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white" aria-label="Filtrar por llamada">
            <option value="">Todas las llamadas</option>
            {caso.llamadas.map((l) => <option key={l.id} value={l.id}>Llamada {l.n}</option>)}
          </select>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en la trazabilidad" className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 w-44" />
          <button onClick={() => setRecientes((r) => !r)} className="text-xs text-gray-500 hover:text-violet-700 whitespace-nowrap">{recientes ? "↓ Más recientes primero" : "↑ Más antiguos primero"}</button>
        </div>
      </div>

      {dias.length === 0 ? <p className="py-10 text-center text-sm text-gray-400">No hay eventos con estos filtros.</p> : (
        <div className="space-y-6">
          {dias.map((g) => (
            <section key={g.dia}>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">{tituloDia(g.dia)} <span className="font-normal normal-case text-gray-300">· {fmtFecha(g.dia)}</span></h3>
              <ol className="relative border-l border-gray-200 ml-3.5 space-y-4">
                {agruparGestiones(g.items).map((e) => {
                  if (e.grupo) return <GrupoGestiones key={e.id} g={e} caso={caso} />;
                  const c = CATEGORIAS[e.categoria] || CATEGORIAS.nota;
                  const sec = e.ref?.tipo === "seccion" ? seccionPorId(e.ref.id) : null;
                  const seg = e.ref?.tipo === "seguimiento" ? caso.seguimientos.find((s) => s.id === e.ref.id) : null;
                  return (
                    <li key={e.id} className="ml-6 relative">
                      <span className={`absolute -left-[2.35rem] top-0 w-7 h-7 rounded-full flex items-center justify-center text-sm ring-4 ring-white ${c.color}`} aria-hidden="true">{c.icono}</span>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <p className="text-sm font-semibold text-gray-900">{e.titulo}</p>
                        <span className="text-xs text-gray-400">{new Date(e.ts).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      {e.detalle && <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{e.detalle}</p>}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                        <span className="text-xs text-gray-400">{e.actor?.nombre}{e.actor?.rol ? ` · ${ROL[e.actor.rol] || e.actor.rol}` : ""}</span>
                        {e.llamadaId && <button onClick={() => setLlamada(e.llamadaId)} className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5 hover:bg-emerald-100">Llamada {Number(e.llamadaId.slice(-2))}</button>}
                        {sec && <button onClick={() => onIrASeccion(sec.id)} className="text-xs text-violet-600 hover:underline">Ir a la sección {sec.codigo}</button>}
                        {seg && <Link to={`/feminicidio/casos/${caso.id}/seguimiento/${seg.id}`} className="text-xs text-violet-600 hover:underline">Ver seguimiento {seg.n}</Link>}
                      </div>
                      <Cambios cambios={e.cambios} />
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function Llamadas({ caso, onIrASeccion }) {
  if (!caso.llamadas.length) return <p className="py-10 text-center text-sm text-gray-400">Todavía no hay llamadas registradas.</p>;
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-xl">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
          <tr>{["Llamada", "Fecha y hora", "Duración", "Resultado", "Con quién", "Secciones editadas", "Seguimiento"].map((h) => <th key={h} className="text-left font-semibold px-4 py-2.5">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {caso.llamadas.slice().reverse().map((l) => {
            const seg = l.seguimientoId ? caso.seguimientos.find((s) => s.id === l.seguimientoId) : null;
            const r = RESULTADOS_LLAMADA[l.resultado];
            return (
              <tr key={l.id} className="align-top">
                <td className="px-4 py-3 font-medium text-gray-900">{l.n}<span className="block text-[11px] font-normal text-gray-400">{l.canal}</span></td>
                <td className="px-4 py-3 text-gray-700">{fmtFechaHora(l.inicio)}<span className="block text-[11px] text-gray-400">{l.agenteNombre}</span></td>
                <td className="px-4 py-3 text-gray-700">{r.exito ? duracion(l) : "—"}</td>
                <td className="px-4 py-3"><Pastilla tono={r.exito ? "emerald" : "rose"}>{r.etiqueta}</Pastilla></td>
                <td className="px-4 py-3 text-gray-700">{l.interlocutor || "—"}</td>
                <td className="px-4 py-3">
                  {l.seccionesEditadas.length ? <div className="flex flex-wrap gap-1">{l.seccionesEditadas.map((id) => <button key={id} onClick={() => onIrASeccion(id)} className="text-xs bg-violet-50 text-violet-700 border border-violet-100 rounded px-1.5 py-0.5 hover:bg-violet-100" title={seccionPorId(id).titulo}>{seccionPorId(id).codigo}</button>)}</div> : <span className="text-gray-300">—</span>}
                </td>
                <td className="px-4 py-3">{seg ? <Link to={`/feminicidio/casos/${caso.id}/seguimiento/${seg.id}`} className="text-violet-600 hover:underline">Seguimiento {seg.n}{seg.estado === "borrador" ? " (borrador)" : ""}</Link> : <span className="text-gray-300">—</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Asignaciones({ caso }) {
  const historial = caso.validacion.historial;
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Validación de la supervisión</h3>
        {!historial.length ? <p className="text-sm text-gray-400">{caso.estado === "pendiente_validacion" ? "Pendiente de validación." : "Sin decisiones registradas."}</p> : (
          <ol className="space-y-3">
            {historial.map((h, i) => (
              <li key={i} className="border border-gray-200 rounded-lg px-3.5 py-2.5">
                <div className="flex items-center justify-between"><Pastilla tono={h.resultado === "validado" ? "emerald" : "rose"}>{h.resultado === "validado" ? "Validado" : "Devuelto"}</Pastilla><span className="text-xs text-gray-400">{fmtFechaHora(h.fecha)}</span></div>
                <p className="text-xs text-gray-500 mt-1.5">{h.por.nombre}</p>
                {h.comentario && <p className="text-sm text-gray-700 mt-1">{h.comentario}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Agentes de familiares asignados</h3>
        {!caso.asignaciones.length ? <p className="text-sm text-gray-400">Todavía no se ha asignado a ningún agente.</p> : (
          <ol className="space-y-3">
            {caso.asignaciones.slice().reverse().map((a, i) => (
              <li key={i} className="border border-gray-200 rounded-lg px-3.5 py-2.5">
                <div className="flex items-center justify-between"><p className="text-sm font-medium text-gray-900">{a.agenteNombre}</p>{!a.hasta ? <Pastilla tono="emerald">Agente actual</Pastilla> : <Pastilla tono="gray">Anterior</Pastilla>}</div>
                <p className="text-xs text-gray-400 mt-0.5">Desde {fmtFecha(a.desde)}{a.hasta ? ` hasta ${fmtFecha(a.hasta)}` : ""} · asignó {a.por}</p>
                {a.motivo && <p className="text-sm text-gray-600 mt-1">{a.motivo}</p>}
              </li>
            ))}
          </ol>
        )}
        <p className="text-[11px] text-gray-400 mt-3">Solo un agente de familiares tiene el caso a la vez; el historial de las reasignaciones se conserva.</p>
      </section>
    </div>
  );
}

export default function TabTrazabilidad({ caso, onIrASeccion, puedeNota }) {
  const [vista, setVista] = useState("linea");
  const v = (id, t, n) => (
    <button key={id} onClick={() => setVista(id)} aria-pressed={vista === id}
      className={`px-3.5 py-1.5 text-sm transition-colors ${vista === id ? "bg-violet-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>{t}{n !== undefined && <span className="ml-1.5 text-xs opacity-70">{n}</span>}</button>
  );
  return (
    <div>
      <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden mb-5" role="group" aria-label="Vista de la trazabilidad">
        {v("linea", "Línea de tiempo", caso.eventos.length)}{v("llamadas", "Llamadas", caso.llamadas.length)}{v("asignaciones", "Validación y asignaciones")}
      </div>
      {vista === "linea" && <Linea caso={caso} onIrASeccion={onIrASeccion} puedeNota={puedeNota} />}
      {vista === "llamadas" && <Llamadas caso={caso} onIrASeccion={onIrASeccion} />}
      {vista === "asignaciones" && <Asignaciones caso={caso} />}
    </div>
  );
}
