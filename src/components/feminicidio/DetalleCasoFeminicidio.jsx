// Detalle del caso de feminicidio (N-03): un solo lugar para ver y trabajar el caso.
// Pestañas: Resumen · Registro del caso (13 secciones, modo edición) · Contactos · Tareas · Trazabilidad.

import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import {
  ESTADOS_ACTIVOS, SECCIONES, alertasDelCaso, documentoVictima, estadoSeccion, fmtFecha, hace, lugarDelHecho,
  nombreVictima, progresoRegistro, registroCompleto, seccionBloqueada, fechaDelHecho, tareasDelCaso,
} from "../../data/feminicidio/logica.js";
import { Alertas, Avatar, Aviso, BadgeEstadoFem, BadgePrioridad, BarraPrototipo, Pastilla } from "./ui.jsx";
import { btnPrimario, btnSecundario } from "./estilos.js";
import { ModalAsignarCaso, ModalReabrirCaso, ModalReasignarCaso, ModalValidarCaso } from "./ModalesSupervision.jsx";
import { ModalFinalizarLlamada, ModalIniciarLlamada, PanelLlamada } from "./detalle/ControlLlamada.jsx";
import AvanceParalelo from "./detalle/AvanceParalelo.jsx";
import TabResumen from "./detalle/TabResumen.jsx";
import TabRegistro from "./detalle/TabRegistro.jsx";
import TabContactos from "./detalle/TabContactos.jsx";
import TabTareas from "./detalle/TabTareas.jsx";
import TabTrazabilidad from "./detalle/TabTrazabilidad.jsx";

const NOMBRE_ESTADO_CERRADO = { cerrado_sin_consentimiento: "cerrado sin consentimiento", ciclo_concluido: "con el ciclo concluido" };

