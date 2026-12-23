// Registro del caso: las 13 secciones del formulario lineal y acumulativo (módulos 0 a 5).
// Cada sección se ve en lectura; el agente asignado la edita en modo edición, que solo existe durante una llamada.
// Cada guardado queda en la trazabilidad con el antes y el después (N-04).

import { useMemo, useState } from "react";
import { useFem } from "../../../context/feminicidioCtx.js";
import { MODULOS_REGISTRO } from "../../../data/feminicidio/registroSchema.js";
import {
  SECCIONES, bloquesInicialesSeccion, camposDeSeccion, estadoSeccion, fmtFechaHora, hace, maxBloque,
  progresoRegistro, seccionBloqueada, validarSeccion, valoresInicialesSeccion,
} from "../../../data/feminicidio/logica.js";
import { RejillaCampos } from "../campos/CampoFormulario.jsx";
import { aplicarCambio } from "../campos/utilCampos.js";
import { BloqueEditable, BloqueLectura } from "../campos/BloqueRepetible.jsx";
import LecturaCampos from "../campos/LecturaCampos.jsx";
import Cambios from "./Cambios.jsx";
import { Aviso, Modal, Pastilla } from "../ui.jsx";
import { btnPrimario, btnSecundario, btnPeligro } from "../estilos.js";

const ICONO = {
  completa: <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 text-[10px] flex items-center justify-center flex-shrink-0">✓</span>,
  preguardada: <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-700 text-[10px] flex items-center justify-center flex-shrink-0" title="Preguardada">●</span>,
  sin_iniciar: <span className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0" />,
  bloqueada: <span className="w-4 h-4 text-gray-300 text-[11px] flex items-center justify-center flex-shrink-0" title="Bloqueada">🔒</span>,
};

const ETIQUETA_ESTADO = { completa: "Completa", preguardada: "Preguardada", sin_iniciar: "Sin iniciar" };
const TONO_ESTADO = { completa: "emerald", preguardada: "amber", sin_iniciar: "gray" };

/* ───────────────────────── Editor de una sección ───────────────────────── */

