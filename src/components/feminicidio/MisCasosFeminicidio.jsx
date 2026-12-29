// Lista de casos del agente de familiares (N-03). Cada agente ve solo los casos que la supervisión le asignó.
// La pestaña «Agenda de seguimientos» ordena el trabajo por la fecha del próximo seguimiento.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { PERSONAS_FEM } from "../../data/feminicidio/personas.js";
import { ESTADOS_ACTIVOS, alertasDelCaso, diasEntre, documentoVictima, fmtFecha, hace, hoyISO, lugarDelHecho, nombreVictima, progresoRegistro, proximoSeguimiento, registroCompleto, ultimoContacto } from "../../data/feminicidio/logica.js";
import { Encabezado, BarraPrototipo, BadgeEstadoFem, BadgePrioridad, Alertas, Aviso, Pastilla } from "./ui.jsx";
import { btnPrimario, btnSecundario } from "./estilos.js";

const FILTROS = [
  { id: "activos", etiqueta: "Activos", f: (c) => ESTADOS_ACTIVOS.includes(c.estado) },
  { id: "sin_contacto", etiqueta: "Sin primer contacto", f: (c) => c.estado === "asignado" },
  // Registro y seguimiento corren en paralelo (N-08): un mismo caso puede estar en los dos filtros.
  { id: "registro", etiqueta: "Registro pendiente", f: (c) => c.estado === "en_atencion" && !registroCompleto(c) },
  { id: "seguimiento", etiqueta: "Seguimiento por atender", f: (c) => c.estado === "en_atencion" && !!proximoSeguimiento(c) && diasEntre(hoyISO(), proximoSeguimiento(c)) <= 3 },
  { id: "cerrados", etiqueta: "Cerrados", f: (c) => ["cerrado_sin_consentimiento", "ciclo_concluido"].includes(c.estado) },
];

/** Urgencia para ordenar: seguimientos vencidos, luego casos sin contacto, luego lo demás por fecha. */
function urgencia(c, hoy) {
  if (c.estado === "asignado") return -1;
  if (c.estado === "en_atencion") {
    const p = proximoSeguimiento(c);
    return p ? diasEntre(hoy, p) : 0;
  }
  return 100;
}

function TarjetaCaso({ c, hoy }) {
  const p = progresoRegistro(c);
  const prox = proximoSeguimiento(c);
  const uc = ultimoContacto(c);
  const llamando = !!c.llamadaActiva;
  const hechos = c.seguimientos.filter((s) => s.estado === "cerrado").length;
  const dProx = prox ? diasEntre(hoy, prox) : null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col gap-3 hover:border-violet-300 transition-colors">
      <div>
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          <Link to={`/feminicidio/casos/${c.id}`} className="text-xs font-semibold text-violet-700 hover:underline mr-1">{c.id}</Link>
          <BadgeEstadoFem estado={c.estado} />
          <BadgePrioridad prioridad={c.prioridad} />
          {llamando && <Pastilla tono="emerald">● Llamada en curso</Pastilla>}
        </div>
        <p className="text-base font-semibold text-gray-900 leading-snug">{nombreVictima(c)}</p>
        <p className="text-xs text-gray-500 mt-0.5">{documentoVictima(c)} · {lugarDelHecho(c)}</p>
      </div>
      <Alertas alertas={alertasDelCaso(c, hoy)} max={3} />
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="text-gray-400 mb-1">Registro del caso</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-violet-500" style={{ width: `${p.pct}%` }} /></div>
            <span className="text-gray-600 tabular-nums">{p.completas}/{p.total}</span>
          </div>
        </div>
        <div>
          <p className="text-gray-400">Último contacto</p>
          <p className="text-gray-700">{uc ? hace(uc) : "Aún sin contacto"}</p>
        </div>
        <div className="col-span-2">
          <p className="text-gray-400">Seguimiento · {hechos} realizado(s)</p>
          <p className={dProx === null ? "text-gray-700" : dProx < 0 ? "text-rose-600" : dProx <= 3 ? "text-amber-600" : "text-gray-700"}>
            {c.estado === "en_atencion"
              ? (prox ? `Próximo ${fmtFecha(prox)} · ${dProx < 0 ? `vencido hace ${-dProx} día(s)` : dProx === 0 ? "hoy" : `en ${dProx} día(s)`}` : "Sin fecha definida")
              : c.estado === "asignado" ? "Se puede registrar desde la primera llamada" : "—"}
          </p>
        </div>
      </div>
      <div className="flex gap-2 pt-1 mt-auto">
        <Link to={`/feminicidio/casos/${c.id}`} className={`${btnPrimario} flex-1`}>Abrir caso</Link>
      </div>
    </div>
  );
}

