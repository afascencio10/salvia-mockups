// Tabla de casos de feminicidio (N-01): aquí cae el caso al abrirse. La supervisión lo valida y lo asigna
// a un único agente de familiares (N-06, N-07). También sirve para reasignar y reabrir.

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { ESTADOS_ACTIVOS, alertasDelCaso, documentoVictima, fmtFecha, hace, lugarDelHecho, nombreVictima, progresoRegistro, proximoSeguimiento, ultimoContacto, diasEntre, hoyISO } from "../../data/feminicidio/logica.js";
import { Encabezado, BarraPrototipo, BadgeEstadoFem, BadgePrioridad, Alertas, Aviso, Avatar } from "./ui.jsx";
import { ModalValidarCaso, ModalAsignarCaso, ModalReasignarCaso, ModalReabrirCaso } from "./ModalesSupervision.jsx";
import { btnPrimario, btnSecundario, inputBase } from "./estilos.js";

const VISTAS = [
  { id: "por_validar", etiqueta: "Por validar", estados: ["pendiente_validacion"] },
  { id: "por_asignar", etiqueta: "Por asignar", estados: ["validado"] },
  { id: "devueltos", etiqueta: "Devueltos", estados: ["devuelto"] },
  { id: "en_atencion", etiqueta: "En atención", estados: ESTADOS_ACTIVOS },
  { id: "cerrados", etiqueta: "Cerrados", estados: ["cerrado_sin_consentimiento", "ciclo_concluido"] },
  { id: "todos", etiqueta: "Todos", estados: null },
];

const ultimaActividad = (c) => c.eventos[c.eventos.length - 1]?.ts || c.creadoEn;

function Barra({ completas, total }) {
  return (
    <div className="flex items-center gap-2" title={`${completas} de ${total} secciones completas`}>
      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-violet-500" style={{ width: `${(completas / total) * 100}%` }} /></div>
      <span className="text-xs text-gray-500 tabular-nums">{completas}/{total}</span>
    </div>
  );
}

