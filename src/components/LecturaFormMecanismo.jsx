import { POBLACIONES_OPCIONES, DISCAPACIDADES_OPCIONES } from "../data/formMecanismoData";

function Seccion({ titulo, subtitulo, children }) {
  return (
    <div className="space-y-2 break-inside-avoid">
      <div>
        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">{titulo}</h4>
        {subtitulo && <p className="text-[11px] text-gray-400">{subtitulo}</p>}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-gray-100 pt-2">{children}</div>
    </div>
  );
}

function Campo({ label, valor, ancho = 1 }) {
  return (
    <div className={ancho === 2 ? "col-span-2" : "col-span-2 sm:col-span-1"}>
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm text-gray-800 whitespace-pre-wrap">{valor || "—"}</p>
    </div>
  );
}

const etiquetasDeLista = (opciones, valores) =>
  (valores ?? []).map((v) => opciones.find((o) => o.value === v)?.label ?? v).join(", ") || "—";

const siNoTexto = (v) => (v === "si" ? "Sí" : v === "no" ? "No" : "—");

export default function LecturaFormMecanismo({ form, id = "form-mecanismo-imprimible" }) {
  if (!form) return <p className="text-sm text-gray-400 italic">No se ha diligenciado el formulario.</p>;

  return (
    <div id={id} className="space-y-5 bg-white">
      <div>
        <h3 className="text-sm font-bold text-gray-900">Formulario del mecanismo articulador</h3>
        <p className="text-xs text-gray-400">Formato de remisión</p>
      </div>

      <Seccion titulo="Información general de la remisión">
        <Campo label="Comité que remite" valor={form.comiteQueRemite} />
        <Campo label="Entidad a la que se remite" valor={form.entidadQueRecibe} />
        <Campo label="Nombre del/la secretario/a técnico/a" valor={form.secretarioNombre} />
        <Campo label="Datos de contacto del/la secretario/a técnico/a" valor={form.secretarioContacto} />
        <Campo label="Entidad que realiza la solicitud inicial" valor={form.entidadSolicitudInicial} />
        <Campo label="Delegado/a de la entidad que realiza la solicitud inicial" valor={form.delegadoSolicitudInicial} />
        <Campo label="Objetivo de la remisión" valor={form.objetivoRemision} ancho={2} />
      </Seccion>

      <Seccion titulo="Ubicación del hecho">
        <Campo label="Departamento" valor={form.hechoDepartamento} />
        <Campo label="Municipio" valor={form.hechoMunicipio} />
        <Campo label="Información adicional de ubicación" valor={form.hechoInfoAdicional} ancho={2} />
      </Seccion>

      <Seccion titulo="Datos de la víctima">
        <Campo label="Nombres y apellidos" valor={form.victimaNombre} />
        <Campo label="Edad – Fecha de nacimiento" valor={form.victimaEdadFechaNacimiento} />
        <Campo label="Tipo y No. documento de identidad" valor={form.victimaDocumento} />
        <Campo label="Ubicación" valor={form.victimaUbicacion} />
        <Campo label="Población objeto dentro del mecanismo" valor={form.victimaPoblacionObjeto} />
        <Campo label="Información adicional de contacto" valor={form.victimaContactoAdicional} />
        <Campo label="¿Víctima del conflicto armado?" valor={siNoTexto(form.victimaConflictoArmado)} />
        <Campo label="Representante legal" valor={form.victimaRepresentanteLegal} ancho={2} />

        <Campo label="¿Pertenece a alguna población?" valor={siNoTexto(form.perteneceGrupoPoblacional)} />
        {form.perteneceGrupoPoblacional === "si" && (
          <>
            <Campo label="¿Cuál(es)?" valor={etiquetasDeLista(POBLACIONES_OPCIONES, form.poblaciones)} />
            {form.poblaciones?.includes("indigena") && <Campo label="Pueblo / comunidad indígena" valor={form.indigenaPuebloComunidad} />}
            <Campo label="¿Requiere interpretación lingüística?" valor={siNoTexto(form.requiereInterpretacion)} />
            {form.requiereInterpretacion === "si" && <Campo label="Lengua" valor={form.interpretacionIdioma} />}
          </>
        )}

        <Campo label="¿Tiene alguna discapacidad?" valor={siNoTexto(form.tieneDiscapacidad)} />
        {form.tieneDiscapacidad === "si" && (
          <>
            <Campo label="¿Cuál(es)?" valor={etiquetasDeLista(DISCAPACIDADES_OPCIONES, form.discapacidades)} />
            <Campo label="¿Requiere ajustes razonables?" valor={siNoTexto(form.requiereAjustesRazonables)} />
            {form.requiereAjustesRazonables === "si" && <Campo label="Especifique" valor={form.ajustesRazonablesEspecifique} />}
          </>
        )}
      </Seccion>

      {form.aplicaNNA && (
        <Seccion titulo="Datos de niños, niñas o adolescentes en riesgo">
          <Campo label="Nombres y apellidos" valor={form.nnaNombre} />
          <Campo label="Edad – Fecha de nacimiento" valor={form.nnaEdadFechaNacimiento} />
          <Campo label="Tipo y número de documento" valor={form.nnaDocumento} />
          <Campo label="Ubicación" valor={form.nnaUbicacion} />
          <Campo label="Representante legal" valor={form.nnaRepresentanteLegal} />
          <Campo label="Contacto del representante legal" valor={form.nnaContactoRepresentante} />
        </Seccion>
      )}

      <Seccion titulo="Entidades que conocen el caso – No. proceso">
        <div className="col-span-2 space-y-1">
          {(form.entidadesConocenCaso ?? []).filter((f) => f.entidad || f.numeroProceso).length === 0 ? (
            <p className="text-sm text-gray-400">—</p>
          ) : (
            form.entidadesConocenCaso
              .filter((f) => f.entidad || f.numeroProceso)
              .map((fila, idx) => (
                <p key={idx} className="text-sm text-gray-800">
                  {fila.entidad || "—"} <span className="text-gray-400">·</span> {fila.numeroProceso || "—"}
                </p>
              ))
          )}
        </div>
      </Seccion>

      <Seccion titulo="Información detallada de esta remisión">
        <Campo label="Detalle" valor={form.informacionDetallada} ancho={2} />
      </Seccion>
    </div>
  );
}
