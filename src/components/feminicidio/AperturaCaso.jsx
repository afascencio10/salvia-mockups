// Apertura del caso (N-02, segundo formulario): el Agente Integral registra los datos mínimos iniciales.
// Con este registro nace el caso (FEM-…) y entra a la tabla de casos para que la supervisión lo valide y lo asigne.
// También sirve para corregir una apertura que la supervisión devolvió.

import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { GRUPOS_APERTURA, CAMPOS_APERTURA } from "../../data/feminicidio/entradaSchema.js";
import { validarCampos, hoyISO, fmtFecha } from "../../data/feminicidio/logica.js";
import FormularioGrupos from "./campos/FormularioGrupos.jsx";
import { Encabezado, BarraPrototipo, Aviso, Tarjeta, Pastilla } from "./ui.jsx";
import { btnPrimario, btnSecundario, inputBase } from "./estilos.js";

const SIN_IDENTIFICAR = /sin identificar/i;

function desdeReporte(r) {
  const v = r.valores;
  return {
    ap_canal: v.rp_canal,
    ap_fecha_recepcion: r.creadoEn.slice(0, 10),
    ap_nombres: SIN_IDENTIFICAR.test(v.rp_victima_nombre || "") ? "" : v.rp_victima_nombre || "",
    ap_numero_documento: v.rp_victima_documento || "",
    ap_fecha_hecho: v.rp_fecha_hecho,
    ap_departamento: v.rp_departamento,
    ap_municipio: v.rp_municipio,
    ap_descripcion: v.rp_descripcion,
    ap_ninos: v.rp_ninos,
    ap_riesgo: v.rp_riesgo,
  };
}