export default function DetalleCasoFeminicidio() {
  const { casoId } = useParams();
  const [sp, setSp] = useSearchParams();
  const { caso: buscar, persona, rol } = useFem();
  const [modal, setModal] = useState(null);

  const caso = buscar(casoId);
  if (!caso) {
    return (
      <div>
        <BarraPrototipo />
        <Aviso tono="rose" titulo="No se encontró el caso">El caso {casoId} no existe en los datos del prototipo. <Link className="underline" to="/feminicidio/casos">Volver a la lista</Link></Aviso>
      </div>
    );
  }

  const NOMBRES_ANTERIORES = { seguimientos: "contactos", gestiones: "tareas" }; // nombres anteriores de las pestañas: los enlaces viejos siguen funcionando
  const tab = NOMBRES_ANTERIORES[sp.get("tab")] || sp.get("tab") || "resumen";
  const secId = SECCIONES.some((s) => s.id === sp.get("sec")) ? sp.get("sec") : "m0_1";
  const irA = (t, extra = {}) => setSp({ tab: t, ...extra }, { replace: false });
  const irASeccion = (id) => irA("registro", { sec: id });

  const progreso = progresoRegistro(caso);
  const activo = ESTADOS_ACTIVOS.includes(caso.estado);
  const esAgente = rol === "agente_familiares" && caso.asignacion?.agenteId === persona.id;
  const puedeLlamar = esAgente && activo;
  const puedeEditar = puedeLlamar && !!caso.llamadaActiva;
  // N-08: el seguimiento no espera al registro ni al consentimiento; solo hace falta una llamada en curso del agente asignado.
  const puedeSeguir = puedeEditar;

  let motivoNoEdita = "";
  if (!esAgente) motivoNoEdita = rol === "agente_familiares" && caso.asignacion ? `Este caso lo tiene ${caso.asignacion.agenteNombre}. Usted lo ve en modo lectura.` : "Solo el agente de familiares asignado edita el registro. Usted lo ve en modo lectura.";
  else if (!activo) motivoNoEdita = `El caso está ${NOMBRE_ESTADO_CERRADO[caso.estado] || "fuera de atención"}: no admite edición.`;
  else if (!caso.llamadaActiva) motivoNoEdita = "El modo edición está apagado: inicie una llamada con la familia para diligenciar el registro.";
  const motivoNoSigue = puedeSeguir ? "" : motivoNoEdita;
  // Programar contactos a futuro no exige una llamada en curso: basta ser el agente asignado de un caso activo.
  const motivoNoProgramar = puedeLlamar ? "" : !esAgente ? "Solo el agente de familiares asignado programa los contactos." : `El caso está ${NOMBRE_ESTADO_CERRADO[caso.estado] || "fuera de atención"}: no admite nuevos contactos.`;

  const siguienteSeccion = () => (SECCIONES.find((s) => estadoSeccion(caso, s.id) !== "completa" && !seccionBloqueada(caso, s)) || SECCIONES[0]).id;

  const migas = rol === "agente_familiares"
    ? [{ texto: "Mis casos", to: "/feminicidio/mis-casos" }, { texto: caso.id }]
    : [{ texto: "Casos de feminicidio", to: "/feminicidio/casos" }, { texto: caso.id }];

  const pestanas = [
    { id: "resumen", texto: "Resumen" },
    { id: "registro", texto: "Registro del caso", n: `${progreso.completas}/${progreso.total}` },
    { id: "contactos", texto: "Contactos", n: caso.llamadas.length },
    { id: "tareas", texto: "Tareas", n: tareasDelCaso(caso).pendientes.length || undefined },
    { id: "trazabilidad", texto: "Trazabilidad", n: caso.eventos.length },
  ];

  const esSupervision = rol === "supervision";

  return (
    <div>
      <BarraPrototipo />

      <nav className="text-xs text-gray-400 mb-2 flex items-center gap-1.5" aria-label="Ruta de navegación">
        {migas.map((m, i) => (
          <span key={i} className="flex items-center gap-1.5">{m.to ? <Link to={m.to} className="hover:text-violet-600">{m.texto}</Link> : <span className="text-gray-600">{m.texto}</span>}{i < migas.length - 1 && <span>/</span>}</span>
        ))}
      </nav>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{nombreVictima(caso)}</h1>
              <BadgeEstadoFem estado={caso.estado} />
              <BadgePrioridad prioridad={caso.prioridad} />
              {caso.llamadaActiva && !esAgente && <Pastilla tono="emerald">● Llamada en curso</Pastilla>}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-medium text-gray-700">{caso.id}</span> · {documentoVictima(caso)} · {lugarDelHecho(caso)} · hecho el {fmtFecha(fechaDelHecho(caso))} · abierto {hace(caso.creadoEn)}
            </p>
            <div className="mt-3"><Alertas alertas={alertasDelCaso(caso)} max={6} /></div>
          </div>
          <div className="flex flex-col items-end gap-3">
            {caso.asignacion ? (
              <div className="flex items-center gap-2.5">
                <Avatar nombre={caso.asignacion.agenteNombre} />
                <div><p className="text-sm font-medium text-gray-900 leading-tight">{caso.asignacion.agenteNombre}</p><p className="text-xs text-gray-400">Agente de familiares · desde {fmtFecha(caso.asignacion.fecha)}</p></div>
              </div>
            ) : <p className="text-xs text-gray-400">{caso.estado === "devuelto" ? "En manos del Agente Integral" : "Sin agente de familiares asignado"}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              {esSupervision && caso.estado === "pendiente_validacion" && <button onClick={() => setModal("validar")} className={btnPrimario}>Validar caso</button>}
              {esSupervision && caso.estado === "validado" && <button onClick={() => setModal("asignar")} className={btnPrimario}>Asignar a un agente</button>}
              {esSupervision && activo && <button onClick={() => setModal("reasignar")} className={btnSecundario}>Reasignar</button>}
              {esSupervision && ["cerrado_sin_consentimiento", "ciclo_concluido"].includes(caso.estado) && <button onClick={() => setModal("reabrir")} className={btnSecundario}>Reabrir caso</button>}
              {rol === "agente_integral" && caso.estado === "devuelto" && <Link to={`/feminicidio/apertura/corregir/${caso.id}`} className={btnPrimario}>Corregir apertura</Link>}
            </div>
          </div>
        </div>
        {caso.asignacion && <AvanceParalelo caso={caso} onIrARegistro={() => irASeccion(siguienteSeccion())} onIrAContactos={() => irA("contactos")} />}
      </div>

      {puedeLlamar && <div className="mb-4"><PanelLlamada caso={caso} onIniciar={() => setModal("iniciar")} onFinalizar={() => setModal("finalizar")} onIrARegistro={() => irASeccion(siguienteSeccion())} puedeSeguir={puedeSeguir} motivoNoSigue={motivoNoSigue} /></div>}
      {!puedeLlamar && caso.estado === "devuelto" && <Aviso tono="rose" className="mb-4" titulo="Devuelto por la supervisión">{caso.validacion.comentario}</Aviso>}

      <div role="tablist" aria-label="Secciones del caso" className="flex border-b border-gray-200 mb-5 overflow-x-auto">
        {pestanas.map((p) => (
          <button key={p.id} role="tab" aria-selected={tab === p.id} onClick={() => irA(p.id, p.id === "registro" ? { sec: secId } : {})}
            className={`px-4 py-2.5 text-sm border-b-2 -mb-px whitespace-nowrap transition-colors ${tab === p.id ? "border-violet-600 text-violet-700 font-semibold" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
            {p.texto}{p.n !== undefined && <span className="ml-1.5 text-xs text-gray-400">{p.n}</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === "resumen" && <TabResumen caso={caso} onIrASeccion={irASeccion} />}
        {tab === "registro" && <TabRegistro caso={caso} secId={secId} onSeleccionar={irASeccion} puedeEditar={puedeEditar} motivoNoEdita={motivoNoEdita} />}
        {tab === "contactos" && <TabContactos caso={caso} onIrASeccion={irASeccion} puedeProgramar={puedeLlamar} motivoNoProgramar={motivoNoProgramar} />}
        {tab === "tareas" && <TabTareas caso={caso} onVerTrazabilidad={() => irA("trazabilidad")} puedeSeguir={puedeSeguir} motivoNoSigue={motivoNoSigue} />}
        {tab === "trazabilidad" && <TabTrazabilidad caso={caso} onIrASeccion={irASeccion} puedeNota />}
      </div>

      {modal === "validar" && <ModalValidarCaso caso={caso} onCerrar={() => setModal(null)} onAsignarDespues={() => setModal("asignar")} />}
      {modal === "asignar" && <ModalAsignarCaso casos={[caso]} onCerrar={() => setModal(null)} />}
      {modal === "reasignar" && <ModalReasignarCaso caso={caso} onCerrar={() => setModal(null)} />}
      {modal === "reabrir" && <ModalReabrirCaso caso={caso} onCerrar={() => setModal(null)} />}
      {modal === "iniciar" && <ModalIniciarLlamada caso={caso} onCerrar={() => setModal(null)} onIniciada={() => (registroCompleto(caso) ? irA("contactos") : irASeccion(siguienteSeccion()))} />}
      {modal === "finalizar" && <ModalFinalizarLlamada caso={caso} onCerrar={() => setModal(null)} />}
    </div>
  );
}
