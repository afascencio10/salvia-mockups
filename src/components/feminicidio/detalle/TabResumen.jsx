// Resumen del caso: qué sigue, datos de la apertura, familia, avance del registro y últimos movimientos.

import { Link } from "react-router-dom";
import { MODULOS_REGISTRO } from "../../../data/feminicidio/registroSchema.js";
import {
  SECCIONES, diasEntre, estadoSeccion, fmtFecha, fmtFechaHora, hace, hoyISO, progresoRegistro,
  proximoSeguimiento, seccionBloqueada, ultimoContacto,
} from "../../../data/feminicidio/logica.js";
import { Aviso, Dato, Pastilla, Tarjeta } from "../ui.jsx";

const MODULOS_CORTOS = ["Datos previos y consentimiento", "Datos iniciales e identificación", "Acceso a justicia", "Huérfanas y huérfanos", "Medidas de emergencia y dependientes", "Análisis y plan de acción"];

function QueSigue({ caso, onIrASeccion }) {
  const p = progresoRegistro(caso);
  const siguiente = SECCIONES.find((s) => estadoSeccion(caso, s.id) !== "completa" && !seccionBloqueada(caso, s));
  const prox = proximoSeguimiento(caso);
  const d = prox ? diasEntre(hoyISO(), prox) : null;
  const hechos = caso.seguimientos.filter((s) => s.estado === "cerrado").length;
  const e = caso.estado;

  if (e === "pendiente_validacion") return <Aviso tono="amber" titulo="Esperando la validación de la supervisión">La supervisión revisa los datos mínimos de la apertura. Si están completos, valida el caso y lo asigna a un agente de familiares.</Aviso>;
  if (e === "devuelto") return <Aviso tono="rose" titulo="Devuelto al Agente Integral">{caso.validacion.comentario}<p className="text-xs mt-1 text-rose-700">Lo devolvió {caso.validacion.por?.nombre} el {fmtFecha(caso.validacion.fecha)}. Cuando se corrija, vuelve a validación.</p></Aviso>;
  if (e === "validado") return <Aviso tono="sky" titulo="Validado: falta asignarlo">La supervisión validó los datos mínimos. El siguiente paso es asignarlo a un único agente de familiares.</Aviso>;
  if (e === "asignado") return <Aviso tono="violet" titulo="Pendiente del primer contacto">{caso.asignacion.agenteNombre} debe llamar a la familia. En esa llamada se genera confianza y se pide la autorización (sección 0.2). Desde la primera llamada efectiva el registro y el seguimiento avanzan a la vez: no hay que completar uno para empezar el otro.</Aviso>;
  if (e === "en_atencion") return (
    <Aviso tono={d !== null && d < 0 ? "rose" : "emerald"} titulo="En atención: el registro y el seguimiento avanzan a la vez">
      <ul className="list-disc pl-5 space-y-0.5">
        <li>
          Registro del caso: {p.completas} de {p.total} secciones.
          {siguiente ? <> Siguiente sugerida: <button onClick={() => onIrASeccion(siguiente.id)} className="underline font-medium">{siguiente.codigo} {siguiente.titulo}</button>.</> : p.completas === p.total ? " Está completo; se puede seguir corrigiendo." : " Las demás secciones siguen bloqueadas hasta que la familia autorice el registro en 0.2."}
        </li>
        <li>
          Seguimiento: {hechos} realizado(s). {prox ? `Próximo: ${fmtFecha(prox)} (${d < 0 ? `vencido hace ${-d} día(s)` : d === 0 ? "hoy" : `en ${d} día(s)`}).` : "Defina la fecha del próximo al cerrar el siguiente seguimiento."}
        </li>
      </ul>
      <p className="text-xs mt-1.5 opacity-80">Cualquier sección habilitada se diligencia en cualquier llamada, también mientras se hace seguimiento. Solo el consentimiento (0.2) condiciona las demás secciones.</p>
    </Aviso>
  );
  if (e === "cerrado_sin_consentimiento") return <Aviso tono="gray" titulo="Cerrado: la familia no autorizó el registro">{caso.cierre?.motivo} · {fmtFecha(caso.cierre?.fecha)}</Aviso>;
  return <Aviso tono="gray" titulo="Ciclo de atención concluido">{caso.cierre?.motivo}{caso.cierre?.descripcion ? `. ${caso.cierre.descripcion}` : ""} · {fmtFecha(caso.cierre?.fecha)}</Aviso>;
}