function Pasos({ actual }) {
  const pasos = [
    ["Apertura", "Agente Integral"],
    ["Validación", "Supervisión"],
    ["Asignación", "Supervisión"],
    ["Primer contacto", "Agente de familiares"],
  ];
  return (
    <ol className="space-y-3">
      {pasos.map(([t, q], i) => (
        <li key={t} className="flex items-start gap-3">
          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${i === actual ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-500"}`}>{i + 1}</span>
          <div><p className={`text-sm ${i === actual ? "font-semibold text-gray-900" : "text-gray-600"}`}>{t}</p><p className="text-xs text-gray-400">{q}</p></div>
        </li>
      ))}
    </ol>
  );
}

export default function AperturaCaso() {
  const { reporteId, casoId } = useParams();
  const { rol, reporte: buscarReporte, caso: buscarCaso, acciones, duplicadosDe, reportesDuplicadosDe } = useFem();

  const reporte = reporteId ? buscarReporte(reporteId) : null;
  const casoDevuelto = casoId ? buscarCaso(casoId) : null;
  const corrigiendo = !!casoDevuelto;

  const [valores, setValores] = useState(() => {
    if (casoDevuelto) return { ...casoDevuelto.apertura.valores };
    if (reporte) return desdeReporte(reporte);
    return { ap_fecha_recepcion: hoyISO(), ap_canal: "Detección directa del equipo SALVIA" };
  });
  const [errores, setErrores] = useState({});
  const [comentario, setComentario] = useState("");
  const [creado, setCreado] = useState(null);

  const doc = valores.ap_numero_documento;
  const dupCasos = useMemo(() => (doc ? duplicadosDe(doc, casoId) : []), [doc, casoId, duplicadosDe]);
  const dupReportes = useMemo(() => (doc ? reportesDuplicadosDe(doc, reporteId).filter((r) => r.estado === "por_registrar") : []), [doc, reporteId, reportesDuplicadosDe]);

  const cambiar = (id, v) => {
    setValores((s) => ({ ...s, [id]: v, ...(id === "ap_departamento" ? { ap_municipio: "" } : {}) }));
    setErrores((e) => ({ ...e, [id]: undefined }));
  };

  const permitido = rol === "agente_integral";
  const faltantes = Object.values(errores).filter(Boolean).length;

  const enviar = () => {
    const e = validarCampos(CAMPOS_APERTURA, valores);
    setErrores(e);
    if (Object.keys(e).length) { document.getElementById("resumen-errores")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (corrigiendo) { acciones.reenviarCaso(casoId, valores, comentario.trim()); setCreado({ id: casoId, reenviado: true }); }
    else setCreado({ id: acciones.abrirCaso(valores, reporteId || null), reenviado: false });
  };

  // Al enviar, el reporte pasa a «registrado» y el caso devuelto a «pendiente de validación»: por eso las guardas no aplican si ya se envió.
  if (!creado && reporteId && !reporte) return <Aviso tono="rose" titulo="No se encontró el reporte">El reporte {reporteId} no existe en los datos del prototipo. <Link className="underline" to="/feminicidio/reportes">Volver a los reportes</Link></Aviso>;
  if (!creado && casoId && (!casoDevuelto || casoDevuelto.estado !== "devuelto")) {
    return <Aviso tono="amber" titulo="Este caso no está devuelto">Solo se puede corregir una apertura que la supervisión devolvió. <Link className="underline" to={`/feminicidio/casos/${casoId}`}>Ver el caso</Link></Aviso>;
  }
  if (!creado && reporte && reporte.estado !== "por_registrar") {
    return <Aviso tono="amber" titulo="Este reporte ya no está por registrar">Estado actual: {reporte.estado === "registrado" ? "ya tiene un caso abierto" : reporte.estado}. {reporte.casoId && <Link className="underline" to={`/feminicidio/casos/${reporte.casoId}`}>Ver el caso {reporte.casoId}</Link>}</Aviso>;
  }

  if (creado) {
    return (
      <div>
        <BarraPrototipo />
        <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-4">✓</div>
          <h1 className="text-xl font-bold text-gray-900">{creado.reenviado ? `Apertura de ${creado.id} reenviada` : `Caso ${creado.id} abierto`}</h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            El caso quedó en la <strong>tabla de casos de feminicidio</strong> con el estado <strong>«Pendiente de validación»</strong>.
            La supervisión revisa los datos mínimos y, si todo está bien, lo asigna a un agente de familiares.
          </p>
          <div className="flex justify-center gap-2 mt-6">
            <Link to={`/feminicidio/casos/${creado.id}`} className={btnPrimario}>Ver el caso</Link>
            <Link to="/feminicidio/reportes" className={btnSecundario}>Volver a los reportes</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <BarraPrototipo />
      <Encabezado
        migas={[{ texto: "Reportes de feminicidio", to: "/feminicidio/reportes" }, { texto: corrigiendo ? `Corregir ${casoId}` : "Apertura del caso" }]}
        titulo={corrigiendo ? `Corregir la apertura de ${casoId}` : "Apertura del caso"}
        subtitulo="Datos mínimos iniciales que diligencia el Agente Integral. Con este registro se abre oficialmente el caso. El resto del registro (13 secciones) lo completa después el agente de familiares, llamada tras llamada."
      />
      {!permitido && <Aviso tono="sky" className="mb-4">La apertura la hace el <strong>Agente Integral</strong>. Cambie el rol en la barra del prototipo para enviarla.</Aviso>}
      <div className="grid lg:grid-cols-[1fr_20rem] gap-5 items-start">
        <div className="space-y-4 min-w-0">
          {corrigiendo && (
            <Aviso tono="rose" titulo={`Devuelto por ${casoDevuelto.validacion.por?.nombre} el ${fmtFecha(casoDevuelto.validacion.fecha)}`}>
              {casoDevuelto.validacion.comentario}
            </Aviso>
          )}
          {faltantes > 0 && <div id="resumen-errores"><Aviso tono="rose" titulo={`Faltan ${faltantes} dato(s) obligatorio(s)`}>Revise los campos marcados en rojo.</Aviso></div>}
          <FormularioGrupos grupos={GRUPOS_APERTURA} valores={valores} onCambio={cambiar} errores={errores} />
          {corrigiendo && (
            <Tarjeta titulo="Comentario para la supervisión (opcional)">
              <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={2} className={inputBase} placeholder="Qué se corrigió o qué se confirmó" />
            </Tarjeta>
          )}
          <Tarjeta cuerpoClase="p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-gray-500">Al enviar, el caso queda <strong>pendiente de validación</strong>.</p>
              <button onClick={enviar} disabled={!permitido} className={btnPrimario}>{corrigiendo ? "Reenviar a validación" : "Abrir caso y enviar a validación"}</button>
            </div>
          </Tarjeta>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-4">
          {reporte && (
            <Tarjeta titulo="Reporte de origen" cuerpoClase="p-4 text-sm space-y-1.5">
              <p className="font-semibold text-gray-900">{reporte.id}</p>
              <p className="text-xs text-gray-500">{reporte.valores.rp_canal}{reporte.valores.rp_reporta_nombre ? ` · ${reporte.valores.rp_reporta_nombre}` : ""}</p>
              <p className="text-xs text-gray-600 leading-relaxed">{reporte.valores.rp_descripcion}</p>
              <p className="text-[11px] text-gray-400 pt-1">Los datos del reporte ya vienen precargados. Confírmelos o corríjalos.</p>
            </Tarjeta>
          )}
          {(dupCasos.length > 0 || dupReportes.length > 0) && (
            <Aviso tono="amber" titulo="Posible duplicado">
              {dupCasos.map((c) => <p key={c.id}>Ya existe el caso <Link className="underline" to={`/feminicidio/casos/${c.id}`}>{c.id}</Link> con este documento. <Pastilla tono="gray">{c.estado.replace(/_/g, " ")}</Pastilla></p>)}
              {dupReportes.map((r) => <p key={r.id}>Otro reporte por registrar: {r.id}.</p>)}
              <p className="mt-1 text-xs">Puede continuar: la supervisión revisa los duplicados al validar.</p>
            </Aviso>
          )}
          <Tarjeta titulo="¿Qué sigue?" cuerpoClase="p-4"><Pasos actual={0} /></Tarjeta>
        </aside>
      </div>
    </div>
  );
}
