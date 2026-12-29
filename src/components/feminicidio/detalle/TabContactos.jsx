// Contactos del caso: cada llamada con la familia, de la más antigua a la más reciente, y los contactos que el agente
// deja programados a futuro. Una llamada efectiva cumple el contacto programado que ya tocaba; si no se cumple, queda vencido.

import { useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../../context/feminicidioCtx.js";
import { CANALES_CONTACTO, RESULTADOS_LLAMADA } from "../../../data/feminicidio/store.js";
import {
  ESTADOS_ACTIVOS, contactosPendientes, diasEntre, fmtContacto, fmtFecha, fmtFechaHora, hoyISO, proximoSeguimiento, seccionPorId,
  ultimoSeguimientoCerrado,
} from "../../../data/feminicidio/logica.js";
import { Aviso, Dato, Modal, Pastilla, Tarjeta } from "../ui.jsx";
import { btnPeligro, btnPrimario, btnSecundario, inputBase } from "../estilos.js";

const duracion = (l) => {
  if (!l.fin) return "en curso";
  const m = Math.max(1, Math.round((new Date(l.fin) - new Date(l.inicio)) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};

const textoDias = (d) => (d < 0 ? `Vencido hace ${-d} día(s)` : d === 0 ? "Es hoy" : `Faltan ${d} día(s)`);
const instante = (fecha, hora) => new Date(`${fecha}T${hora || "12:00"}:00`).getTime();

/* ───────────────────────── Programar, reprogramar y cancelar ───────────────────────── */

function ModalContacto({ caso, contacto, fechaInicial, onCerrar }) {
  const { acciones } = useFem();
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(contacto?.fecha || fechaInicial || "");
  const [hora, setHora] = useState(contacto?.hora || "");
  const [canal, setCanal] = useState(contacto?.canal || CANALES_CONTACTO[0]);
  const [motivo, setMotivo] = useState(contacto?.motivo || "");
  const valido = !!fecha && fecha >= hoy;

  const confirmar = () => {
    const datos = { fecha, hora, canal, motivo: motivo.trim() };
    if (contacto) acciones.reprogramarContacto(caso.id, contacto.id, datos);
    else acciones.programarContacto(caso.id, datos);
    onCerrar();
  };

  return (
    <Modal
      titulo={contacto ? "Reprogramar el contacto" : "Programar un contacto"}
      subtitulo={`${caso.id} · queda en la agenda del caso y en «Mis casos»`}
      onCerrar={onCerrar}
      pie={<><button onClick={onCerrar} className={btnSecundario}>Cancelar</button><button onClick={confirmar} disabled={!valido} className={btnPrimario}>{contacto ? "Guardar el nuevo horario" : "Programar contacto"}</button></>}
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="contacto-fecha" className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
          <input id="contacto-fecha" type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} className={inputBase} />
        </div>
        <div>
          <label htmlFor="contacto-hora" className="block text-xs font-medium text-gray-700 mb-1">Hora (opcional)</label>
          <input id="contacto-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} className={inputBase} />
        </div>
        <div className="col-span-2">
          <label htmlFor="contacto-canal" className="block text-xs font-medium text-gray-700 mb-1">Canal</label>
          <select id="contacto-canal" value={canal} onChange={(e) => setCanal(e.target.value)} className={inputBase}>{CANALES_CONTACTO.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div className="col-span-2">
          <label htmlFor="contacto-motivo" className="block text-xs font-medium text-gray-700 mb-1">Para qué es el contacto (opcional)</label>
          <textarea id="contacto-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} className={inputBase} placeholder="Por ejemplo: completar la sección 2.2 y hacer el segundo seguimiento" />
        </div>
      </div>
      {fecha && fecha < hoy && <p className="text-xs text-rose-600 mt-2">La fecha debe ser de hoy en adelante.</p>}
      <p className="text-[11px] text-gray-400 mt-3">Cuando haga una llamada efectiva ese día (o después), el contacto se marca como realizado. Si no se hace, queda como vencido hasta que lo reprograme o lo cancele.</p>
    </Modal>
  );
}

function ModalCancelarContacto({ caso, contacto, onCerrar }) {
  const { acciones } = useFem();
  const [motivo, setMotivo] = useState("");
  return (
    <Modal
      titulo="Cancelar el contacto"
      subtitulo={`Estaba programado para el ${fmtContacto(contacto)}`}
      onCerrar={onCerrar}
      pie={<><button onClick={onCerrar} className={btnSecundario}>Conservarlo</button><button onClick={() => { acciones.cancelarContacto(caso.id, contacto.id, motivo); onCerrar(); }} disabled={!motivo.trim()} className={btnPeligro}>Cancelar contacto</button></>}
    >
      <label htmlFor="contacto-cancela" className="block text-xs font-medium text-gray-700 mb-1">¿Por qué se cancela?</label>
      <textarea id="contacto-cancela" value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} className={inputBase} placeholder="Por ejemplo: la familia pidió que se llamara más adelante" />
      <p className="text-[11px] text-gray-400 mt-2">El contacto no se borra: queda en la lista como cancelado y en la trazabilidad del caso.</p>
    </Modal>
  );
}

/* ───────────────────────── Cards ───────────────────────── */

function CardLlamada({ caso, l, cumplido, onIrASeccion }) {
  const r = RESULTADOS_LLAMADA[l.resultado];
  const seg = l.seguimientoId ? caso.seguimientos.find((s) => s.id === l.seguimientoId) : null;
  const enCurso = caso.llamadaActiva === l.id;
  const abiertas = seg ? (seg.bloques?.s3_barreras || []).filter((b) => b.estado !== "Superada").length : 0;
  const me = seg ? (seg.bloques?.s4_me || []).length : 0;
  const acts = seg?.valores?.s6_actuaciones || [];

  return (
    <li className={`bg-white border rounded-xl shadow-sm ${enCurso ? "border-emerald-300" : "border-gray-200"}`} data-tipo="llamada">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pt-4">
        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${r.exito ? "bg-emerald-100" : "bg-rose-100"}`} aria-hidden="true">📞</span>
        <h3 className="text-sm font-semibold text-gray-900">Llamada {l.n}</h3>
        <Pastilla tono={r.exito ? "emerald" : "rose"}>{r.etiqueta}</Pastilla>
        {enCurso && <Pastilla tono="emerald">● En curso</Pastilla>}
        <span className="ml-auto text-xs text-gray-500">{fmtFechaHora(l.inicio)}</span>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
          <Dato etiqueta="Canal">{l.canal}</Dato>
          <Dato etiqueta="Duración">{r.exito ? duracion(l) : "—"}</Dato>
          <Dato etiqueta="Con quién">{l.interlocutor || "—"}</Dato>
          <Dato etiqueta="Agente">{l.agenteNombre}</Dato>
        </div>

        {l.notas && <Dato etiqueta="Notas">{l.notas}</Dato>}
        {l.resumen && <Dato etiqueta="Resumen de la llamada">{l.resumen}</Dato>}
        {cumplido && <p className="text-xs bg-sky-50 text-sky-800 border border-sky-100 rounded-lg px-3 py-2">📅 Cumplió el contacto programado para el {fmtContacto(cumplido)}{cumplido.motivo ? ` · ${cumplido.motivo}` : ""}</p>}

        {r.exito && (
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3 pt-3 border-t border-gray-100">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Secciones editadas</p>
              {l.seccionesEditadas.length
                ? <div className="flex flex-wrap gap-1">{l.seccionesEditadas.map((id) => <button key={id} onClick={() => onIrASeccion(id)} className="text-xs bg-violet-50 text-violet-700 border border-violet-100 rounded px-1.5 py-0.5 hover:bg-violet-100" title={seccionPorId(id).titulo}>{seccionPorId(id).codigo}</button>)}</div>
                : <span className="text-sm text-gray-400">Ninguna</span>}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Seguimiento</p>
              {seg ? (
                <>
                  <Link to={`/feminicidio/casos/${caso.id}/seguimiento/${seg.id}`} className="text-sm text-violet-600 hover:underline">Seguimiento {seg.n}{seg.estado === "borrador" ? " (borrador)" : ""} · {seg.estado === "borrador" ? "retomar" : "ver"}</Link>
                  {seg.estado === "cerrado" && (
                    <p className="text-xs text-gray-500 mt-1">
                      {acts.length ? `${acts.join(", ")} · ` : ""}{abiertas} barrera(s) abierta(s) · {me} medida(s) de emergencia{seg.valores.s6_proximo ? ` · próximo ${fmtFecha(seg.valores.s6_proximo)}` : ""}
                    </p>
                  )}
                </>
              ) : <span className="text-sm text-gray-400">No se registró en esta llamada</span>}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

function CardContacto({ caso, c, hoy, puedeProgramar, onReprogramar, onCancelar }) {
  const activo = ESTADOS_ACTIVOS.includes(caso.estado);
  const cancelado = c.estado === "cancelado";
  const sinEfecto = c.estado === "programado" && !activo;
  const d = diasEntre(hoy, c.fecha);
  const gris = cancelado || sinEfecto;
  let etiqueta;
  if (cancelado) etiqueta = <Pastilla tono="gray">Cancelado</Pastilla>;
  else if (sinEfecto) etiqueta = <Pastilla tono="gray">Sin efecto · el caso está cerrado</Pastilla>;
  else if (d < 0) etiqueta = <Pastilla tono="rose">Vencido hace {-d} día(s)</Pastilla>;
  else if (d === 0) etiqueta = <Pastilla tono="amber">Es hoy</Pastilla>;
  else etiqueta = <Pastilla tono="sky">En {d} día(s)</Pastilla>;

  return (
    <li className={`border rounded-xl px-5 py-4 ${gris ? "bg-gray-50 border-gray-200" : d < 0 ? "bg-rose-50/40 border-dashed border-rose-300" : "bg-sky-50/40 border-dashed border-sky-300"}`} data-tipo="contacto" data-estado={c.estado}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm bg-white border border-gray-200" aria-hidden="true">📅</span>
        <h3 className={`text-sm font-semibold ${gris ? "text-gray-600" : "text-gray-900"}`}>{cancelado ? "Contacto cancelado" : "Contacto programado"}</h3>
        {etiqueta}
        <span className={`ml-auto text-sm font-semibold tabular-nums ${gris ? "text-gray-500 line-through" : "text-gray-900"}`}>{fmtContacto(c)}</span>
      </div>
      <div className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-3">
        <Dato etiqueta="Canal">{c.canal}</Dato>
        <Dato etiqueta="Para qué">{c.motivo || "—"}</Dato>
        {cancelado && <Dato etiqueta="Motivo de la cancelación" className="sm:col-span-2">{c.motivoCancelacion}</Dato>}
      </div>
      <p className="text-[11px] text-gray-400 mt-3">
        Programado por {c.creadoPor.nombre} el {fmtFechaHora(c.creadoEn)}
        {c.reprogramaciones.length ? ` · reprogramado ${c.reprogramaciones.length} vez/veces (antes: ${c.reprogramaciones.map((r) => fmtContacto(r)).join(", ")})` : ""}
        {cancelado ? ` · cancelado el ${fmtFechaHora(c.cerradoEn)}` : ""}
      </p>
      {c.estado === "programado" && activo && puedeProgramar && (
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => onReprogramar(c)} className={btnSecundario}>Reprogramar</button>
          <button onClick={() => onCancelar(c)} className={btnPeligro}>Cancelar contacto</button>
        </div>
      )}
    </li>
  );
}

/* ───────────────────────── Pestaña ───────────────────────── */

export default function TabContactos({ caso, onIrASeccion, puedeProgramar, motivoNoProgramar }) {
  const hoy = hoyISO();
  const [modal, setModal] = useState(null); // { tipo: "programar" | "reprogramar" | "cancelar", contacto?, fecha? }
  const activo = ESTADOS_ACTIVOS.includes(caso.estado);
  const contactos = caso.contactos || [];
  const pendientes = contactosPendientes(caso);
  const proximo = pendientes[0] || null;
  const sugerida = !proximo && activo ? ultimoSeguimientoCerrado(caso) : null;
  const fechaProx = proximoSeguimiento(caso);
  const d = fechaProx ? diasEntre(hoy, fechaProx) : null;

  // De la más antigua a la más reciente. Un contacto realizado no lleva card propia: vive dentro de la llamada que lo cumplió.
  const items = [
    ...caso.llamadas.map((l) => ({ tipo: "llamada", id: l.id, t: new Date(l.inicio).getTime(), l })),
    ...contactos.filter((c) => c.estado !== "realizado").map((c) => ({ tipo: "contacto", id: c.id, t: instante(c.fecha, c.hora), c })),
  ].sort((a, b) => a.t - b.t);

  return (
    <div className="space-y-5">
      <Tarjeta
        titulo="Próximo contacto"
        descripcion="Las llamadas con la familia y lo que queda programado a futuro."
        acciones={<button onClick={() => setModal({ tipo: "programar" })} disabled={!puedeProgramar} title={puedeProgramar ? "" : motivoNoProgramar} className={btnPrimario}>Programar contacto</button>}
        cuerpoClase="p-5"
      >
        {fechaProx ? (
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-2xl font-bold text-gray-900">{proximo ? fmtContacto(proximo) : fmtFecha(fechaProx)}</p>
            <p className={`text-sm ${d < 0 ? "text-rose-600" : d <= 3 ? "text-amber-600" : "text-gray-500"}`}>{textoDias(d)}</p>
          </div>
        ) : <p className="text-sm text-gray-400">{activo ? "No hay ningún contacto programado." : "El caso está cerrado: no hay contactos por hacer."}</p>}
        {proximo && <p className="text-xs text-gray-500 mt-1">{proximo.canal}{proximo.motivo ? ` · ${proximo.motivo}` : ""}</p>}
        {sugerida && fechaProx && (
          <p className="text-xs text-gray-500 mt-2">
            Fecha propuesta al cerrar el seguimiento {sugerida.n}; todavía no es un contacto programado.{" "}
            {puedeProgramar && <button onClick={() => setModal({ tipo: "programar", fecha: fechaProx >= hoy ? fechaProx : "" })} className="text-violet-600 hover:underline">Programarlo</button>}
          </p>
        )}
        {!puedeProgramar && motivoNoProgramar && <p className="text-xs text-gray-400 mt-2">{motivoNoProgramar}</p>}
      </Tarjeta>

      <section aria-label="Contactos del caso">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <h2 className="text-sm font-semibold text-gray-900">Contactos del caso</h2>
          <span className="text-xs text-gray-400">{caso.llamadas.length} llamada(s) · {pendientes.length} programado(s) por hacer</span>
        </div>
        <p className="text-xs text-gray-500 mb-3">De la más antigua a la más reciente. Al final aparece lo que está programado a futuro.</p>
        {items.length === 0 ? (
          <Aviso tono="gray">Todavía no hay llamadas ni contactos programados.{puedeProgramar ? " Programe el primer contacto con la familia desde el botón de arriba." : ""}</Aviso>
        ) : (
          <ol className="space-y-3">
            {items.map((it) => it.tipo === "llamada"
              ? <CardLlamada key={it.id} caso={caso} l={it.l} cumplido={contactos.find((c) => c.llamadaId === it.id)} onIrASeccion={onIrASeccion} />
              : <CardContacto key={it.id} caso={caso} c={it.c} hoy={hoy} puedeProgramar={puedeProgramar} onReprogramar={(c) => setModal({ tipo: "reprogramar", contacto: c })} onCancelar={(c) => setModal({ tipo: "cancelar", contacto: c })} />)}
          </ol>
        )}
      </section>

      {modal?.tipo === "programar" && <ModalContacto caso={caso} fechaInicial={modal.fecha} onCerrar={() => setModal(null)} />}
      {modal?.tipo === "reprogramar" && <ModalContacto caso={caso} contacto={modal.contacto} onCerrar={() => setModal(null)} />}
      {modal?.tipo === "cancelar" && <ModalCancelarContacto caso={caso} contacto={modal.contacto} onCerrar={() => setModal(null)} />}
    </div>
  );
}
