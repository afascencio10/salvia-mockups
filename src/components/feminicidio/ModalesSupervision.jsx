// Ventanas de la supervisión: validar (o devolver), asignar, reasignar y reabrir un caso.
// N-07: la supervisión valida los datos mínimos ANTES de asignar. Asignar solo se habilita con el caso validado.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { CRITERIOS_VALIDACION } from "../../data/feminicidio/entradaSchema.js";
import { agentesFamiliares } from "../../data/feminicidio/personas.js";
import { nombreVictima, documentoVictima, lugarDelHecho, fechaDelHecho, fmtFecha } from "../../data/feminicidio/logica.js";
import { Modal, Avatar, Aviso, Dato, Pastilla } from "./ui.jsx";
import { btnPrimario, btnSecundario, btnPeligro, inputBase } from "./estilos.js";

/* ───────────────────────── Validar o devolver ───────────────────────── */

export function ModalValidarCaso({ caso, onCerrar, onAsignarDespues }) {
  const { acciones, duplicadosDe } = useFem();
  const v = caso.apertura.valores;
  const criterios = useMemo(() => CRITERIOS_VALIDACION.map((c) => ({ ...c, cumple: c.ok(v) })), [v]);
  const duplicados = duplicadosDe(v.ap_numero_documento, caso.id);
  const incompleto = criterios.some((c) => !c.cumple);

  const [decision, setDecision] = useState(incompleto ? "devolver" : "validar");
  const [comentario, setComentario] = useState("");
  const [prioridad, setPrioridad] = useState(caso.prioridad);
  const [asignarAhora, setAsignarAhora] = useState(true);

  const confirmar = () => {
    if (decision === "devolver") {
      acciones.devolver(caso.id, comentario.trim());
      onCerrar();
      return;
    }
    acciones.validar(caso.id, comentario.trim(), prioridad);
    onCerrar();
    if (asignarAhora) onAsignarDespues?.(caso.id);
  };

  const faltaComentario = decision === "devolver" && !comentario.trim();

  return (
    <Modal
      ancho="max-w-3xl"
      titulo={`Validar ${caso.id}`}
      subtitulo="Revise los datos mínimos que registró el Agente Integral. Si están bien, valide y asigne; si no, devuélvalos con un comentario."
      onCerrar={onCerrar}
      pie={<>
        <button onClick={onCerrar} className={btnSecundario}>Cancelar</button>
        {decision === "devolver"
          ? <button onClick={confirmar} disabled={faltaComentario} className={btnPeligro}>Devolver al Agente Integral</button>
          : <button onClick={confirmar} className={btnPrimario}>{asignarAhora ? "Validar y continuar a asignar" : "Validar caso"}</button>}
      </>}
    >
      <div className="grid md:grid-cols-[1.2fr_1fr] gap-5">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 bg-gray-50 border border-gray-200 rounded-xl p-4">
            <Dato etiqueta="Víctima" className="col-span-2">{v.ap_nombres}</Dato>
            <Dato etiqueta="Documento">{documentoVictima(caso)}</Dato>
            <Dato etiqueta="Fecha del hecho">{fmtFecha(fechaDelHecho(caso))}</Dato>
            <Dato etiqueta="Lugar">{lugarDelHecho(caso)}</Dato>
            <Dato etiqueta="Canal">{v.ap_canal}</Dato>
            <Dato etiqueta="Contacto de la familia" className="col-span-2">{v.ap_contacto_nombre} ({v.ap_contacto_parentesco}) · {v.ap_contacto_telefono || "sin teléfono"}</Dato>
            <Dato etiqueta="Hechos" className="col-span-2"><span className="whitespace-pre-wrap">{v.ap_descripcion}</span></Dato>
            <Dato etiqueta="Niñas, niños o adolescentes">{v.ap_ninos}</Dato>
            <Dato etiqueta="Riesgo inmediato">{v.ap_riesgo}{v.ap_riesgo_detalle ? ` · ${v.ap_riesgo_detalle}` : ""}</Dato>
          </div>
          <p className="text-xs text-gray-400">Abierto por {caso.apertura.abiertoPor.nombre} el {fmtFecha(caso.creadoEn)}{caso.reporteId ? ` · reporte ${caso.reporteId}` : " · sin reporte previo"}.</p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Datos mínimos</p>
            <ul className="space-y-1.5">
              {criterios.map((c) => (
                <li key={c.id} className="flex items-start gap-2 text-sm">
                  <span className={`mt-0.5 w-4 h-4 rounded-full text-[10px] flex items-center justify-center flex-shrink-0 ${c.cumple ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{c.cumple ? "✓" : "✕"}</span>
                  <span className={c.cumple ? "text-gray-600" : "text-rose-700"}>{c.etiqueta}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Duplicados</p>
            {duplicados.length === 0
              ? <p className="text-sm text-gray-600">No hay otro caso con este documento.</p>
              : <Aviso tono="amber" titulo="Hay otro caso con este documento">
                  {duplicados.map((d) => <p key={d.id}><Link to={`/feminicidio/casos/${d.id}`} className="underline">{d.id}</Link> · {nombreVictima(d)}</p>)}
                  <p className="text-xs mt-1">Si es el mismo hecho, devuelva este caso y deje el comentario.</p>
                </Aviso>}
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Decisión</p>
            <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden mb-3">
              {[["validar", "Validar"], ["devolver", "Devolver"]].map(([id, t]) => (
                <button key={id} onClick={() => setDecision(id)} className={`px-4 py-1.5 text-sm font-medium ${decision === id ? (id === "validar" ? "bg-violet-600 text-white" : "bg-rose-600 text-white") : "bg-white text-gray-600 hover:bg-gray-50"}`}>{t}</button>
              ))}
            </div>
            {decision === "validar" && incompleto && <Aviso tono="amber" className="mb-3">Hay datos mínimos sin cumplir. Puede validar igualmente, pero conviene devolver el caso.</Aviso>}
            {decision === "validar" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Prioridad</label>
                  <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)} className={inputBase}>
                    <option value="normal">Normal</option>
                    <option value="alta">Alta (riesgo inmediato)</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={asignarAhora} onChange={(e) => setAsignarAhora(e.target.checked)} className="accent-violet-600" />
                  Asignar enseguida a un agente de familiares
                </label>
              </div>
            )}
            <label className="block text-xs font-medium text-gray-700 mb-1 mt-3">
              Comentario {decision === "devolver" ? <span className="text-rose-500">(obligatorio)</span> : "(opcional)"}
            </label>
            <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={3} className={inputBase}
              placeholder={decision === "devolver" ? "Qué debe corregir el Agente Integral" : "Nota para el historial del caso"} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ───────────────────────── Asignar (uno o varios casos) ───────────────────────── */

export function ModalAsignarCaso({ casos, onCerrar }) {
  const { acciones, carga } = useFem();
  const agentes = carga();
  const recomendado = [...agentes].sort((a, b) => a.activos - b.activos)[0]?.id;
  const [agenteId, setAgenteId] = useState(recomendado);
  const [comentario, setComentario] = useState("");
  const deptos = [...new Set(casos.map((c) => c.apertura.valores.ap_departamento))];

  const confirmar = () => {
    const agente = agentesFamiliares().find((a) => a.id === agenteId);
    acciones.asignar(casos.map((c) => c.id), agente, comentario.trim());
    onCerrar();
  };

  return (
    <Modal
      titulo={casos.length === 1 ? `Asignar ${casos[0].id}` : `Asignar ${casos.length} casos`}
      subtitulo="Cada caso tiene un único agente de familiares. Elija quién lo acompañará."
      onCerrar={onCerrar}
      pie={<>
        <button onClick={onCerrar} className={btnSecundario}>Cancelar</button>
        <button onClick={confirmar} disabled={!agenteId} className={btnPrimario}>Asignar {casos.length === 1 ? "caso" : `${casos.length} casos`}</button>
      </>}
    >
      <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-4 text-sm text-gray-700">
        {casos.slice(0, 4).map((c) => <p key={c.id}><span className="font-semibold">{c.id}</span> · {nombreVictima(c)} · {lugarDelHecho(c)}{c.prioridad === "alta" && <span className="text-rose-600"> · prioridad alta</span>}</p>)}
        {casos.length > 4 && <p className="text-xs text-gray-400">y {casos.length - 4} más</p>}
      </div>
      <div className="space-y-2">
        {agentes.map((a) => {
          const cubre = a.departamentos?.some((d) => deptos.includes(d));
          const activo = agenteId === a.id;
          return (
            <button key={a.id} onClick={() => setAgenteId(a.id)} role="radio" aria-checked={activo}
              className={`w-full flex items-center gap-3 text-left border rounded-xl px-4 py-3 transition-colors ${activo ? "border-violet-500 bg-violet-50/60 ring-1 ring-violet-300" : "border-gray-200 hover:border-violet-300"}`}>
              <span aria-hidden="true" className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${activo ? "border-violet-600 bg-violet-600 shadow-[inset_0_0_0_2px_white]" : "border-gray-300"}`} />
              <Avatar nombre={a.nombre} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{a.nombre}</p>
                <p className="text-xs text-gray-500 truncate">{a.cobertura}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800">{a.activos} <span className="text-xs font-normal text-gray-400">activos</span></p>
                <div className="flex gap-1 justify-end mt-0.5">
                  {a.id === recomendado && <Pastilla tono="emerald">Menor carga</Pastilla>}
                  {cubre && <Pastilla tono="sky">Cubre el departamento</Pastilla>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <label className="block text-xs font-medium text-gray-700 mb-1 mt-4">Comentario para el agente (opcional)</label>
      <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={2} className={inputBase} placeholder="Por ejemplo: riesgo inmediato, hay niñas y niños a cargo" />
      <p className="text-[11px] text-gray-400 mt-2">La carga y la cobertura son una ayuda del prototipo. La documentación no define cómo se reparten los casos.</p>
    </Modal>
  );
}

/* ───────────────────────── Reasignar ───────────────────────── */

export function ModalReasignarCaso({ caso, onCerrar }) {
  const { acciones, carga } = useFem();
  const actual = caso.asignacion?.agenteId;
  const opciones = carga().filter((a) => a.id !== actual);
  const [agenteId, setAgenteId] = useState(opciones[0]?.id);
  const [motivo, setMotivo] = useState("");

  const confirmar = () => {
    acciones.reasignar(caso.id, agentesFamiliares().find((a) => a.id === agenteId), motivo.trim());
    onCerrar();
  };

  return (
    <Modal titulo={`Reasignar ${caso.id}`} subtitulo={`Hoy lo acompaña ${caso.asignacion?.agenteNombre}. El historial del caso se conserva completo.`} onCerrar={onCerrar}
      pie={<><button onClick={onCerrar} className={btnSecundario}>Cancelar</button><button onClick={confirmar} disabled={!motivo.trim() || !agenteId} className={btnPrimario}>Reasignar</button></>}>
      {caso.llamadaActiva && <Aviso tono="amber" className="mb-4">Hay una llamada en curso. Al reasignar se cierra el modo edición de la persona actual.</Aviso>}
      <label className="block text-xs font-medium text-gray-700 mb-1">Nuevo agente de familiares</label>
      <select value={agenteId} onChange={(e) => setAgenteId(e.target.value)} className={inputBase}>
        {opciones.map((a) => <option key={a.id} value={a.id}>{a.nombre} · {a.activos} casos activos</option>)}
      </select>
      <label className="block text-xs font-medium text-gray-700 mb-1 mt-4">Motivo <span className="text-rose-500">(obligatorio)</span></label>
      <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} className={inputBase} placeholder="Por ejemplo: carga de trabajo, ausencia prolongada, cobertura territorial" />
    </Modal>
  );
}

/* ───────────────────────── Reabrir ───────────────────────── */

export function ModalReabrirCaso({ caso, onCerrar }) {
  const { acciones } = useFem();
  const [motivo, setMotivo] = useState("");
  const sinConsentimiento = caso.estado === "cerrado_sin_consentimiento";
  return (
    <Modal titulo={`Reabrir ${caso.id}`} subtitulo={sinConsentimiento ? "La familia no había autorizado el registro." : "El ciclo de atención estaba concluido."} onCerrar={onCerrar}
      pie={<><button onClick={onCerrar} className={btnSecundario}>Cancelar</button><button onClick={() => { acciones.reabrir(caso.id, motivo.trim()); onCerrar(); }} disabled={!motivo.trim()} className={btnPrimario}>Reabrir caso</button></>}>
      <Aviso tono="gray" className="mb-4">La documentación no define si un caso cerrado se puede reabrir ni quién lo hace (Q-07). Para el prototipo lo decide la supervisión y el caso vuelve a «En atención» con el mismo agente, con el registro y el seguimiento donde habían quedado.</Aviso>
      <label className="block text-xs font-medium text-gray-700 mb-1">Motivo <span className="text-rose-500">(obligatorio)</span></label>
      <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} className={inputBase} placeholder={sinConsentimiento ? "Por ejemplo: la familia pidió retomar el acompañamiento" : "Por ejemplo: la familia volvió a solicitar apoyo"} />
    </Modal>
  );
}
