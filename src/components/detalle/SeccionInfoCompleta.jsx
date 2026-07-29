import Collapsible from "../Collapsible";
import BadgeRiesgo from "../BadgeRiesgo";
import BadgeEstado from "../BadgeEstado";

// Réplica (Tailwind + Collapsible) del componente real `case-info.js` — mismo
// agrupamiento de campos, pero leyendo del shape de datos del prototipo:
// `caso` (siempre) + `caso.registroCompleto` (opcional, solo en casos creados
// desde /registro-caso; los casos semilla de casos.js no lo tienen).

const siNo = (v) => (v == null ? undefined : v ? "Sí" : "No");
const lista = (arr) => (arr && arr.length ? arr.join(", ") : undefined);
const contar = (...valores) => valores.filter((v) => v !== undefined && v !== null && v !== "").length;

function Campo({ label, valor }) {
  if (valor === undefined || valor === null || valor === "") return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[0.68rem] font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-medium text-gray-900 break-words">{valor}</span>
    </div>
  );
}

function CampoSiempre({ label, valor }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[0.68rem] font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-medium text-gray-900 break-words">{valor || "No registra"}</span>
    </div>
  );
}

export default function SeccionInfoCompleta({ caso }) {
  const rc = caso.registroCompleto;

  return (
    <div className="space-y-3">
      <Collapsible
        title="Encabezado" icon="👥" variant="card" defaultOpen
        badge={contar(caso.responsable, caso.fechaReporte, caso.estadoCaso)}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Agente asignado" valor={caso.responsable} />
          <Campo label="Fecha de creación" valor={caso.fechaReporte} />
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.68rem] font-semibold text-gray-400 uppercase tracking-wide">Estado</span>
            <BadgeEstado estado={caso.estadoCaso} />
          </div>
        </div>
      </Collapsible>

      <Collapsible
        title="Datos de la víctima" icon="👤" variant="card" defaultOpen
        badge={contar(
          caso.nombre, rc?.nombre_identitario, caso.edad, rc?.fecha_nacimiento, rc?.tipo_documento,
          caso.docNumero, caso.telefono, rc?.nacionalidad, rc?.identidad_genero, rc?.orientacion_sexual,
          rc?.estado_civil, rc?.direccion_residencia
        )}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Nombre completo" valor={caso.nombre} />
          <Campo label="Nombre identitario" valor={rc?.nombre_identitario} />
          <Campo label="Edad" valor={caso.edad ? `${caso.edad} años` : undefined} />
          <Campo label="Fecha de nacimiento" valor={rc?.fecha_nacimiento} />
          <Campo label="Tipo de documento" valor={rc?.tipo_documento} />
          <Campo label="Número de documento" valor={caso.docNumero} />
          <Campo label="Teléfono" valor={caso.telefono} />
          <Campo label="Nacionalidad" valor={rc?.nacionalidad} />
          <Campo label="Identidad de género" valor={rc?.identidad_genero} />
          <Campo label="Orientación sexual" valor={rc?.orientacion_sexual} />
          <Campo label="Estado civil" valor={rc?.estado_civil} />
          <Campo label="Dirección de residencia" valor={rc?.direccion_residencia} />
        </div>
      </Collapsible>

      <Collapsible
        title="Étnicos y sociales" icon="🌐" variant="card" defaultOpen
        badge={contar(rc?.afiliacion_etnica, rc?.pueblo_indigena, siNo(rc?.reconocimiento_campesina), siNo(rc?.tiene_discapacidad))}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Grupo étnico" valor={rc?.afiliacion_etnica} />
          <Campo label="Pueblo indígena" valor={rc?.pueblo_indigena} />
          <Campo label="Campesina" valor={siNo(rc?.reconocimiento_campesina)} />
          <Campo label="Discapacidad" valor={siNo(rc?.tiene_discapacidad)} />
        </div>
      </Collapsible>

      <Collapsible
        title="Contacto y familia" icon="📞" variant="card" defaultOpen
        badge={contar(rc?.contacto_nombres, rc?.contacto_telefono, rc?.contacto_parentesco, lista(rc?.personas_a_cargo), siNo(caso.tieneHijos))}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <CampoSiempre label="Nombre del contacto" valor={rc?.contacto_nombres} />
          <CampoSiempre label="Teléfono del contacto" valor={rc?.contacto_telefono} />
          <CampoSiempre label="Parentesco" valor={rc?.contacto_parentesco} />
          <CampoSiempre label="Personas a cargo" valor={lista(rc?.personas_a_cargo)} />
          <Campo label="Tiene hijos" valor={siNo(caso.tieneHijos)} />
        </div>
      </Collapsible>

      <Collapsible
        title="Ubicación" icon="📍" variant="card" defaultOpen
        badge={contar(caso.departamento, rc?.ciudad_atencion, caso.municipio)}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Departamento" valor={caso.departamento} />
          <Campo label="Ciudad" valor={rc?.ciudad_atencion} />
          <Campo label="Municipio" valor={caso.municipio} />
        </div>
      </Collapsible>

      <Collapsible
        title="Hechos" icon="📄" variant="card" defaultOpen={false}
        badge={contar(
          caso.descripcionHechos, rc?.fecha_hechos, lista(rc?.tipo_violencia), lista(rc?.subtipo_violencia),
          lista(rc?.ambito_violencia), rc?.escenario_violencia, rc?.direccion_hechos
        )}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Descripción" valor={caso.descripcionHechos} />
          <Campo label="Fecha de los hechos" valor={rc?.fecha_hechos} />
          <Campo label="Violencia experimentada" valor={lista(rc?.tipo_violencia)} />
          <Campo label="Subtipo de violencia" valor={lista(rc?.subtipo_violencia)} />
          <Campo label="Ámbito de la violencia" valor={lista(rc?.ambito_violencia)} />
          <Campo label="Escenario de violencia" valor={rc?.escenario_violencia} />
          <Campo label="Dirección de los hechos" valor={rc?.direccion_hechos} />
        </div>
      </Collapsible>

      <Collapsible
        title="Datos del agresor" icon="🚫" variant="card" defaultOpen={false}
        badge={contar(
          caso.agresor, rc?.numero_agresores, rc?.proximidad_agresor, rc?.identidad_genero_agresor,
          rc?.nombres_agresor, rc?.numero_documento_agresor, rc?.direccion_agresor, rc?.telefono_agresor
        )}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <Campo label="Relación con el agresor" valor={caso.agresor} />
          <Campo label="Número de agresores" valor={rc?.numero_agresores} />
          <Campo label="Proximidad del agresor" valor={rc?.proximidad_agresor} />
          <Campo label="Género del agresor" valor={rc?.identidad_genero_agresor} />
          <Campo label="Nombre" valor={rc?.nombres_agresor} />
          <Campo label="Documento" valor={rc?.numero_documento_agresor} />
          <Campo label="Dirección" valor={rc?.direccion_agresor} />
          <Campo label="Teléfono" valor={rc?.telefono_agresor} />
        </div>
      </Collapsible>

      <Collapsible
        title="Identificación de riesgo" icon="⚠️" variant="card" defaultOpen={false}
        badge={contar(caso.nivelRiesgo, rc?.riskScore, siNo(rc?.denuncio_previamente), siNo(rc?.tz_amenaza_muerte), siNo(rc?.tz_acceso_armas), siNo(rc?.tz_capaz_matar))}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.68rem] font-semibold text-gray-400 uppercase tracking-wide">Nivel de riesgo</span>
            <BadgeRiesgo nivel={caso.nivelRiesgo} />
          </div>
          <Campo label="Puntaje de riesgo" valor={rc?.riskScore} />
          <Campo label="Denuncia previa" valor={siNo(rc?.denuncio_previamente)} />
          <Campo label="Amenaza de muerte" valor={siNo(rc?.tz_amenaza_muerte)} />
          <Campo label="Agresor con acceso a armas" valor={siNo(rc?.tz_acceso_armas)} />
          <Campo label="Cree que el agresor es capaz de matarla" valor={siNo(rc?.tz_capaz_matar)} />
        </div>
      </Collapsible>
    </div>
  );
}