function EditorSeccion({ caso, sec, onCancelar, onGuardado }) {
  const { acciones, yaRegistrada } = useFem();
  const [local, setLocal] = useState(() => valoresInicialesSeccion(caso, sec));
  const [bloques, setBloques] = useState(() => bloquesInicialesSeccion(caso, sec));
  const [intento, setIntento] = useState(false);
  const [confirmarCierre, setConfirmarCierre] = useState(false);

  const campos = camposDeSeccion(sec);
  const merged = useMemo(() => ({ ...caso.registro.valores, ...local }), [caso.registro.valores, local]);
  const validacion = useMemo(() => validarSeccion(sec, merged, bloques), [sec, merged, bloques]);
  const ctxAuto = useMemo(() => ({ casoId: caso.id, fechaApertura: caso.creadoEn.slice(0, 10), yaRegistrada: (d) => yaRegistrada(d, caso.id) }), [caso.id, caso.creadoEn, yaRegistrada]);

  const cambiar = (id, v) => setLocal((s) => aplicarCambio(campos, s, id, v));

  const guardar = (completa) => {
    acciones.guardarSeccion(caso.id, sec.id, local, bloques, completa);
    onGuardado(completa);
  };
  const intentarGuardar = () => {
    setIntento(true);
    if (!validacion.valida) {
      document.getElementById("errores-seccion")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (sec.id === "m0_2" && merged.m0_2_autoriza === "No") { setConfirmarCierre(true); return; }
    guardar(true);
  };

  const errores = intento ? validacion.errores : {};
  const itemsError = intento ? validacion.itemsError : {};

  return (
    <div className="space-y-5">
      {intento && !validacion.valida && (
        <div id="errores-seccion"><Aviso tono="rose" titulo={`Faltan ${validacion.faltantes} dato(s) para guardar la sección`}>Complételos o use «Preguardar» para seguir luego en la misma llamada.</Aviso></div>
      )}
      {campos.length > 0 && <RejillaCampos campos={campos} valores={merged} onCambio={cambiar} errores={errores} globales={merged} ctxAuto={ctxAuto} idPrefijo={`${sec.id}-`} />}
      {sec.bloque && (
        <div>
          {campos.length > 0 && <hr className="border-gray-100 mb-5" />}
          <p className="text-sm font-semibold text-gray-900 mb-2">{sec.bloque.etiqueta}s</p>
          <BloqueEditable def={sec.bloque} items={bloques} onCambio={setBloques} max={maxBloque(sec, merged)} errores={itemsError}
            aviso={intento ? validacion.avisoBloque : null} globales={merged} ctxAuto={ctxAuto} idPrefijo={`${sec.id}-b-`} />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
        <button onClick={onCancelar} className={btnSecundario}>Cancelar edición</button>
        <div className="flex items-center gap-2">
          <button onClick={() => guardar(false)} className={btnSecundario}>Preguardar</button>
          <button onClick={intentarGuardar} className={btnPrimario}>Guardar sección</button>
        </div>
      </div>

      {confirmarCierre && (
        <Modal titulo="La familia no autoriza el registro" subtitulo="Con esta respuesta el caso se cierra." onCerrar={() => setConfirmarCierre(false)}
          pie={<><button onClick={() => setConfirmarCierre(false)} className={btnSecundario}>Volver</button><button onClick={() => { setConfirmarCierre(false); guardar(true); }} className={btnPeligro}>Guardar y cerrar el caso</button></>}>
          <p className="text-sm text-gray-700 leading-relaxed">Según la hoja de especificación, si la familia responde «No» a la autorización el formulario se cierra y no se habilitan las demás secciones. La supervisión puede reabrir el caso si la familia cambia de opinión (por definir, Q-07).</p>
        </Modal>
      )}
    </div>
  );
}

/* ───────────────────────── Historial de una sección ───────────────────────── */

function HistorialSeccion({ caso, secId }) {
  const eventos = caso.eventos.filter((e) => e.ref?.tipo === "seccion" && e.ref.id === secId).slice().reverse();
  if (!eventos.length) return null;
  return (
    <section className="mt-6 pt-5 border-t border-gray-100">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Historial de esta sección</h3>
      <ol className="space-y-3">
        {eventos.map((e) => (
          <li key={e.id} className="flex gap-3">
            <span className="mt-1.5 w-2 h-2 rounded-full bg-violet-400 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm text-gray-800">{e.titulo.split(":")[0]} <span className="text-gray-400">· {e.actor.nombre}{e.llamadaId ? ` · llamada ${Number(e.llamadaId.slice(-2))}` : ""}</span></p>
              <p className="text-xs text-gray-400">{fmtFechaHora(e.ts)}</p>
              <Cambios cambios={e.cambios} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ───────────────────────── Pestaña ───────────────────────── */

export default function TabRegistro({ caso, secId, onSeleccionar, puedeEditar, motivoNoEdita }) {
  const { yaRegistrada } = useFem();
  const sec = SECCIONES.find((s) => s.id === secId) || SECCIONES[0];
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const progreso = progresoRegistro(caso);
  const bloqueo = seccionBloqueada(caso, sec);
  const estado = estadoSeccion(caso, sec.id);
  const meta = caso.registro.secciones[sec.id];
  const editando = editandoId === sec.id && puedeEditar && !bloqueo;
  const siguiente = SECCIONES.find((s) => estadoSeccion(caso, s.id) !== "completa" && !seccionBloqueada(caso, s));

  const ctxAuto = { casoId: caso.id, fechaApertura: caso.creadoEn.slice(0, 10), yaRegistrada: (d) => yaRegistrada(d, caso.id) };

  const seleccionar = (id) => { setEditandoId(null); setMensaje(null); onSeleccionar(id); };

  return (
    <div className="grid lg:grid-cols-[17rem_1fr] gap-5 items-start">
      <aside className="bg-white border border-gray-200 rounded-xl shadow-sm lg:sticky lg:top-4 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-baseline justify-between"><p className="text-sm font-semibold text-gray-900">Secciones del registro</p><p className="text-xs text-gray-500 tabular-nums">{progreso.completas}/{progreso.total}</p></div>
          <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-violet-500 transition-all" style={{ width: `${progreso.pct}%` }} /></div>
        </div>
        <nav className="py-2 max-h-[70vh] overflow-y-auto" aria-label="Secciones del registro">
          {MODULOS_REGISTRO.map((m) => (
            <div key={m.numero} className="mb-1.5">
              <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Módulo {m.numero}</p>
              {SECCIONES.filter((s) => s.modulo === m.numero).map((s) => {
                const b = seccionBloqueada(caso, s);
                const e = b ? "bloqueada" : estadoSeccion(caso, s.id);
                const activa = s.id === sec.id;
                const ed = caso.registro.secciones[s.id];
                return (
                  <button key={s.id} onClick={() => seleccionar(s.id)} aria-current={activa ? "true" : undefined}
                    className={`w-full flex items-start gap-2.5 px-4 py-2 text-left transition-colors ${activa ? "bg-violet-50 border-l-2 border-violet-600" : "border-l-2 border-transparent hover:bg-gray-50"} ${b ? "opacity-60" : ""}`}>
                    <span className="mt-0.5">{ICONO[e]}</span>
                    <span className="min-w-0">
                      <span className={`block text-[13px] leading-snug ${activa ? "font-semibold text-violet-800" : "text-gray-700"}`}><span className="text-gray-400">{s.codigo}</span>{" "}{s.titulo}</span>
                      {ed && <span className="block text-[11px] text-gray-400 mt-0.5">Editada {hace(ed.editadoEn)}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <section className="bg-white border border-gray-200 rounded-xl shadow-sm min-w-0">
        <header className="px-6 pt-5 pb-4 border-b border-gray-100">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-violet-600">Módulo {sec.modulo} · {MODULOS_REGISTRO[sec.modulo].titulo}</p>
              <h2 className="text-lg font-bold text-gray-900 mt-0.5"><span className="text-gray-400">{sec.codigo}</span>{" "}{sec.titulo}</h2>
              <p className="text-sm text-gray-500 mt-1">{sec.descripcion}</p>
            </div>
            <div className="flex items-center gap-2">
              {editando
                ? <Pastilla tono="violet">Modo edición</Pastilla>
                : <Pastilla tono={bloqueo ? "gray" : TONO_ESTADO[estado]}>{bloqueo ? "Bloqueada" : ETIQUETA_ESTADO[estado]}</Pastilla>}
              {!editando && !bloqueo && (
                <button onClick={() => { setMensaje(null); setEditandoId(sec.id); }} disabled={!puedeEditar} className={btnPrimario} title={puedeEditar ? "" : motivoNoEdita}>
                  {estado === "sin_iniciar" ? "Diligenciar sección" : "Editar sección"}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            {meta ? <>Última edición: <strong className="text-gray-600">{meta.editadoPor}</strong> · {fmtFechaHora(meta.editadoEn)} · llamada {Number(meta.llamadaId.slice(-2))}</> : "Esta sección todavía no se ha diligenciado."}
          </p>
          {!puedeEditar && !bloqueo && !editando && <p className="text-xs text-amber-700 mt-1.5">{motivoNoEdita}</p>}
        </header>

        <div className="px-6 py-5">
          {mensaje && <Aviso tono="emerald" className="mb-4">{mensaje}</Aviso>}
          {bloqueo ? (
            <Aviso tono="gray" titulo="Sección bloqueada">{bloqueo}</Aviso>
          ) : editando ? (
            <EditorSeccion key={`${sec.id}-${meta?.editadoEn || "nuevo"}`} caso={caso} sec={sec}
              onCancelar={() => setEditandoId(null)}
              onGuardado={(completa) => { setEditandoId(null); setMensaje(completa ? `Sección ${sec.codigo} guardada. Quedó registrada en la trazabilidad.` : `Sección ${sec.codigo} preguardada: podrá completarla más tarde.`); }} />
          ) : (
            <>
              {camposDeSeccion(sec).length > 0 && <LecturaCampos campos={camposDeSeccion(sec)} valores={caso.registro.valores} globales={caso.registro.valores} ctxAuto={ctxAuto} />}
              {sec.bloque && (
                <div className={camposDeSeccion(sec).length ? "mt-6 pt-5 border-t border-gray-100" : ""}>
                  <p className="text-sm font-semibold text-gray-900 mb-3">{sec.bloque.etiqueta}s</p>
                  <BloqueLectura def={sec.bloque} items={caso.registro.bloques[sec.id] || []} globales={caso.registro.valores} ctxAuto={ctxAuto} />
                </div>
              )}
            </>
          )}
          {!editando && <HistorialSeccion caso={caso} secId={sec.id} />}
        </div>

        {!editando && (
          <footer className="px-6 py-3 border-t border-gray-100 bg-gray-50/60 rounded-b-xl flex items-center justify-between">
            <p className="text-xs text-gray-500">{progreso.completas === progreso.total ? "Las 13 secciones están completas. Se pueden seguir corrigiendo; el seguimiento continúa en paralelo." : `Faltan ${progreso.total - progreso.completas} sección(es). Se completan en cualquier llamada, también mientras se hace seguimiento.`}</p>
            {siguiente && siguiente.id !== sec.id && <button onClick={() => seleccionar(siguiente.id)} className="text-xs font-medium text-violet-700 hover:underline">Ir a la siguiente sugerida: {siguiente.codigo} →</button>}
          </footer>
        )}
      </section>
    </div>
  );
}
