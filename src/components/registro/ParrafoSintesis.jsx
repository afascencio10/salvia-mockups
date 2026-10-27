// Observación #18 (PDF "Observaciones y ajustes al MockUp de registro 2.0",
// páginas 2-4): al llegar a Gestión Salvia, el agente ve un "párrafo síntesis"
// de la víctima y el caso, ensamblado a partir de las respuestas — reglas de
// qué se muestra/omite por campo tomadas literal del PDF (citadas en cada
// bloque). Secciones A-D = Contacto e identificación, Datos personales,
// Hechos de violencia, Características del agresor.
//
// Algunas reglas del PDF quedaron ambiguas por el formato del documento
// fuente (p. ej. "Último nivel de escolaridad") — se implementó la lectura
// más razonable y se señala con un comentario en el punto exacto.

function calcularEdad(fechaISO) {
  if (!fechaISO) return null;
  const hoy = new Date();
  const nacimiento = new Date(fechaISO);
  if (Number.isNaN(nacimiento.getTime())) return null;
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mesDiff = hoy.getMonth() - nacimiento.getMonth();
  if (mesDiff < 0 || (mesDiff === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
  return edad;
}

function tratamiento(identidad) {
  if (identidad === "Mujer cisgénero" || identidad === "Mujer trans") return "La Señora";
  if (identidad === "Hombre cisgénero" || identidad === "Hombre trans") return "El Señor";
  return "Le Señore"; // No binario / Otra / sin dato — trato neutro
}

// A. Contacto e identificación
function parrafoA(v) {
  const nombreCompleto = `${v.nombres || ""} ${v.apellidos || ""}`.trim();
  if (!nombreCompleto) return null;

  const trato = tratamiento(v.identidad_genero);
  const prefijoIdentitario = v.nombre_identitario ? `${v.nombre_identitario} ` : ""; // "si hay si no vacío"
  let texto = `${trato} ${prefijoIdentitario}${nombreCompleto}`;
  if (v.tipo_documento || v.numero_documento) {
    texto += `, identificada/e/o con ${v.tipo_documento || "documento sin especificar"} número ${v.numero_documento || "sin especificar"}`;
  }
  texto += ".";
  if (v.tiene_discapacidad === true) texto += " Reconoce discapacidad.";
  if (v.requiere_interprete === true) texto += " Requiere intérprete de idiomas.";
  return texto;
}

// B. Datos personales
function parrafoB(v) {
  const nombreCompleto = `${v.nombres || ""} ${v.apellidos || ""}`.trim();
  if (!nombreCompleto) return null;

  const partes = [];

  const edad = calcularEdad(v.fecha_nacimiento);
  const nacionalidadTexto = v.nacionalidad === "Extranjera" ? "nacional extranjera" : v.nacionalidad === "Colombiana" ? "nacional colombiana" : "";
  if (edad != null || nacionalidadTexto) {
    let f = nombreCompleto;
    if (edad != null) f += ` tiene ${edad} años`;
    if (nacionalidadTexto) f += `${edad != null ? "," : ""} ${nacionalidadTexto}`;
    partes.push(f + ".");
  }

  if (v.departamento_residencia || v.municipio_residencia) {
    let f = "Reside en";
    if (v.departamento_residencia) f += ` ${v.departamento_residencia}`;
    if (v.municipio_residencia) f += `, ${v.municipio_residencia}`;
    partes.push(f + ".");
  }

  // Identidad de género: se omite si = 'Otra'. Orientación sexual: se omite
  // si = 'Otra' o 'Prefiere no responder'.
  if (v.identidad_genero && v.identidad_genero !== "Otra") {
    let f = `Se reconoce ${v.identidad_genero}`;
    if (v.sexo_asignado_nacer) f += `, fue asignado al nacer ${v.sexo_asignado_nacer}`;
    if (v.orientacion_sexual && !["Otra", "Prefiere no responder"].includes(v.orientacion_sexual)) {
      f += ` con orientación sexual ${v.orientacion_sexual}`;
    }
    partes.push(f + ".");
  }

  const etnicoVisible = v.grupo_etnico && v.grupo_etnico !== "No se auto reconoce / no informa";
  const campesinaVisible = v.reconocimiento_campesina === true;
  if (etnicoVisible || campesinaVisible) {
    let f = "Se identifica";
    if (etnicoVisible) f += ` ${v.grupo_etnico}`;
    if (campesinaVisible) f += `${etnicoVisible ? " y" : ""} se reconoce como persona campesina`;
    partes.push(f + ".");
  }
  if (v.poblacion_protegida?.length && !v.poblacion_protegida.includes("Ninguna")) {
    partes.push(`Pertenece a población de especial protección constitucional: ${v.poblacion_protegida.join(", ")}.`);
  }

  // "Último nivel de escolaridad" — regla del PDF ambigua por formato de
  // origen; se interpreta: 'Ninguno' → "sin educación formal", cualquier
  // otro valor → "con nivel educativo {valor}".
  const escolaridad = v.ultimo_nivel_educativo
    ? v.ultimo_nivel_educativo === "Ninguno" ? "sin educación formal" : `con nivel educativo ${v.ultimo_nivel_educativo}`
    : "";
  if (v.estado_civil || escolaridad) {
    let f = "Persona";
    if (v.estado_civil) f += ` ${v.estado_civil.toLowerCase()}`;
    if (escolaridad) f += `, ${escolaridad}`;
    partes.push(f + ".");
  }
  if (v.forma_generacion_ingresos && v.forma_generacion_ingresos !== "No informa") {
    let f = `Genera ingresos mediante ${v.forma_generacion_ingresos.toLowerCase()}`;
    if (v.ocupacion) f += `, en su ocupación de ${v.ocupacion.toLowerCase()}`;
    partes.push(f + ".");
  }
  const tenenciaVisible = v.tenencia_vivienda && v.tenencia_vivienda !== "No informa";
  const estratoVisible = v.estrato_vivienda && v.estrato_vivienda !== "No informa / No sabe";
  if (tenenciaVisible || estratoVisible) {
    let f = "Su vivienda es";
    if (tenenciaVisible) f += ` ${v.tenencia_vivienda.toLowerCase()}`;
    if (estratoVisible) f += ` en estrato ${v.estrato_vivienda}`;
    partes.push(f + ".");
  }
  if (v.personas_a_cargo?.length && !v.personas_a_cargo.includes("Ninguna")) {
    partes.push(`Tiene a cargo: ${v.personas_a_cargo.join(", ")}.`);
  }

  return partes.length ? partes.join(" ") : null;
}

// C. Hechos de violencia
function parrafoC(v) {
  if (!v.tipo_violencia?.length && !v.relato_hechos) return null;
  const partes = [];

  if (v.tipo_violencia?.length) {
    let f = `Hecho de violencia de tipo ${v.tipo_violencia.join(", ")}`;
    if (v.subtipo_violencia?.length) f += ` (${v.subtipo_violencia.join(", ")})`;
    if (v.ambito_violencia?.length) f += `, ocurrido en ámbito ${v.ambito_violencia.join(", ")}`;
    if (v.escenario_violencia) f += ` en escenario ${v.escenario_violencia}`;
    partes.push(f + ".");
  }

  if (v.fecha_hechos || v.departamento_hechos) {
    let f = "Sucedido";
    if (v.fecha_hechos) f += ` el ${v.fecha_hechos}`;
    if (v.hora_hechos) f += ` a las ${v.hora_hechos}`;
    if (v.departamento_hechos) f += ` en ${v.departamento_hechos}`;
    if (v.municipio_hechos) f += `, ${v.municipio_hechos}`;
    if (v.zona_hechos) f += ` (zona ${v.zona_hechos.toLowerCase()})`;
    partes.push(f + ".");
  }

  if (v.motivada_genero === true) {
    partes.push("Motivado por razones de género, identidad u orientación.");
  }
  if (v.recurrencia_agresion) {
    partes.push(`Recurrencia de la agresión: ${v.recurrencia_agresion.toLowerCase()}.`);
  }

  return partes.length ? partes.join(" ") : null;
}

// D. Características del agresor
function parrafoD(v) {
  if (!v.relacion_agresor && !v.numero_agresores) return null;
  const partes = [];

  const numeroVisible = v.numero_agresores && v.numero_agresores !== "No identificado";
  if (numeroVisible) {
    partes.push(`Responsabiliza a ${v.numero_agresores.toLowerCase()} persona(s) de la agresión.`);
  }

  const segmentos = [];
  if (v.proximidad_agresor) segmentos.push(v.proximidad_agresor.toLowerCase());
  if (v.nombres_agresor) segmentos.push(`de nombre ${v.nombres_agresor}`);
  if (v.identidad_genero_agresor && v.identidad_genero_agresor !== "No sabe / No aplica") segmentos.push(v.identidad_genero_agresor.toLowerCase());
  if (v.relacion_agresor && !["Desconocido", "Otro"].includes(v.relacion_agresor)) {
    segmentos.push(`con quien tiene una relación de ${v.relacion_agresor.toLowerCase()}`);
  }
  if (v.ocupacion_agresor && !["Otro", "No conoce o no informa"].includes(v.ocupacion_agresor)) {
    segmentos.push(`cuya ocupación es ${v.ocupacion_agresor.toLowerCase()}`);
  }
  if (segmentos.length) {
    partes.push(`Principalmente ${segmentos.join(", ")}.`);
  }

  return partes.length ? partes.join(" ") : null;
}

const SECCIONES = [
  { id: "A", titulo: "Contacto e identificación", fn: parrafoA },
  { id: "B", titulo: "Datos personales", fn: parrafoB },
  { id: "C", titulo: "Hechos de violencia", fn: parrafoC },
  { id: "D", titulo: "Características del agresor", fn: parrafoD },
];

export default function ParrafoSintesis({ valores }) {
  const secciones = SECCIONES.map((s) => ({ ...s, texto: s.fn(valores) })).filter((s) => s.texto);

  if (!secciones.length) {
    return (
      <div className="border border-dashed border-gray-300 rounded-lg p-3 mb-4 text-xs text-gray-400 italic">
        Párrafo síntesis — aparecerá aquí a medida que se diligencien Contacto e identificación, Datos personales,
        Hechos de violencia y Características del agresor.
      </div>
    );
  }

  return (
    <div className="border border-violet-200 bg-violet-50/60 rounded-lg p-4 mb-4">
      <p className="text-[11px] font-bold uppercase tracking-wide text-violet-600 mb-2">Párrafo síntesis</p>
      <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
        {secciones.map((s) => (
          <p key={s.id}>
            <span className="font-bold text-violet-700 mr-1">{s.id}.</span>
            {s.texto}
          </p>
        ))}
      </div>
    </div>
  );
}
