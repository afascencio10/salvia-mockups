// Reporte de un posible caso de feminicidio (N-02, primer formulario).
// Avisa a SALVIA de un hecho que podría ser un feminicidio. No abre el caso: eso lo hace el Agente Integral en la apertura.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFem } from "../../context/feminicidioCtx.js";
import { GRUPOS_REPORTE, CAMPOS_REPORTE } from "../../data/feminicidio/entradaSchema.js";
import { validarCampos } from "../../data/feminicidio/logica.js";
import FormularioGrupos from "./campos/FormularioGrupos.jsx";
import { Encabezado, BarraPrototipo, Aviso, Tarjeta } from "./ui.jsx";
import { btnPrimario, btnSecundario } from "./estilos.js";

export default function ReportarFeminicidio() {
  const { acciones, duplicadosDe, reportesDuplicadosDe } = useFem();
  const [valores, setValores] = useState({});
  const [errores, setErrores] = useState({});
  const [creado, setCreado] = useState(null);

  const doc = valores.rp_victima_documento;
  const dupCasos = useMemo(() => (doc ? duplicadosDe(doc) : []), [doc, duplicadosDe]);
  const dupReportes = useMemo(() => (doc ? reportesDuplicadosDe(doc) : []), [doc, reportesDuplicadosDe]);

  const cambiar = (id, v) => {
    setValores((s) => ({ ...s, [id]: v, ...(id === "rp_departamento" ? { rp_municipio: "" } : {}) }));
    setErrores((e) => ({ ...e, [id]: undefined }));
  };

  const enviar = () => {
    const e = validarCampos(CAMPOS_REPORTE, valores);
    setErrores(e);
    if (Object.keys(e).length) {
      document.getElementById("resumen-errores")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setCreado(acciones.reportar(valores));
  };

  if (creado) {
    return (
      <div>
        <BarraPrototipo />
        <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-4">✓</div>
          <h1 className="text-xl font-bold text-gray-900">Reporte {creado} enviado</h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            SALVIA recibió el aviso del posible caso. Un Agente Integral lo revisará en <strong>Reportes de feminicidio</strong> y,
            si procede, hará el registro de apertura. Hasta entonces <strong>no existe un caso</strong>: solo un reporte.
          </p>
          <div className="flex justify-center gap-2 mt-6">
            <Link to="/feminicidio/reportes" className={btnPrimario}>Ver los reportes</Link>
            <button onClick={() => { setValores({}); setCreado(null); }} className={btnSecundario}>Reportar otro</button>
          </div>
        </div>
      </div>
    );
  }

  const nErr = Object.values(errores).filter(Boolean).length;

  return (
    <div>
      <BarraPrototipo />
      <Encabezado
        migas={[{ texto: "Feminicidio · Familiares" }, { texto: "Reportar un posible caso" }]}
        titulo="Reportar un posible caso de feminicidio"
        subtitulo="Primer paso de la entrada: avisa a SALVIA de un hecho que podría ser un feminicidio. No hace falta tener todos los datos. El registro oficial lo abre después el Agente Integral."
      />
      <div className="max-w-4xl space-y-4">
        {(dupCasos.length > 0 || dupReportes.length > 0) && (
          <Aviso tono="amber" titulo="Ya hay información con este documento">
            {dupCasos.map((c) => <p key={c.id}>Caso <Link className="underline" to={`/feminicidio/casos/${c.id}`}>{c.id}</Link> ({c.registro.valores.m1_2_nombres || c.apertura.valores.ap_nombres}).</p>)}
            {dupReportes.map((r) => <p key={r.id}>Reporte {r.id} ({r.estado === "registrado" ? "ya registrado" : "por registrar"}).</p>)}
            <p className="mt-1 text-amber-800">Puede enviar el reporte: el Agente Integral y la supervisión lo revisan para evitar duplicados.</p>
          </Aviso>
        )}
        {nErr > 0 && (
          <div id="resumen-errores"><Aviso tono="rose" titulo={`Faltan ${nErr} dato(s) obligatorio(s)`}>Revise los campos marcados en rojo.</Aviso></div>
        )}
        <FormularioGrupos grupos={GRUPOS_REPORTE} valores={valores} onCambio={cambiar} errores={errores} />
        <Tarjeta cuerpoClase="p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">Los campos con <span className="text-rose-500">*</span> son obligatorios. Si no se conoce la fecha exacta, use una aproximada.</p>
            <button onClick={enviar} className={btnPrimario}>Enviar reporte</button>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}
