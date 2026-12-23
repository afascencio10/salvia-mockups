// Franja con los DOS avances del caso, que corren en paralelo (N-08): el registro de 13 secciones y el seguimiento
// llamada tras llamada. Cualquier sección habilitada se diligencia en cualquier llamada, también cuando ya se hace
// seguimiento; solo el consentimiento (0.2) condiciona las demás secciones. Se muestra desde que el caso tiene agente.

import {
  ESTADOS_ACTIVOS, SECCIONES, diasEntre, estadoSeccion, fmtFecha, hoyISO, progresoRegistro, proximoSeguimiento, seccionBloqueada,
} from "../../../data/feminicidio/logica.js";

const textoDias = (d) => (d < 0 ? `vencido hace ${-d} día(s)` : d === 0 ? "hoy" : `en ${d} día(s)`);

export default function AvanceParalelo({ caso, onIrARegistro, onIrASeguimientos }) {
  const hoy = hoyISO();
  const p = progresoRegistro(caso);
  const siguiente = SECCIONES.find((s) => estadoSeccion(caso, s.id) !== "completa" && !seccionBloqueada(caso, s));
  const aut = caso.registro.valores.m0_2_autoriza;
  const hechos = caso.seguimientos.filter((s) => s.estado === "cerrado").length;
  const borradores = caso.seguimientos.filter((s) => s.estado === "borrador").length;
  const prox = proximoSeguimiento(caso);
  const d = prox ? diasEntre(hoy, prox) : null;
  const hayContacto = caso.llamadas.some((l) => l.resultado === "efectiva");
  const cerrado = !ESTADOS_ACTIVOS.includes(caso.estado); // cerrado sin consentimiento o ciclo concluido: no se trabaja hasta que se reabra

  let notaRegistro;
  if (p.completas === p.total) notaRegistro = cerrado ? "Completo al momento del cierre." : "Completo. Las secciones se pueden seguir corrigiendo.";
  else if (cerrado && aut !== "No") notaRegistro = `Quedó incompleto al cerrar el caso: faltaban ${p.total - p.completas} sección(es). Se retoma si la supervisión lo reabre.`;
  else if (aut === "No") notaRegistro = "La familia no autorizó: no se habilitan más secciones.";
  else if (aut !== "Sí") notaRegistro = "Las demás secciones se habilitan cuando la familia autorice (0.2).";
  else notaRegistro = `${p.preguardadas ? `${p.preguardadas} preguardada(s) · ` : ""}Siguiente sugerida: ${siguiente.codigo} ${siguiente.titulo}`;

  let notaSeguimiento;
  if (cerrado) notaSeguimiento = `Caso cerrado: no se registran seguimientos hasta que la supervisión lo reabra.${hechos ? ` Hubo ${hechos} realizado(s).` : ""}`;
  else if (prox) notaSeguimiento = `Próximo: ${fmtFecha(prox)} · ${textoDias(d)}`;
  else if (!hayContacto) notaSeguimiento = "Se puede registrar desde la primera llamada, sin esperar al registro.";
  else if (hechos === 0) notaSeguimiento = "Aún no hay seguimientos: se puede registrar en esta o en la próxima llamada.";
  else notaSeguimiento = "Sin fecha del próximo seguimiento.";
  const tonoProx = cerrado || d === null ? "text-gray-500" : d < 0 ? "text-rose-600" : d <= 3 ? "text-amber-600" : "text-gray-500";

  const caja = "text-left border border-gray-200 rounded-lg px-4 py-3 hover:border-violet-300 hover:bg-violet-50/30 transition-colors";
  return (
    <div className="mt-4 pt-4 border-t border-gray-100" aria-label="Avance del registro y del seguimiento">
      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">{cerrado ? "Dos avances · como quedaron al cerrar el caso" : "Dos avances en paralelo · se trabajan en cualquier llamada"}</p>
      <div className="grid md:grid-cols-2 gap-3">
        <button type="button" onClick={onIrARegistro} className={caja}>
          <span className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-gray-700">Registro del caso</span>
            <span className="text-sm font-semibold text-gray-900 tabular-nums">{p.completas}/{p.total} secciones</span>
          </span>
          <span className="block mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden"><span className={`block h-full ${p.completas === p.total ? "bg-emerald-500" : "bg-violet-500"}`} style={{ width: `${p.pct}%` }} /></span>
          <span className="block text-xs text-gray-500 mt-2">{notaRegistro}</span>
        </button>
        <button type="button" onClick={onIrASeguimientos} className={caja}>
          <span className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-gray-700">Seguimiento</span>
            <span className="text-sm font-semibold text-gray-900 tabular-nums">{hechos} realizado(s){borradores ? ` · ${borradores} en borrador` : ""}</span>
          </span>
          <span className="flex items-center gap-1 mt-2.5" aria-hidden="true">
            {hechos === 0 ? <span className="h-1.5 flex-1 rounded-full bg-gray-100" /> : Array.from({ length: Math.min(hechos, 12) }, (_, i) => <span key={i} className="h-1.5 flex-1 rounded-full bg-emerald-500" />)}
          </span>
          <span className={`block text-xs mt-2 ${tonoProx}`}>{notaSeguimiento}</span>
        </button>
      </div>
    </div>
  );
}