export default function TabResumen({ caso, onIrASeccion, onVerTrazabilidad }) {
  const a = caso.apertura.valores;
  const v = caso.registro.valores;
  const voceria = caso.registro.bloques.m1_1 || [];
  const uc = ultimoContacto(caso);
  const g = caso.gestiones || {};
  const barrerasAbiertas = (g.barreras || []).filter((b) => b.estado !== "Superada").length;

  return (
    <div className="grid lg:grid-cols-[1fr_22rem] gap-5 items-start">
      <div className="space-y-5 min-w-0">
        <QueSigue caso={caso} onIrASeccion={onIrASeccion} />

        <Tarjeta titulo="Datos de la apertura" descripcion={`Los registró ${caso.apertura.abiertoPor.nombre} el ${fmtFecha(caso.creadoEn)}${caso.reporteId ? ` a partir del reporte ${caso.reporteId}` : ""}.`}>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
            <Dato etiqueta="Víctima">{v.m1_2_nombres || a.ap_nombres}</Dato>
            <Dato etiqueta="Documento">{[v.m1_2_tipo_documento || a.ap_tipo_documento, v.m1_2_numero_documento || a.ap_numero_documento].filter(Boolean).join(" ")}</Dato>
            <Dato etiqueta="Fecha del hecho">{fmtFecha(v.m1_2_fecha_hecho || a.ap_fecha_hecho)}</Dato>
            <Dato etiqueta="Lugar">{[v.m2_1_municipio || a.ap_municipio, v.m2_1_departamento || a.ap_departamento].filter(Boolean).join(", ")}</Dato>
            <Dato etiqueta="Canal de entrada">{a.ap_canal}</Dato>
            <Dato etiqueta="Entidades que ya conocen el caso">{(a.ap_entidades || []).join(", ")}</Dato>
            <Dato etiqueta="Descripción de los hechos" className="sm:col-span-2"><span className="whitespace-pre-wrap">{a.ap_descripcion}</span></Dato>
            <Dato etiqueta="Niñas, niños o adolescentes a cargo">{a.ap_ninos}</Dato>
            <Dato etiqueta="Riesgo inmediato">{a.ap_riesgo}{a.ap_riesgo_detalle ? ` · ${a.ap_riesgo_detalle}` : ""}</Dato>
            {a.ap_observaciones && <Dato etiqueta="Observaciones del Agente Integral" className="sm:col-span-2">{a.ap_observaciones}</Dato>}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Familia y contacto" descripcion={voceria.length ? "Vocería registrada en la sección 1.1." : "Persona de contacto de la apertura. La vocería se registra en la primera llamada (1.1)."}>
          {voceria.length ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {voceria.map((p, i) => (
                <div key={p._id || i} className="border border-gray-200 rounded-lg px-4 py-3">
                  <p className="text-sm font-semibold text-gray-900">{p.m1_1_nombres}</p>
                  <p className="text-xs text-gray-500">{p.m1_1_parentesco}</p>
                  <p className="text-sm text-gray-700 mt-1.5">{p.m1_1_telefono || "Sin teléfono"}{p.m1_1_segundo_numero_contacto ? ` · ${p.m1_1_segundo_numero_contacto}` : ""}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 gap-4">
              <Dato etiqueta="Nombre">{a.ap_contacto_nombre}</Dato><Dato etiqueta="Vínculo">{a.ap_contacto_parentesco}</Dato>
              <Dato etiqueta="Teléfono">{[a.ap_contacto_telefono, a.ap_contacto_telefono2].filter(Boolean).join(" · ")}</Dato>
              {a.ap_contacto_horario && <Dato etiqueta="Mejor momento para llamar">{a.ap_contacto_horario}</Dato>}
            </div>
          )}
        </Tarjeta>
      </div>

      <div className="space-y-5">
        <Tarjeta titulo="Avance del registro" cuerpoClase="p-4">
          <div className="space-y-3">
            {MODULOS_REGISTRO.map((m) => {
              const secs = SECCIONES.filter((s) => s.modulo === m.numero);
              const ok = secs.filter((s) => estadoSeccion(caso, s.id) === "completa").length;
              return (
                <button key={m.numero} onClick={() => onIrASeccion(secs[0].id)} className="w-full text-left group">
                  <div className="flex items-baseline justify-between"><span className="text-xs text-gray-700 group-hover:text-violet-700 truncate pr-2">{m.numero}. {MODULOS_CORTOS[m.numero]}</span><span className="text-xs text-gray-400 tabular-nums">{ok}/{secs.length}</span></div>
                  <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full ${ok === secs.length ? "bg-emerald-500" : "bg-violet-500"}`} style={{ width: `${(ok / secs.length) * 100}%` }} /></div>
                </button>
              );
            })}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Gestiones" cuerpoClase="p-4">
          <div className="flex flex-wrap gap-1.5">
            <Pastilla tono={barrerasAbiertas ? "amber" : "gray"}>{barrerasAbiertas} barrera(s) abierta(s)</Pastilla>
            <Pastilla tono="sky">{(g.me || []).length} medida(s) de emergencia</Pastilla>
            <Pastilla tono="violet">{caso.seguimientos.filter((s) => s.estado === "cerrado").length} seguimiento(s)</Pastilla>
            <Pastilla tono="gray">{caso.llamadas.length} llamada(s)</Pastilla>
          </div>
          <p className="text-xs text-gray-400 mt-3">Último contacto efectivo: {uc ? `${hace(uc)} (${fmtFecha(uc.slice(0, 10))})` : "ninguno"}</p>
        </Tarjeta>

        <Tarjeta titulo="Últimos movimientos" acciones={<button onClick={onVerTrazabilidad} className="text-xs text-violet-600 hover:underline">Ver todo</button>} cuerpoClase="p-4">
          <ol className="space-y-3">
            {caso.eventos.slice(-5).reverse().map((e) => (
              <li key={e.id} className="text-sm">
                <p className="text-gray-800 leading-snug">{e.titulo}</p>
                <p className="text-xs text-gray-400">{e.actor?.nombre} · {fmtFechaHora(e.ts)}</p>
              </li>
            ))}
          </ol>
        </Tarjeta>

        {caso.reporteId && <p className="text-xs text-gray-400 px-1">Reporte de origen: <Link to="/feminicidio/reportes" className="text-violet-600 hover:underline">{caso.reporteId}</Link></p>}
      </div>
    </div>
  );
}