export default function CasosFeminicidio() {
  const { casos, rol } = useFem();
  const navigate = useNavigate();
  const [vista, setVista] = useState("por_validar");
  const [busqueda, setBusqueda] = useState("");
  const [filtroAgente, setFiltroAgente] = useState("");
  const [soloPrioridad, setSoloPrioridad] = useState(false);
  const [seleccion, setSeleccion] = useState([]);
  const [validando, setValidando] = useState(null);
  const [asignandoIds, setAsignandoIds] = useState(null);
  const [reasignando, setReasignando] = useState(null);
  const [reabriendo, setReabriendo] = useState(null);

  const esSupervision = rol === "supervision";
  const hoy = hoyISO();

  const conteo = useMemo(() => {
    const c = {};
    for (const v of VISTAS) c[v.id] = v.estados ? casos.filter((x) => v.estados.includes(x.estado)).length : casos.length;
    return c;
  }, [casos]);

  const resumen = useMemo(() => ({
    riesgo: casos.filter((c) => c.prioridad === "alta" && !["cerrado_sin_consentimiento", "ciclo_concluido"].includes(c.estado)).length,
    vencidos: casos.filter((c) => c.estado === "en_atencion" && proximoSeguimiento(c) && diasEntre(hoy, proximoSeguimiento(c)) < 0).length,
    sinContacto: casos.filter((c) => c.estado === "asignado").length,
  }), [casos, hoy]);

  const agentes = useMemo(() => {
    const m = new Map();
    casos.forEach((c) => c.asignacion && m.set(c.asignacion.agenteId, c.asignacion.agenteNombre));
    return [...m.entries()];
  }, [casos]);

  const filas = useMemo(() => {
    const v = VISTAS.find((x) => x.id === vista);
    const q = busqueda.trim().toLowerCase();
    const lista = casos.filter((c) => {
      if (v.estados && !v.estados.includes(c.estado)) return false;
      if (filtroAgente && c.asignacion?.agenteId !== filtroAgente) return false;
      if (soloPrioridad && c.prioridad !== "alta") return false;
      if (!q) return true;
      return [c.id, nombreVictima(c), documentoVictima(c), lugarDelHecho(c), c.asignacion?.agenteNombre].some((x) => String(x || "").toLowerCase().includes(q));
    });
    const pendientes = ["por_validar", "por_asignar", "devueltos"].includes(vista);
    return lista.sort((a, b) => {
      if (a.prioridad !== b.prioridad) return a.prioridad === "alta" ? -1 : 1;
      return pendientes ? a.creadoEn.localeCompare(b.creadoEn) : ultimaActividad(b).localeCompare(ultimaActividad(a));
    });
  }, [casos, vista, busqueda, filtroAgente, soloPrioridad]);

  const seleccionables = vista === "por_asignar" ? filas.map((c) => c.id) : [];
  const todosMarcados = seleccionables.length > 0 && seleccionables.every((id) => seleccion.includes(id));
  const alternar = (id) => setSeleccion((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const cambiarVista = (id) => { setVista(id); setSeleccion([]); };

  const casosAsignando = asignandoIds ? casos.filter((c) => asignandoIds.includes(c.id)) : [];
  const GRID = vista === "por_asignar"
    ? "grid-cols-[2rem_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_7.5rem]"
    : "grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_7.5rem]";

  const tarjeta = (titulo, valor, tono, onClick) => (
    <button onClick={onClick} className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-left hover:border-violet-300 transition-colors shadow-sm">
      <span className="text-xs text-gray-500">{titulo}</span>
      <span className={`text-2xl font-bold ${tono}`}>{valor}</span>
    </button>
  );

  const pestana = (v) => (
    <button key={v.id} onClick={() => cambiarVista(v.id)}
      className={`px-3.5 py-2.5 text-sm border-b-2 whitespace-nowrap transition-colors ${vista === v.id ? "border-violet-600 text-violet-700 font-semibold" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
      {v.etiqueta} <span className={`ml-1 text-xs ${v.id === "por_validar" && conteo[v.id] ? "text-amber-600 font-semibold" : "text-gray-400"}`}>{conteo[v.id]}</span>
    </button>
  );

  return (
    <div>
      <BarraPrototipo />
      <Encabezado
        titulo="Casos de feminicidio"
        subtitulo="Todos los casos abiertos por el Agente Integral. La supervisión valida los datos mínimos y asigna cada caso a un único agente de familiares."
        acciones={<Link to="/feminicidio/reportes" className={btnSecundario}>Ver reportes</Link>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {tarjeta("Por validar", conteo.por_validar, "text-amber-600", () => cambiarVista("por_validar"))}
        {tarjeta("Validados por asignar", conteo.por_asignar, "text-sky-600", () => cambiarVista("por_asignar"))}
        {tarjeta("Asignados sin primer contacto", resumen.sinContacto, "text-violet-600", () => cambiarVista("en_atencion"))}
        {tarjeta("Seguimientos vencidos", resumen.vencidos, "text-rose-600", () => cambiarVista("en_atencion"))}
      </div>

      {!esSupervision && <Aviso tono="sky" className="mb-4">Validar, asignar, reasignar y reabrir lo hace la <strong>Supervisión de familiares</strong>. Cambie el rol en la barra del prototipo para probarlo.</Aviso>}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pr-4">
          <div className="flex overflow-x-auto">{VISTAS.map(pestana)}</div>
          <div className="flex items-center gap-2 py-2">
            <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar caso, nombre o documento" className={`${inputBase} !w-72 shrink-0`} />
            <select value={filtroAgente} onChange={(e) => setFiltroAgente(e.target.value)} className={`${inputBase} !w-44 shrink-0`} aria-label="Filtrar por agente">
              <option value="">Todos los agentes</option>
              {agentes.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
            </select>
            <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer whitespace-nowrap">
              <input type="checkbox" checked={soloPrioridad} onChange={(e) => setSoloPrioridad(e.target.checked)} className="accent-violet-600" /> Solo prioridad alta ({resumen.riesgo})
            </label>
          </div>
        </div>

        {seleccion.length > 0 && (
          <div className="flex items-center justify-between bg-violet-50 border-b border-violet-100 px-5 py-2.5">
            <p className="text-sm text-violet-900"><strong>{seleccion.length}</strong> caso(s) seleccionado(s)</p>
            <div className="flex gap-2">
              <button onClick={() => setSeleccion([])} className={btnSecundario}>Limpiar</button>
              <button onClick={() => setAsignandoIds(seleccion)} disabled={!esSupervision} className={btnPrimario}>Asignar seleccionados</button>
            </div>
          </div>
        )}

        <div className={`grid ${GRID} gap-4 px-5 py-2.5 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide`}>
          {vista === "por_asignar" && (
            <input type="checkbox" aria-label="Seleccionar todos" checked={todosMarcados} onChange={() => setSeleccion(todosMarcados ? [] : seleccionables)} className="accent-violet-600" />
          )}
          <span>Caso</span><span>Hecho</span><span>Estado</span><span>Agente</span><span>Registro y seguimiento</span><span className="text-right">Acción</span>
        </div>

        {filas.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No hay casos en esta vista.</div>
        ) : filas.map((c) => {
          const p = progresoRegistro(c);
          const prox = proximoSeguimiento(c);
          const uc = ultimoContacto(c);
          return (
            <div key={c.id} className={`grid ${GRID} gap-4 px-5 py-4 border-b border-gray-100 last:border-0 items-start hover:bg-gray-50/60 ${seleccion.includes(c.id) ? "bg-violet-50/40" : ""}`}>
              {vista === "por_asignar" && <input type="checkbox" aria-label={`Seleccionar ${c.id}`} checked={seleccion.includes(c.id)} onChange={() => alternar(c.id)} className="mt-1 accent-violet-600" />}
              <div className="min-w-0">
                <Link to={`/feminicidio/casos/${c.id}`} className="text-sm font-semibold text-violet-700 hover:underline">{c.id}</Link>
                <p className="text-sm text-gray-900 truncate">{nombreVictima(c)}</p>
                <p className="text-xs text-gray-400">{documentoVictima(c)}</p>
                <div className="mt-1"><BadgePrioridad prioridad={c.prioridad} /></div>
              </div>
              <div>
                <p className="text-sm text-gray-700">{lugarDelHecho(c)}</p>
                <p className="text-xs text-gray-400">Hecho: {fmtFecha(c.registro.valores.m1_2_fecha_hecho || c.apertura.valores.ap_fecha_hecho)}</p>
                <p className="text-xs text-gray-400">Abierto {hace(c.creadoEn)}</p>
              </div>
              <div className="flex flex-col items-start gap-1.5">
                <BadgeEstadoFem estado={c.estado} />
                <Alertas alertas={alertasDelCaso(c)} max={2} />
              </div>
              <div>
                {c.asignacion
                  ? <div className="flex items-center gap-2"><Avatar nombre={c.asignacion.agenteNombre} tamano="w-7 h-7 text-[10px]" /><div><p className="text-sm text-gray-800">{c.asignacion.agenteNombre}</p><p className="text-[11px] text-gray-400">desde {fmtFecha(c.asignacion.fecha)}</p></div></div>
                  : <span className="text-xs text-gray-400">{c.estado === "devuelto" ? "Con el Agente Integral" : "Sin asignar"}</span>}
              </div>
              <div className="space-y-1">
                {c.asignacion ? <Barra completas={p.completas} total={p.total} /> : <span className="text-xs text-gray-300">—</span>}
                {uc && <p className="text-[11px] text-gray-400">Último contacto {hace(uc)}</p>}
                {c.estado === "en_atencion" && <p className="text-[11px] text-gray-500">{c.seguimientos.filter((s) => s.estado === "cerrado").length} seguimiento(s){prox ? ` · próximo ${fmtFecha(prox)}` : ""}</p>}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                {c.estado === "pendiente_validacion" && <button disabled={!esSupervision} onClick={() => setValidando(c)} className={btnPrimario}>Validar</button>}
                {c.estado === "validado" && <button disabled={!esSupervision} onClick={() => setAsignandoIds([c.id])} className={btnPrimario}>Asignar</button>}
                {c.estado === "devuelto" && (
                  <button disabled={rol !== "agente_integral"} onClick={() => navigate(`/feminicidio/apertura/corregir/${c.id}`)} className={btnSecundario} title={rol === "agente_integral" ? "" : "Lo corrige el Agente Integral"}>Corregir apertura</button>
                )}
                {ESTADOS_ACTIVOS.includes(c.estado) && <button disabled={!esSupervision} onClick={() => setReasignando(c)} className={btnSecundario}>Reasignar</button>}
                {["cerrado_sin_consentimiento", "ciclo_concluido"].includes(c.estado) && <button disabled={!esSupervision} onClick={() => setReabriendo(c)} className={btnSecundario}>Reabrir</button>}
                <Link to={`/feminicidio/casos/${c.id}`} className="text-xs text-gray-500 hover:text-violet-600">Ver caso →</Link>
              </div>
            </div>
          );
        })}
      </div>

      {validando && (
        <ModalValidarCaso caso={validando} onCerrar={() => setValidando(null)}
          onAsignarDespues={(id) => { setValidando(null); setVista("por_asignar"); setAsignandoIds([id]); }} />
      )}
      {asignandoIds && casosAsignando.length > 0 && (
        <ModalAsignarCaso casos={casosAsignando} onCerrar={() => { setAsignandoIds(null); setSeleccion([]); }} />
      )}
      {reasignando && <ModalReasignarCaso caso={reasignando} onCerrar={() => setReasignando(null)} />}
      {reabriendo && <ModalReabrirCaso caso={reabriendo} onCerrar={() => setReabriendo(null)} />}
    </div>
  );
}
