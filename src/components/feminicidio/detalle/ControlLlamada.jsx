// Llamada y modo edición (N-05). El registro lineal solo se edita DENTRO de una llamada con la familia:
// «Iniciar llamada» activa el modo edición; «Finalizar llamada» lo apaga. Los intentos sin éxito también quedan registrados.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../../context/feminicidioCtx.js";
import { RESULTADOS_LLAMADA } from "../../../data/feminicidio/store.js";
import { ahoraISO, fmtFechaHora, intentosFallidosSeguidos, seccionPorId } from "../../../data/feminicidio/logica.js";
import { Modal, Aviso, Pastilla } from "../ui.jsx";
import { btnPrimario, btnSecundario, inputBase } from "../estilos.js";

const CANALES = ["Llamada telefónica", "WhatsApp (llamada)", "Videollamada"];

function Cronometro({ inicio }) {
  const [ahora, setAhora] = useState(() => new Date(ahoraISO()).getTime());
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date(ahoraISO()).getTime()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((ahora - new Date(inicio).getTime()) / 1000));
  const pad = (n) => String(n).padStart(2, "0");
  return <span className="tabular-nums font-semibold">{pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}</span>;
}

/** Contactos conocidos de la familia: la vocería del registro o, mientras no exista, la persona de la apertura. */
function contactosDe(caso) {
  const voceria = (caso.registro.bloques.m1_1 || []).filter((v) => v.m1_1_nombres).map((v) => `${v.m1_1_nombres}${v.m1_1_parentesco ? ` (${v.m1_1_parentesco})` : ""}`);
  if (voceria.length) return voceria;
  const a = caso.apertura.valores;
  return a.ap_contacto_nombre ? [`${a.ap_contacto_nombre}${a.ap_contacto_parentesco ? ` (${a.ap_contacto_parentesco})` : ""}`] : [];
}

