// Formulario de seguimiento (N-05): la parte REPETITIVA del módulo. Se diligencia durante una llamada, una vez por seguimiento.
// Los módulos 2 a 5 arrancan con lo ya registrado en el caso (ruta, barreras, medidas, acción simbólica) y se actualizan.
// También sirve para ver un seguimiento cerrado en modo lectura.

import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { EQUIPO_EAIF } from "../../data/feminicidio/catalogos.js";
import {
  ESTADOS_ACTIVOS, MODULOS_SEG, camposModulo, depurarValores, esVacio, estadoModuloSeguimiento, estadoSeccion, fmtFecha, fmtFechaHora,
  grupoVisible, hoyISO, nombreVictima, respuestasInicialesSeguimiento, sumarDias, ultimoSeguimientoCerrado, validarSeguimiento,
} from "../../data/feminicidio/logica.js";
import { RejillaCampos } from "./campos/CampoFormulario.jsx";
import { aplicarCambio } from "./campos/utilCampos.js";
import { BloqueEditable, BloqueLectura } from "./campos/BloqueRepetible.jsx";
import LecturaCampos from "./campos/LecturaCampos.jsx";
import { Aviso, BarraPrototipo, Modal, Pastilla, Plegable } from "./ui.jsx";
import { btnPrimario, btnSecundario } from "./estilos.js";

const TODOS_LOS_CAMPOS = MODULOS_SEG.flatMap(camposModulo);
const clonar = (x) => JSON.parse(JSON.stringify(x));
const NOMBRES_CORTOS = ["Preguntas orientadoras", "Ruta de atención", "Barreras", "Medidas de emergencia", "Acción simbólica", "Equipo EAIF", "Cierre del ciclo"];

