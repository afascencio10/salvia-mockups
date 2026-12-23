// «Reportes de feminicidio»: avisos de posibles casos que esperan el registro de apertura del Agente Integral.
// Aquí también se descartan los reportes que no proceden (deducción: la documentación no define este paso, ver Q-04).

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { MOTIVOS_DESCARTE } from "../../data/feminicidio/entradaSchema.js";
import { fmtFechaHora, hace } from "../../data/feminicidio/logica.js";
import { Encabezado, BarraPrototipo, Pastilla, Modal, Aviso } from "./ui.jsx";
import { btnPrimario, btnSecundario, inputBase } from "./estilos.js";

const ESTADOS = {
  por_registrar: { etiqueta: "Por registrar", tono: "amber" },
  registrado: { etiqueta: "Registrado", tono: "emerald" },
  descartado: { etiqueta: "Descartado", tono: "gray" },
};

function ModalDescartar({ reporte, onCerrar, onConfirmar }) {
  const [motivo, setMotivo] = useState(MOTIVOS_DESCARTE[0]);
  const [detalle, setDetalle] = useState("");
  return (
    <Modal
      titulo={`Descartar el reporte ${reporte.id}`}
      subtitulo="El reporte queda en el historial con el motivo. No se abre ningún caso."
      onCerrar={onCerrar}
      pie={<>
        <button onClick={onCerrar} className={btnSecundario}>Cancelar</button>
        <button onClick={() => onConfirmar(motivo, detalle)} disabled={motivo === "Otro motivo" && !detalle.trim()} className={btnPrimario}>Descartar reporte</button>
      </>}
    >
      <label className="block text-xs font-medium text-gray-700 mb-1">Motivo</label>
      <select value={motivo} onChange={(e) => setMotivo(e.target.value)} className={inputBase}>
        {MOTIVOS_DESCARTE.map((m) => <option key={m}>{m}</option>)}
      </select>
      <label className="block text-xs font-medium text-gray-700 mb-1 mt-4">Explicación {motivo === "Otro motivo" ? "(obligatoria)" : "(opcional)"}</label>
      <textarea value={detalle} onChange={(e) => setDetalle(e.target.value)} rows={3} className={inputBase} />
      <Aviso tono="gray" className="mt-4">La documentación no define si un reporte se puede descartar ni quién lo decide. Lo dejamos como una acción del Agente Integral para el prototipo.</Aviso>
    </Modal>
  );
}