export default function MisCasosFeminicidio() {
  const { casos, persona, rol, acciones } = useFem();
  const [pestana, setPestana] = useState("casos");
  const [filtro, setFiltro] = useState("activos");
  const hoy = hoyISO();

  const mios = useMemo(() => casos.filter((c) => c.asignacion?.agenteId === persona.id), [casos, persona.id]);

  const resumen = useMemo(() => ({
    activos: mios.filter((c) => ESTADOS_ACTIVOS.includes(c.estado)).length,
    sinContacto: mios.filter((c) => c.estado === "asignado").length,
    vencidos: mios.filter((c) => c.estado === "en_atencion" && proximoSeguimiento(c) && diasEntre(hoy, proximoSeguimiento(c)) < 0).length,
    hoy: mios.filter((c) => c.estado === "en_atencion" && proximoSeguimiento(c) && diasEntre(hoy, proximoSeguimiento(c)) >= 0 && diasEntre(hoy, proximoSeguimiento(c)) <= 3).length,
  }), [mios, hoy]);

  const lista = useMemo(() => {
    const def = FILTROS.find((x) => x.id === filtro);
    return mios.filter(def.f).sort((a, b) => urgencia(a, hoy) - urgencia(b, hoy) || (a.prioridad === "alta" ? -1 : 1));
  }, [mios, filtro, hoy]);

  const agenda = useMemo(() => mios
    .filter((c) => c.estado === "en_atencion" && proximoSeguimiento(c))
    .sort((a, b) => proximoSeguimiento(a).localeCompare(proximoSeguimiento(b))), [mios]);
  const pendientesDeRegistro = useMemo(() => mios.filter((c) => c.estado === "asignado" || (c.estado === "en_atencion" && !registroCompleto(c))), [mios]);

  if (rol !== "agente_familiares") {
    return (
      <div>
        <BarraPrototipo />
        <Encabezado titulo="Mis casos de feminicidio" subtitulo="Casos asignados a cada agente de familiares." />
        <Aviso tono="sky" titulo="Esta lista es personal de cada agente de familiares">
          <p>La supervisión ve todos los casos en <Link className="underline" to="/feminicidio/casos">Casos de feminicidio</Link>.</p>
          <button className={`${btnPrimario} mt-3`} onClick={() => acciones.cambiarPersona("agente_familiares", PERSONAS_FEM.agente_familiares[0].id)}>Ver como {PERSONAS_FEM.agente_familiares[0].nombre}</button>
        </Aviso>
      </div>
    );
  }

  const tarjeta = (titulo, valor, tono, nota) => (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
      <p className="text-xs text-gray-500">{titulo}</p>
      <p className={`text-2xl font-bold ${tono}`}>{valor}</p>
      {nota && <p className="text-[11px] text-gray-400">{nota}</p>}
    </div>
  );

  const pest = (id, texto, n) => (
    <button key={id} onClick={() => setPestana(id)} className={`px-3.5 py-2.5 text-sm border-b-2 transition-colors ${pestana === id ? "border-violet-600 text-violet-700 font-semibold" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
      {texto} <span className="ml-1 text-xs text-gray-400">{n}</span>
    </button>
  );

  return (
    <div>
      <BarraPrototipo />
      <Encabezado titulo="Mis casos de feminicidio" subtitulo={`Casos asignados a ${persona.nombre}. Cada caso tiene un único agente de familiares.`} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {tarjeta("Casos activos", resumen.activos, "text-gray-900")}
        {tarjeta("Sin primer contacto", resumen.sinContacto, "text-violet-600", "Recién asignados")}
        {tarjeta("Seguimientos vencidos", resumen.vencidos, "text-rose-600")}
        {tarjeta("Seguimientos en 3 días", resumen.hoy, "text-amber-600")}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="flex border-b border-gray-100">{pest("casos", "Mis casos", mios.length)}{pest("agenda", "Agenda de seguimientos", new Set([...agenda, ...pendientesDeRegistro].map((c) => c.id)).size)}</div>

        {pestana === "casos" && (
          <div className="p-5">
            <div className="flex flex-wrap gap-2 mb-4">
              {FILTROS.map((f) => {
                const n = mios.filter(f.f).length;
                return (
                  <button key={f.id} onClick={() => setFiltro(f.id)} className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${filtro === f.id ? "bg-violet-600 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:border-violet-300"}`}>
                    {f.etiqueta} <span className="opacity-70 ml-0.5">{n}</span>
                  </button>
                );
              })}
            </div>
            {lista.length === 0
              ? <p className="py-12 text-center text-sm text-gray-400">No hay casos en este filtro.</p>
              : <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{lista.map((c) => <TarjetaCaso key={c.id} c={c} hoy={hoy} />)}</div>}
          </div>
        )}

        {pestana === "agenda" && (
          <div className="p-5 space-y-6">
            <section>
              <h2 className="text-sm font-semibold text-gray-900 mb-1">Primer contacto y registro del caso</h2>
              <p className="text-xs text-gray-500 mb-3">Casos que esperan el primer contacto o tienen secciones del registro por completar. Se avanza en cualquier llamada, junto con el seguimiento.</p>
              {pendientesDeRegistro.length === 0 ? <p className="text-sm text-gray-400">No hay casos en esta etapa.</p> : (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl">
                  {pendientesDeRegistro.map((c) => {
                    const p = progresoRegistro(c);
                    return (
                      <div key={c.id} className="flex items-center gap-4 px-4 py-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{c.id} · {nombreVictima(c)}</p>
                          <p className="text-xs text-gray-500">{c.estado === "asignado" ? `Pendiente del primer contacto${proximoSeguimiento(c) ? ` · programado para el ${fmtFecha(proximoSeguimiento(c))}` : ""}` : `Registro del caso ${p.completas}/${p.total} · ${c.seguimientos.filter((s) => s.estado === "cerrado").length} seguimiento(s) hecho(s)`}</p>
                        </div>
                        <BadgePrioridad prioridad={c.prioridad} />
                        <Link to={`/feminicidio/casos/${c.id}`} className={btnSecundario}>Abrir</Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
            <section>
              <h2 className="text-sm font-semibold text-gray-900 mb-1">Próximos seguimientos</h2>
              <p className="text-xs text-gray-500 mb-3">Es la fecha del contacto que el agente programa en la pestaña «Contactos» del caso o, si no hay ninguno, la que propuso al cerrar el último seguimiento (la documentación no fija la periodicidad).</p>
              {agenda.length === 0 ? <p className="text-sm text-gray-400">No hay seguimientos programados.</p> : (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl">
                  {agenda.map((c) => {
                    const d = diasEntre(hoy, proximoSeguimiento(c));
                    return (
                      <div key={c.id} className="flex items-center gap-4 px-4 py-3">
                        <div className="w-28 flex-shrink-0">
                          <p className="text-sm font-semibold text-gray-900">{fmtFecha(proximoSeguimiento(c))}</p>
                          <p className={`text-xs ${d < 0 ? "text-rose-600" : d <= 3 ? "text-amber-600" : "text-gray-400"}`}>{d < 0 ? `vencido hace ${-d} día(s)` : d === 0 ? "hoy" : `en ${d} día(s)`}</p>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{c.id} · {nombreVictima(c)}</p>
                          <p className="text-xs text-gray-500">{c.seguimientos.filter((s) => s.estado === "cerrado").length} seguimiento(s) realizados · último contacto {hace(ultimoContacto(c))}</p>
                        </div>
                        <Link to={`/feminicidio/casos/${c.id}`} className={btnSecundario}>Abrir</Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
