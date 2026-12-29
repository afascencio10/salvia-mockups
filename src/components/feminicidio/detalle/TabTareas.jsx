// Tareas del caso, con el mismo diseño de la pestaña «Tareas» del Detalle del caso: secciones «Pendientes» y «Completadas»
// con una card por tarea (ícono, título, estado, descripción, responsable y botón «Gestionar»).
// Las tareas son las gestiones del caso: barreras de acceso, medidas de emergencia y acción simbólica. No tienen formulario
// propio: se actualizan desde el seguimiento. Q-08: cómo se modelan estas gestiones «con ciclo propio» sigue abierto.
// Al final, como consulta: la ruta de atención institucional (parte de esas gestiones) y la validación de la supervisión con
// las asignaciones del caso, que antes vivían en la trazabilidad.

import { useState } from "react";
import { Link } from "react-router-dom";
import { MODULOS_SEG, esVacio, fmtFecha, fmtFechaHora, tareasDelCaso } from "../../../data/feminicidio/logica.js";
import LecturaCampos from "../campos/LecturaCampos.jsx";
import { Aviso, Pastilla, Plegable } from "../ui.jsx";

const ESTADO_TAREA = {
  completada: "bg-green-100 text-green-700 border-green-200",
  pendiente: "bg-yellow-100 text-yellow-700 border-yellow-200",
  proceso: "bg-blue-100 text-blue-700 border-blue-200",
  alerta: "bg-red-100 text-red-700 border-red-200",
};

function Detalle({ detalle }) {
  if (detalle.tipo === "campos") return <LecturaCampos campos={detalle.campos} valores={detalle.valores} ocultarSinRespuesta />;
  return (
    <div className="space-y-2">
      {detalle.grupos.map((gr) => (
        <Plegable key={gr.id || gr.titulo} titulo={gr.titulo} resumen={`${gr.campos.filter((c) => !esVacio(detalle.valores[c.id])).length} de ${gr.campos.length} respondidas`}>
          <LecturaCampos campos={gr.campos} valores={detalle.valores} ocultarSinRespuesta />
        </Plegable>
      ))}
    </div>
  );
}

function CardTarea({ t, caso, puedeSeguir, motivoNoSigue }) {
  const [abierto, setAbierto] = useState(false);
  const hecha = t.completada;
  return (
    <li className={`border rounded-xl shadow-sm ${hecha ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`} data-tarea={t.tipo} data-completada={hecha}>
      <div className="px-4 py-3 flex items-start gap-3">
        <span className="text-base mt-0.5 flex-shrink-0" aria-hidden="true">{t.icono}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className={`font-medium text-sm ${hecha ? "text-gray-700" : "text-gray-800"}`}>{t.titulo}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ESTADO_TAREA[t.tono]}`}>{t.estado}</span>
          </div>
          {t.descripcion && <p className={`text-xs mb-1 ${hecha ? "text-gray-400" : "text-gray-500"}`}>{t.descripcion}</p>}
          {!hecha && <p className="text-xs text-gray-400">Agente de familiares{caso.asignacion ? ` · ${caso.asignacion.agenteNombre}` : ""}</p>}
          <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className="text-xs text-violet-600 hover:underline mt-1">{abierto ? "Ocultar el detalle" : "Ver el detalle"}</button>
        </div>
        {!hecha && (
          <Link to={`/feminicidio/casos/${caso.id}/seguimiento`} aria-disabled={!puedeSeguir} tabIndex={puedeSeguir ? undefined : -1}
            title={puedeSeguir ? "Se actualiza en el seguimiento" : motivoNoSigue} onClick={(e) => { if (!puedeSeguir) e.preventDefault(); }}
            className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors ${puedeSeguir ? "" : "opacity-40 cursor-not-allowed"}`}>
            Gestionar
          </Link>
        )}
      </div>
      {abierto && <div className="px-4 pb-4 pt-3 border-t border-gray-100"><Detalle detalle={t.detalle} /></div>}
    </li>
  );
}

