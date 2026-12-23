// Seguimientos recurrentes del caso (N-05): el mismo formulario se repite llamada tras llamada.
// La tabla permite ver cómo evoluciona el caso de un seguimiento al siguiente.

import { Link } from "react-router-dom";
import { diasEntre, fmtFecha, fmtFechaHora, hoyISO, proximoSeguimiento } from "../../../data/feminicidio/logica.js";
import { Aviso, Pastilla, Tarjeta } from "../ui.jsx";
import { btnPrimario } from "../estilos.js";

export default function TabSeguimientos({ caso, puedeSeguir, motivoNoSigue, llamadaActiva }) {
  const hoy = hoyISO();
  const prox = proximoSeguimiento(caso);
  const d = prox ? diasEntre(hoy, prox) : null;
  const lista = caso.seguimientos.slice().reverse();
  const borrador = caso.seguimientos.find((s) => s.estado === "borrador");
  const cerrados = caso.seguimientos.filter((s) => s.estado === "cerrado").length;
  const seguimientoPosible = caso.estado === "en_atencion";

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-[1fr_20rem] gap-5">
        <Tarjeta titulo="Seguimiento recurrente" descripcion="Se diligencia en cada llamada, desde la primera, sin esperar a que el registro del caso esté completo. Los módulos 2 a 5 arrancan con lo ya registrado, para actualizarlo y no repetirlo.">
          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/feminicidio/casos/${caso.id}/seguimiento`} aria-disabled={!puedeSeguir}
              className={`${btnPrimario} ${puedeSeguir ? "" : "opacity-40 pointer-events-none"}`}>
              {borrador && llamadaActiva ? `Continuar el seguimiento ${borrador.n}` : "Registrar seguimiento"}
            </Link>
            <p className="text-xs text-gray-500 flex-1 min-w-[12rem]">{puedeSeguir ? "Hay una llamada en curso: puede registrar el seguimiento ahora." : motivoNoSigue}</p>
          </div>
          {!seguimientoPosible && caso.estado === "asignado" && <Aviso tono="gray" className="mt-4">El seguimiento se habilita con la primera llamada efectiva. No hace falta completar el registro ni tener el consentimiento: el registro del caso y el seguimiento avanzan en paralelo.</Aviso>}
        </Tarjeta>
        <Tarjeta titulo="Próximo seguimiento" cuerpoClase="p-5">
          {prox
            ? <><p className="text-2xl font-bold text-gray-900">{fmtFecha(prox)}</p><p className={`text-sm mt-0.5 ${d < 0 ? "text-rose-600" : d <= 3 ? "text-amber-600" : "text-gray-500"}`}>{d < 0 ? `Vencido hace ${-d} día(s)` : d === 0 ? "Es hoy" : `Faltan ${d} día(s)`}</p></>
            : <p className="text-sm text-gray-400">Sin fecha. El agente la propone al cerrar cada seguimiento.</p>}
          <p className="text-[11px] text-gray-400 mt-3">{cerrados} seguimiento(s) registrado(s). La periodicidad no está definida en la documentación; el prototipo propone 15 días.</p>
        </Tarjeta>
      </div>

      <Tarjeta titulo="Historial de seguimientos" cuerpoClase="p-0">
        {lista.length === 0 ? <p className="py-10 text-center text-sm text-gray-400">Todavía no hay seguimientos.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                <tr>{["N.º", "Fecha", "Agente", "Actuaciones", "Barreras abiertas", "Medidas de emergencia", "Próximo", ""].map((h) => <th key={h} className="text-left font-semibold px-4 py-2.5 whitespace-nowrap">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lista.map((s) => {
                  const abiertas = (s.bloques?.s3_barreras || []).filter((b) => b.estado !== "Superada").length;
                  const me = (s.bloques?.s4_me || []).length;
                  const acts = s.valores.s6_actuaciones || [];
                  return (
                    <tr key={s.id} className="align-top hover:bg-gray-50/60">
                      <td className="px-4 py-3 font-semibold text-gray-900">{s.n} {s.estado === "borrador" && <Pastilla tono="amber">Borrador</Pastilla>}</td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{fmtFechaHora(s.fecha)}</td>
                      <td className="px-4 py-3 text-gray-700">{s.agenteNombre}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs">{acts.length ? acts.join(", ") : <span className="text-gray-300">—</span>}</td>
                      <td className="px-4 py-3 text-gray-700">{s.estado === "cerrado" ? abiertas : "—"}</td>
                      <td className="px-4 py-3 text-gray-700">{s.estado === "cerrado" ? me : "—"}</td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{s.valores.s6_proximo ? fmtFecha(s.valores.s6_proximo) : "—"}</td>
                      <td className="px-4 py-3 text-right"><Link to={`/feminicidio/casos/${caso.id}/seguimiento/${s.id}`} className="text-violet-600 hover:underline whitespace-nowrap">{s.estado === "borrador" ? "Retomar" : "Ver"}</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>
    </div>
  );
}