export function ModalIniciarLlamada({ caso, onCerrar, onIniciada }) {
  const { acciones } = useFem();
  const contactos = useMemo(() => contactosDe(caso), [caso]);
  const [resultado, setResultado] = useState("efectiva");
  const [canal, setCanal] = useState(CANALES[0]);
  const [interlocutor, setInterlocutor] = useState(contactos[0] || "Otra persona");
  const [otra, setOtra] = useState("");
  const [notas, setNotas] = useState("");
  const exito = RESULTADOS_LLAMADA[resultado].exito;
  const nombre = interlocutor === "Otra persona" ? otra.trim() : interlocutor;
  const telefono = caso.apertura.valores.ap_contacto_telefono;

  const confirmar = () => {
    acciones.iniciarLlamada(caso.id, { resultado, canal, interlocutor: exito ? nombre : "", notas: notas.trim() });
    onCerrar();
    if (exito) onIniciada?.();
  };

  return (
    <Modal
      titulo="Registrar llamada con la familia"
      subtitulo={`${caso.id} · ${telefono ? `Teléfono de contacto ${telefono}` : "Sin teléfono registrado"}`}
      onCerrar={onCerrar}
      pie={<>
        <button onClick={onCerrar} className={btnSecundario}>Cancelar</button>
        <button onClick={confirmar} disabled={exito && !nombre} className={btnPrimario}>{exito ? "Iniciar llamada y activar edición" : "Registrar intento sin éxito"}</button>
      </>}
    >
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">¿Qué pasó al llamar?</p>
      <div className="space-y-1.5 mb-4" role="radiogroup" aria-label="Resultado de la llamada">
        {Object.entries(RESULTADOS_LLAMADA).map(([id, r]) => (
          <label key={id} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer text-sm ${resultado === id ? "border-violet-500 bg-violet-50/60" : "border-gray-200 hover:border-violet-300"}`}>
            <input type="radio" name="resultado" checked={resultado === id} onChange={() => setResultado(id)} className="accent-violet-600" />
            <span className="flex-1">{r.etiqueta}</span>
            {r.exito && <Pastilla tono="emerald">Activa el modo edición</Pastilla>}
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Canal</label>
          <select value={canal} onChange={(e) => setCanal(e.target.value)} className={inputBase}>{CANALES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {exito && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">¿Con quién habla?</label>
            <select value={interlocutor} onChange={(e) => setInterlocutor(e.target.value)} className={inputBase}>
              {contactos.map((c) => <option key={c}>{c}</option>)}<option>Otra persona</option>
            </select>
          </div>
        )}
        {exito && interlocutor === "Otra persona" && (
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Nombre y vínculo de la persona</label>
            <input value={otra} onChange={(e) => setOtra(e.target.value)} className={inputBase} placeholder="Por ejemplo: hermana de la víctima" />
          </div>
        )}
      </div>
      <label className="block text-xs font-medium text-gray-700 mb-1 mt-3">Notas (opcional)</label>
      <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={2} className={inputBase} placeholder={exito ? "Contexto de la llamada" : "Por ejemplo: se dejó mensaje, se intentará de nuevo mañana"} />
      {exito && <p className="text-[11px] text-gray-400 mt-2">Al iniciar, el caso entra en modo edición: puede diligenciar las secciones del registro y el seguimiento hasta finalizar la llamada.</p>}
    </Modal>
  );
}

export function ModalFinalizarLlamada({ caso, onCerrar }) {
  const { acciones } = useFem();
  const llamada = caso.llamadas.find((l) => l.id === caso.llamadaActiva);
  const [resumen, setResumen] = useState("");
  const seg = llamada?.seguimientoId ? caso.seguimientos.find((s) => s.id === llamada.seguimientoId) : null;
  if (!llamada) return null;

  return (
    <Modal
      titulo={`Finalizar la llamada ${llamada.n}`}
      subtitulo="Al finalizar se apaga el modo edición. Lo guardado hasta ahora queda en el caso."
      onCerrar={onCerrar}
      pie={<><button onClick={onCerrar} className={btnSecundario}>Seguir en la llamada</button><button onClick={() => { acciones.finalizarLlamada(caso.id, resumen.trim()); onCerrar(); }} className={btnPrimario}>Finalizar llamada</button></>}
    >
      <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm space-y-1.5 mb-4">
        <p><span className="text-gray-500">Inicio:</span> {fmtFechaHora(llamada.inicio)} · <span className="text-gray-500">Duración:</span> <Cronometro inicio={llamada.inicio} /></p>
        <p><span className="text-gray-500">Secciones editadas:</span> {llamada.seccionesEditadas.length ? llamada.seccionesEditadas.map((id) => seccionPorId(id).codigo).join(", ") : "ninguna"}</p>
        <p><span className="text-gray-500">Seguimiento:</span> {seg ? (seg.estado === "cerrado" ? `Seguimiento ${seg.n} registrado` : `Seguimiento ${seg.n} en borrador`) : "no se registró en esta llamada"}</p>
      </div>
      {seg?.estado === "borrador" && <Aviso tono="amber" className="mb-4">El seguimiento {seg.n} sigue en borrador. Podrá retomarlo en la próxima llamada, pero no cuenta como realizado hasta cerrarlo.</Aviso>}
      <label className="block text-xs font-medium text-gray-700 mb-1">Resumen de la llamada (opcional)</label>
      <textarea value={resumen} onChange={(e) => setResumen(e.target.value)} rows={3} className={inputBase} placeholder="Acuerdos, compromisos o pendientes para la próxima llamada" />
    </Modal>
  );
}

/** Franja del detalle del caso: estado del modo edición y acciones de la llamada. */
export function PanelLlamada({ caso, onIniciar, onFinalizar, onIrARegistro, puedeSeguir = true, motivoNoSigue = "" }) {
  const llamada = caso.llamadas.find((l) => l.id === caso.llamadaActiva);
  const fallos = intentosFallidosSeguidos(caso);

  if (llamada) {
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3" role="status">
        <div className="flex items-center gap-2 text-emerald-800">
          <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" /></span>
          <span className="text-sm font-semibold">Llamada {llamada.n} en curso · <Cronometro inicio={llamada.inicio} /></span>
        </div>
        <span className="text-sm text-emerald-900">Modo edición activado{llamada.interlocutor ? ` · habla con ${llamada.interlocutor}` : ""} · puede completar el registro y registrar el seguimiento en esta misma llamada</span>
        <div className="ml-auto flex items-center gap-2">
          {onIrARegistro && <button type="button" onClick={onIrARegistro} className={btnSecundario}>Ir al registro</button>}
          <Link to={`/feminicidio/casos/${caso.id}/seguimiento`} aria-disabled={!puedeSeguir} tabIndex={puedeSeguir ? undefined : -1}
            title={puedeSeguir ? "" : motivoNoSigue} onClick={(e) => { if (!puedeSeguir) e.preventDefault(); }}
            className={`${btnSecundario} ${puedeSeguir ? "" : "opacity-40 cursor-not-allowed"}`}>
            {llamada.seguimientoId ? "Continuar seguimiento" : "Registrar seguimiento"}
          </Link>
          <button onClick={onFinalizar} className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors">Finalizar llamada</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3 bg-white border border-dashed border-violet-300 rounded-xl px-5 py-3">
        <div className="flex-1 min-w-[16rem]">
          <p className="text-sm font-semibold text-gray-900">Modo edición apagado</p>
          <p className="text-xs text-gray-500">El registro y el seguimiento se diligencian durante una llamada con la familia. Inícielas para poder editar.</p>
        </div>
        <button onClick={onIniciar} className={btnPrimario}>Iniciar llamada</button>
      </div>
      {fallos >= 3 && (
        <Aviso tono="rose" titulo={`${fallos} intentos de contacto seguidos sin éxito`}>
          Considere avisar a la supervisión y dejar la nota en la trazabilidad. La documentación no define cuántos intentos se hacen ni cómo se registra la pérdida de contacto (Q-05).
        </Aviso>
      )}
    </div>
  );
}