function RutaDeAtencion({ caso }) {
  const ruta = caso.gestiones?.ruta || {};
  const grupos = MODULOS_SEG[1].grupos.filter((gr) => gr.campos?.some((c) => !esVacio(ruta[c.id])));
  if (!grupos.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Ruta de atención institucional</p>
      <p className="text-xs text-gray-500 mb-3">Entidades con las que la familia tiene o tuvo contacto, por sector (módulo 2 del seguimiento).</p>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-4 divide-y divide-gray-100">
        {grupos.map((gr) => {
          const [compuerta, ...resto] = gr.campos;
          const hayContacto = ruta[compuerta.id] === "Sí";
          return (
            <div key={gr.id || gr.titulo} className="grid sm:grid-cols-[13rem_1fr] gap-x-4 gap-y-1 py-2.5">
              <p className="text-sm font-medium text-gray-800">{gr.titulo}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {!hayContacto ? <span className="text-sm text-gray-400">Sin contacto</span> : resto.map((c) => {
                  const v = ruta[c.id];
                  if (esVacio(v)) return null;
                  return Array.isArray(v) ? v.map((x) => <Pastilla key={`${c.id}-${x}`} tono="violet">{x}</Pastilla>) : <span key={c.id} className="text-sm text-gray-700">{v}</span>;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Validacion({ caso }) {
  const historial = caso.validacion.historial;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Validación de la supervisión</p>
      {!historial.length ? <p className="text-sm text-gray-400">{caso.estado === "pendiente_validacion" ? "Pendiente de validación." : "Sin decisiones registradas."}</p> : (
        <ol className="space-y-3">
          {historial.map((h, i) => (
            <li key={i} className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
              <div className="flex items-center justify-between gap-2"><Pastilla tono={h.resultado === "validado" ? "emerald" : "rose"}>{h.resultado === "validado" ? "Validado" : "Devuelto"}</Pastilla><span className="text-xs text-gray-400">{fmtFechaHora(h.fecha)}</span></div>
              <p className="text-xs text-gray-400 mt-1.5">👤 {h.por.nombre}</p>
              {h.comentario && <p className="text-sm text-gray-700 mt-1">{h.comentario}</p>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Asignaciones({ caso }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Agentes de familiares asignados</p>
      {!caso.asignaciones.length ? <p className="text-sm text-gray-400">Todavía no se ha asignado a ningún agente.</p> : (
        <ol className="space-y-3">
          {caso.asignaciones.slice().reverse().map((a, i) => (
            <li key={i} className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-gray-800">{a.agenteNombre}</p>{!a.hasta ? <Pastilla tono="emerald">Agente actual</Pastilla> : <Pastilla tono="gray">Anterior</Pastilla>}</div>
              <p className="text-xs text-gray-400 mt-0.5">Desde {fmtFecha(a.desde)}{a.hasta ? ` hasta ${fmtFecha(a.hasta)}` : ""} · asignó {a.por}</p>
              {a.motivo && <p className="text-sm text-gray-600 mt-1">{a.motivo}</p>}
            </li>
          ))}
        </ol>
      )}
      <p className="text-[11px] text-gray-400 mt-3">Solo un agente de familiares tiene el caso a la vez; el historial de las reasignaciones se conserva.</p>
    </div>
  );
}

export default function TabTareas({ caso, onVerTimeline, puedeSeguir, motivoNoSigue }) {
  const { pendientes, completadas } = tareasDelCaso(caso);
  const hayTareas = pendientes.length + completadas.length > 0;

  return (
    <div className="space-y-6">
      <Aviso tono="gray">
        Las tareas se actualizan desde el <Link className="underline" to={`/feminicidio/casos/${caso.id}/seguimiento`}>seguimiento</Link> y aquí se ve su estado más reciente.
        Cada cambio queda en el <button onClick={onVerTimeline} className="underline">timeline</button>.
      </Aviso>

      {!hayTareas && <p className="py-6 text-center text-sm text-gray-400">Todavía no hay tareas. Aparecen cuando el seguimiento registra una barrera, una medida de emergencia o la acción simbólica.</p>}

      {hayTareas && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Pendientes <span className="text-yellow-600">({pendientes.length})</span>
          </p>
          {pendientes.length === 0
            ? <p className="text-sm text-gray-400">No hay tareas pendientes.</p>
            : <ul className="space-y-3">{pendientes.map((t) => <CardTarea key={t.id} t={t} caso={caso} puedeSeguir={puedeSeguir} motivoNoSigue={motivoNoSigue} />)}</ul>}
        </div>
      )}

      {completadas.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Completadas <span className="text-green-600">({completadas.length})</span>
          </p>
          <ul className="space-y-3">{completadas.map((t) => <CardTarea key={t.id} t={t} caso={caso} puedeSeguir={puedeSeguir} motivoNoSigue={motivoNoSigue} />)}</ul>
        </div>
      )}

      <RutaDeAtencion caso={caso} />
      <Validacion caso={caso} />
      <Asignaciones caso={caso} />
    </div>
  );
}