function Formulario({ caso, segId, volver }) {
  const navigate = useNavigate();
  const { acciones, persona, rol } = useFem();
  const seg = segId ? caso.seguimientos.find((s) => s.id === segId) : caso.seguimientos.find((s) => s.estado === "borrador");
  const lectura = seg?.estado === "cerrado";
  const esAgente = rol === "agente_familiares" && caso.asignacion?.agenteId === persona.id && ESTADOS_ACTIVOS.includes(caso.estado);
  // N-08: el seguimiento no depende del registro ni del consentimiento; solo de una llamada en curso del agente asignado.
  const puedeEditar = !lectura && esAgente && !!caso.llamadaActiva;

  const [init] = useState(() => {
    if (seg) return { valores: clonar(seg.valores), bloques: { s3_barreras: clonar(seg.bloques?.s3_barreras || []), s4_me: clonar(seg.bloques?.s4_me || []) } };
    const r = respuestasInicialesSeguimiento(caso);
    r.valores.s6_proximo = sumarDias(hoyISO(), 15);
    const yo = EQUIPO_EAIF.find((n) => n.startsWith(persona.nombre));
    if (yo) r.valores.s6_profesional = yo;
    return r;
  });
  const [valores, setValores] = useState(init.valores);
  const [bloques, setBloques] = useState(init.bloques);
  const [numero, setNumero] = useState(1);
  const [intento, setIntento] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const resp = useMemo(() => ({ valores, bloques }), [valores, bloques]);
  const validacion = useMemo(() => validarSeguimiento(resp, caso), [resp, caso]);
  const modulo = MODULOS_SEG[numero - 1];
  const anterior = seg ? caso.seguimientos.filter((s) => s.estado === "cerrado" && s.n < seg.n).pop() || null : ultimoSeguimientoCerrado(caso);
  const gest = caso.gestiones || {};
  const ctxAuto = useMemo(() => ({ casoId: caso.id, fechaApertura: caso.creadoEn.slice(0, 10) }), [caso.id, caso.creadoEn]);
  const errores = intento ? validacion.errores : {};

  const cambiar = (id, v) => { setMensaje(null); setValores((s) => aplicarCambio(TODOS_LOS_CAMPOS, s, id, v)); };
  const cambiarBloque = (id, items) => { setMensaje(null); setBloques((b) => ({ ...b, [id]: items })); };

  const guardar = (cerrar) => {
    const limpios = depurarValores(TODOS_LOS_CAMPOS, valores);
    acciones.guardarSeguimiento(caso.id, seg?.id || null, limpios, bloques, cerrar);
    if (cerrar) navigate(volver);
    else setMensaje(`Borrador guardado a las ${new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}. Puede seguir o continuar después dentro de la llamada.`);
  };

  const intentarCerrar = () => {
    setIntento(true);
    if (!validacion.valida) {
      const primero = MODULOS_SEG.find((m) => validacion.faltantesPorModulo[m.numero] > 0);
      if (primero) setNumero(primero.numero);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setConfirmando(true);
  };

  /* Una vista por grupo: en edición o en lectura. */
  const itemsError = (bid) => {
    const out = {};
    (bloques[bid] || []).forEach((_, i) => { const e = validacion.bloquesError[`${bid}.${i}`]; if (e) out[i] = e; });
    return intento ? out : {};
  };
  const existentes = { s3_barreras: gest.barreras || [], s4_me: gest.me || [] };
  const deshabilitados = [existentes.s3_barreras.length ? "s3_hay_barreras" : null, existentes.s4_me.length ? "s4_hay_me" : null].filter(Boolean);

  const renderGrupo = (g) => {
    if (g.campos) {
      if (lectura || !puedeEditar) return <LecturaCampos campos={g.campos} valores={valores} globales={valores} ctxAuto={ctxAuto} ocultarSinRespuesta={numero === 5 || numero === 2} />;
      return <RejillaCampos campos={g.campos} valores={valores} onCambio={cambiar} errores={errores} globales={valores} ctxAuto={ctxAuto} idPrefijo={`${g.id}-`} deshabilitados={deshabilitados} />;
    }
    const bid = g.bloque.id;
    if (lectura || !puedeEditar) return <BloqueLectura def={g.bloque} items={bloques[bid] || []} globales={valores} ctxAuto={ctxAuto} />;
    return (
      <BloqueEditable def={g.bloque} items={bloques[bid] || []} onCambio={(items) => cambiarBloque(bid, items)} errores={itemsError(bid)} aviso={errores[bid]}
        globales={valores} ctxAuto={ctxAuto} idPrefijo={`${bid}-`}
        marcar={(it) => (existentes[bid].some((x) => x._id === it._id) ? null : "Nueva en este seguimiento")}
        noQuitar={(it) => existentes[bid].some((x) => x._id === it._id)} />
    );
  };

  const grupos = modulo.grupos.filter((g) => grupoVisible(g, caso, valores));
  const respondidas = (g) => (g.campos || []).filter((c) => !esVacio(valores[c.id])).length;

  const encabezadoDe = (g, i) => (numero === 5 && g.momento && g.momento !== grupos[i - 1]?.momento
    ? <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500 mt-2 mb-1">{g.momento}</p> : null);

  return (
    <div>
      <nav className="text-xs text-gray-400 mb-2 flex items-center gap-1.5" aria-label="Ruta de navegación">
        <Link to={rol === "agente_familiares" ? "/feminicidio/mis-casos" : "/feminicidio/casos"} className="hover:text-violet-600">{rol === "agente_familiares" ? "Mis casos" : "Casos de feminicidio"}</Link><span>/</span>
        <Link to={volver} className="hover:text-violet-600">{caso.id}</Link><span>/</span><span className="text-gray-600">Seguimiento {seg?.n || caso.seguimientos.length + 1}</span>
      </nav>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-5 py-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Seguimiento {seg?.n || caso.seguimientos.length + 1} · {nombreVictima(caso)}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {lectura ? <>Registrado el {fmtFechaHora(seg.cerradoEn)} por {seg.agenteNombre}</> : puedeEditar ? <>Llamada {caso.llamadas.find((l) => l.id === caso.llamadaActiva)?.n} en curso · {seg ? "borrador" : "seguimiento nuevo"}</> : "Solo lectura"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lectura ? <Pastilla tono="emerald">Cerrado</Pastilla> : seg ? <Pastilla tono="amber">Borrador</Pastilla> : <Pastilla tono="violet">Nuevo</Pastilla>}
          <Link to={volver} className={btnSecundario}>Volver al caso</Link>
        </div>
      </div>

      {!lectura && !puedeEditar && (
        <Aviso tono="amber" className="mb-4" titulo="No puede editar este seguimiento ahora">
          {!esAgente ? "Solo el agente de familiares asignado registra los seguimientos." : "Inicie una llamada con la familia desde el caso para diligenciar o retomar el seguimiento."}
        </Aviso>
      )}
      {intento && !validacion.valida && (
        <Aviso tono="rose" className="mb-4" titulo={`Faltan ${validacion.total} dato(s) para cerrar el seguimiento`}>
          Revise los módulos marcados en rojo a la izquierda. «Preguardar» permite seguir después sin completar todo.
        </Aviso>
      )}
      {mensaje && <Aviso tono="emerald" className="mb-4">{mensaje}</Aviso>}

      <div className="grid lg:grid-cols-[15rem_1fr] gap-5 items-start">
        <aside className="space-y-4 lg:sticky lg:top-4">
          <nav className="bg-white border border-gray-200 rounded-xl shadow-sm py-2" aria-label="Módulos del seguimiento">
            {MODULOS_SEG.map((m, i) => {
              const est = estadoModuloSeguimiento(m, resp, caso);
              const falta = intento ? validacion.faltantesPorModulo[m.numero] : 0;
              const activa = m.numero === numero;
              return (
                <button key={m.numero} onClick={() => setNumero(m.numero)} aria-current={activa ? "step" : undefined}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left border-l-2 transition-colors ${activa ? "bg-violet-50 border-violet-600" : "border-transparent hover:bg-gray-50"}`}>
                  <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${falta ? "bg-rose-100 text-rose-700" : est === "sin_datos" ? "bg-gray-100 text-gray-500" : "bg-violet-100 text-violet-700"}`}>{m.numero}</span>
                  <span className={`text-[13px] flex-1 ${activa ? "font-semibold text-violet-800" : "text-gray-700"}`}>{NOMBRES_CORTOS[i]}</span>
                  {falta > 0 && <span className="text-[11px] font-semibold text-rose-600">{falta}</span>}
                  {!falta && est !== "sin_datos" && <span className="text-[10px] text-emerald-600">●</span>}
                </button>
              );
            })}
          </nav>
          {anterior && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 text-xs">
              <p className="font-semibold text-gray-900 mb-1.5">Seguimiento anterior ({anterior.n})</p>
              <p className="text-gray-500">{fmtFecha(anterior.fecha.slice(0, 10))}</p>
              <p className="text-gray-600 mt-1.5 leading-relaxed">{(anterior.valores.s6_actuaciones || []).join(", ") || "Sin actuaciones registradas"}</p>
              {anterior.valores.s6_observaciones && <p className="text-gray-400 mt-1.5 leading-relaxed line-clamp-4">{anterior.valores.s6_observaciones}</p>}
            </div>
          )}
        </aside>

        <section className="bg-white border border-gray-200 rounded-xl shadow-sm min-w-0">
          <header className="px-6 pt-5 pb-4 border-b border-gray-100">
            <p className="text-xs font-semibold text-violet-600">Módulo {modulo.numero} de {MODULOS_SEG.length}</p>
            <h2 className="text-lg font-bold text-gray-900 mt-0.5">{modulo.titulo}</h2>
            <p className="text-sm text-gray-500 mt-1">{modulo.descripcion}</p>
          </header>
          <div className="px-6 py-5 space-y-5">
            {numero === 1 && !lectura && estadoSeccion(caso, "m3") === "sin_iniciar" && <Aviso tono="gray">Las preguntas sobre huérfanas y huérfanos aparecen cuando el registro del caso tenga diligenciada la sección 3 (se puede hacer en esta misma llamada) y haya al menos una/o.</Aviso>}
            {numero === 5 && <Aviso tono="gray">La acción simbólica se diligencia por etapas, a lo largo de varios seguimientos. Solo se exigen los datos de las secciones que ya empezó.</Aviso>}
            {numero === 7 && valores.s7_concluye === "Sí" && !lectura && <Aviso tono="amber" titulo="Al cerrar este seguimiento el ciclo de atención queda concluido">El caso pasa a «Ciclo concluido». Podrá reabrirlo la supervisión (por definir, Q-07).</Aviso>}
            {grupos.length === 0 && <p className="text-sm text-gray-400">No hay preguntas para este módulo en este caso.</p>}
            {grupos.map((g, i) => {
              const encabezado = encabezadoDe(g, i);
              if (numero === 5) {
                const n = respondidas(g);
                if (lectura && n === 0) return null;
                return <div key={g.id}>{encabezado}<Plegable titulo={g.titulo} resumen={g.campos ? `${n} de ${g.campos.length} respondidas` : ""} abiertoInicial={n > 0 && !lectura}>{renderGrupo(g)}</Plegable></div>;
              }
              return (
                <div key={g.id}>
                  {grupos.length > 1 && <h3 className="text-sm font-semibold text-gray-900 mb-3">{g.titulo}</h3>}
                  {g.descripcion && <p className="text-xs text-gray-500 -mt-2 mb-3">{g.descripcion}</p>}
                  {renderGrupo(g)}
                </div>
              );
            })}
          </div>
          <footer className="px-6 py-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-gray-50/60 rounded-b-xl">
            <div className="flex items-center gap-2">
              <button onClick={() => setNumero((n) => Math.max(1, n - 1))} disabled={numero === 1} className={btnSecundario}>← Anterior</button>
              <button onClick={() => setNumero((n) => Math.min(MODULOS_SEG.length, n + 1))} disabled={numero === MODULOS_SEG.length} className={btnSecundario}>Siguiente →</button>
            </div>
            {puedeEditar && (
              <div className="flex items-center gap-2">
                <button onClick={() => guardar(false)} className={btnSecundario}>Preguardar borrador</button>
                <button onClick={intentarCerrar} className={btnPrimario}>Guardar y cerrar seguimiento</button>
              </div>
            )}
          </footer>
        </section>
      </div>

      {confirmando && (
        <Modal titulo="Cerrar el seguimiento" subtitulo="Al cerrarlo queda registrado en el caso y actualiza las gestiones." onCerrar={() => setConfirmando(false)}
          pie={<><button onClick={() => setConfirmando(false)} className={btnSecundario}>Seguir revisando</button><button onClick={() => { setConfirmando(false); guardar(true); }} className={btnPrimario}>Cerrar seguimiento</button></>}>
          <dl className="text-sm space-y-2">
            <div><dt className="text-xs text-gray-400">Actuaciones del equipo</dt><dd className="text-gray-800">{(valores.s6_actuaciones || []).join(", ") || "—"}</dd></div>
            <div><dt className="text-xs text-gray-400">Próximo seguimiento</dt><dd className="text-gray-800">{valores.s6_proximo ? fmtFecha(valores.s6_proximo) : "—"}</dd></div>
            <div><dt className="text-xs text-gray-400">Barreras registradas · medidas de emergencia</dt><dd className="text-gray-800">{(bloques.s3_barreras || []).length} · {(bloques.s4_me || []).length}</dd></div>
          </dl>
          {valores.s7_concluye === "Sí" && <Aviso tono="amber" className="mt-4">También se concluye el ciclo de atención del caso.</Aviso>}
        </Modal>
      )}
    </div>
  );
}

export default function FormSeguimientoFeminicidio() {
  const { casoId, segId } = useParams();
  const { caso: buscar } = useFem();
  const caso = buscar(casoId);
  if (!caso) return <div><BarraPrototipo /><Aviso tono="rose" titulo="No se encontró el caso">El caso {casoId} no existe. <Link className="underline" to="/feminicidio/casos">Volver a la lista</Link></Aviso></div>;
  if (segId && !caso.seguimientos.some((s) => s.id === segId)) {
    return <div><BarraPrototipo /><Aviso tono="rose" titulo="No se encontró el seguimiento">El seguimiento {segId} no existe en {caso.id}. <Link className="underline" to={`/feminicidio/casos/${caso.id}?tab=seguimientos`}>Volver al caso</Link></Aviso></div>;
  }
  return (
    <div>
      <BarraPrototipo />
      <Formulario key={segId || "actual"} caso={caso} segId={segId} volver={`/feminicidio/casos/${caso.id}?tab=seguimientos`} />
    </div>
  );
}