export default function ReportesFeminicidio() {
  const { reportes, rol, acciones, duplicadosDe, reportesDuplicadosDe } = useFem();
  const navigate = useNavigate();
  const [filtro, setFiltro] = useState("por_registrar");
  const [busqueda, setBusqueda] = useState("");
  const [descartando, setDescartando] = useState(null);
  const esAI = rol === "agente_integral";

  const conteo = useMemo(() => ({
    por_registrar: reportes.filter((r) => r.estado === "por_registrar").length,
    registrado: reportes.filter((r) => r.estado === "registrado").length,
    descartado: reportes.filter((r) => r.estado === "descartado").length,
    todos: reportes.length,
  }), [reportes]);

  const filas = reportes.filter((r) => {
    if (filtro !== "todos" && r.estado !== filtro) return false;
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    const v = r.valores;
    return [r.id, v.rp_victima_nombre, v.rp_victima_documento, v.rp_municipio, v.rp_departamento].some((x) => String(x || "").toLowerCase().includes(q));
  });

  const pestana = (id, texto) => (
    <button key={id} onClick={() => setFiltro(id)}
      className={`px-3.5 py-2 text-sm border-b-2 transition-colors ${filtro === id ? "border-violet-600 text-violet-700 font-semibold" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
      {texto} <span className="ml-1 text-xs text-gray-400">{conteo[id]}</span>
    </button>
  );

  return (
    <div>
      <BarraPrototipo />
      <Encabezado
        titulo="Reportes de feminicidio"
        subtitulo="Avisos de posibles feminicidios que llegan a SALVIA. El Agente Integral los revisa y, si proceden, abre el caso con el registro de datos mínimos."
        acciones={<>
          <Link to="/feminicidio/reportar" className={btnSecundario}>+ Nuevo reporte</Link>
          <Link to="/feminicidio/apertura" className={btnPrimario} title="Para casos detectados sin un reporte previo">Abrir caso sin reporte</Link>
        </>}
      />
      {!esAI && <Aviso tono="sky" className="mb-4">Abrir un caso o descartar un reporte lo hace el <strong>Agente Integral</strong>. Cambie el rol en la barra del prototipo para probarlo.</Aviso>}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pr-4">
          <div className="flex">{pestana("por_registrar", "Por registrar")}{pestana("registrado", "Registrados")}{pestana("descartado", "Descartados")}{pestana("todos", "Todos")}</div>
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar reporte, nombre o documento" className={`${inputBase} !w-72 shrink-0 my-2`} />
        </div>

        {filas.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No hay reportes en esta vista.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filas.map((r) => {
              const v = r.valores;
              const dups = v.rp_victima_documento ? [...duplicadosDe(v.rp_victima_documento), ...reportesDuplicadosDe(v.rp_victima_documento, r.id)] : [];
              const est = ESTADOS[r.estado];
              return (
                <div key={r.id} className="grid grid-cols-[1.1fr_1.4fr_1.1fr_1.2fr_auto] gap-4 px-5 py-4 items-start hover:bg-gray-50/60">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{r.id}</p>
                    <p className="text-xs text-gray-400">{fmtFechaHora(r.creadoEn)} · {hace(r.creadoEn)}</p>
                    <div className="mt-1.5"><Pastilla tono={est.tono}>{est.etiqueta}</Pastilla></div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{v.rp_victima_nombre || "Víctima sin identificar"}</p>
                    <p className="text-xs text-gray-500">{v.rp_victima_documento ? `Doc. ${v.rp_victima_documento}` : "Sin documento"} · {v.rp_municipio}, {v.rp_departamento}</p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{v.rp_descripcion}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Canal</p>
                    <p className="text-sm text-gray-700">{v.rp_canal}</p>
                    {r.estado === "descartado" && <p className="text-xs text-gray-500 mt-1">Motivo: {r.descarte.motivo}</p>}
                    {r.estado === "registrado" && <Link to={`/feminicidio/casos/${r.casoId}`} className="text-xs text-violet-600 hover:underline">Caso {r.casoId}</Link>}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {v.rp_riesgo === "Sí" && <Pastilla tono="rose">Riesgo inmediato</Pastilla>}
                    {v.rp_ninos === "Sí" && <Pastilla tono="violet">Niñas, niños o adolescentes</Pastilla>}
                    {dups.length > 0 && <Pastilla tono="amber" title={dups.map((d) => d.id).join(", ")}>Posible duplicado</Pastilla>}
                    {v.rp_riesgo !== "Sí" && v.rp_ninos !== "Sí" && dups.length === 0 && <span className="text-xs text-gray-300">Sin alertas</span>}
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    {r.estado === "por_registrar" && (
                      <>
                        <button disabled={!esAI} onClick={() => navigate(`/feminicidio/apertura/${r.id}`)} className={btnPrimario} title={esAI ? "" : "Lo hace el Agente Integral"}>Abrir caso</button>
                        <button disabled={!esAI} onClick={() => setDescartando(r)} className={btnSecundario}>Descartar</button>
                      </>
                    )}
                    {r.estado === "registrado" && <Link to={`/feminicidio/casos/${r.casoId}`} className={btnSecundario}>Ver caso</Link>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {descartando && (
        <ModalDescartar reporte={descartando} onCerrar={() => setDescartando(null)}
          onConfirmar={(motivo, detalle) => { acciones.descartarReporte(descartando.id, motivo, detalle); setDescartando(null); }} />
      )}
    </div>
  );
}
