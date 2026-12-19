import { Link, useOutletContext, useParams } from "react-router-dom";
import { MAX_EN_PROGRESO, VIGENCIA_DIAS } from "../../data/descargasData";
import { fmtFecha, fmtFechaHora, fmtNum, tamanoAproximado } from "./descargasLogica";
import { buscarTrabajo, cambiarEstado, ESTADOS } from "./descargasTrabajos";
import BadgeEstado from "./BadgeEstado";

function Dato({ titulo, children, testid }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3 py-2.5 border-b border-gray-100 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 pt-0.5">{titulo}</dt>
      <dd data-testid={testid} className="text-sm text-gray-800 min-w-0">
        {children}
      </dd>
    </div>
  );
}

export default function DescargaProgreso() {
  const { trabajoId } = useParams();
  const { trabajos } = useOutletContext();
  const trabajo = buscarTrabajo(trabajos, trabajoId);

  // Spec: quien no es el solicitante (o un enlace que no existe) recibe «no encontrado».
  if (!trabajo) {
    return (
      <div data-testid="descarga-no-encontrada" className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
        <h2 className="text-lg font-bold text-gray-900">No encontramos esta descarga</h2>
        <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
          El enlace no corresponde a ninguna descarga tuya. Si la pediste en otra sesión de la demostración, abre «Mis descargas».
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link to="/descargas" className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
            Nueva descarga
          </Link>
          <Link
            to="/descargas/mis-descargas"
            className="px-5 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Ver «Mis descargas»
          </Link>
        </div>
      </div>
    );
  }

  const s = trabajo.solicitud;
  return (
    <div data-testid="descarga-progreso" data-trabajo={trabajo.id}>
      <div className="mb-4 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 px-4 py-2.5 text-xs text-violet-900">
        <span className="font-semibold">Pantalla pendiente de mockup.</span> Aquí irá la página de progreso del trabajo (barra de
        avance, estado y botón «Descargar archivo»). Por ahora muestra a dónde lleva la confirmación y qué se pidió.
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <h2 className="text-lg font-bold text-gray-900">
              {trabajo.estado === "listo" ? "Tu archivo está listo" : trabajo.estado === "fallido" ? "No se pudo generar el archivo" : "Estamos generando tu archivo"}
            </h2>
            <BadgeEstado estado={trabajo.estado} />
          </div>
          <p className="text-sm text-gray-500 mb-4">
            {trabajo.estado === "en_cola" && "La descarga espera su turno. Puedes salir de esta página: la dirección sigue activa."}
            {trabajo.estado === "en_ejecucion" && "Se está escribiendo el archivo. Puedes cambiar de pestaña o cerrar sesión y volver a esta dirección."}
            {trabajo.estado === "listo" && `El archivo estará disponible hasta el ${fmtFecha(trabajo.venceEn)} (${VIGENCIA_DIAS} días).`}
            {trabajo.estado === "fallido" && "El detalle técnico se guarda en el registro. Podrás ejecutar la descarga de nuevo."}
            {trabajo.estado === "expirado" && "El archivo ya no está disponible."}
          </p>

          <dl>
            <Dato titulo="Descargable" testid="progreso-descargable">
              <span className="font-semibold">{s.nombre}</span>
              {s.formulario && <span className="text-gray-600"> · {s.formulario}</span>}
            </Dato>
            <Dato titulo="Filtros" testid="progreso-filtros">
              {s.todo ? (
                <span>Todos los registros del descargable (sin rango de fechas ni filtros avanzados)</span>
              ) : s.filtros.length + s.casillas.length === 0 ? (
                <span className="text-gray-500">Sin filtros</span>
              ) : (
                <ul className="space-y-1">
                  {s.filtros.map((x) => (
                    <li key={x.id}>
                      <span className="text-gray-500">{x.etiqueta}:</span> <span className="font-medium">{x.texto}</span>
                    </li>
                  ))}
                  {s.casillas.map((c) => (
                    <li key={c} className="font-medium">{c}</li>
                  ))}
                </ul>
              )}
            </Dato>
            <Dato titulo="Registros" testid="progreso-registros">
              ≈ {fmtNum(s.registros)}
              {trabajo.estado === "listo" && <span className="text-gray-500"> · {tamanoAproximado(s.registros)}</span>}
            </Dato>
            <Dato titulo="Archivo" testid="progreso-archivo">
              <span className="font-mono text-xs break-all">{s.nombreArchivo}</span>
            </Dato>
            <Dato titulo="Solicitada" testid="progreso-solicitada">{fmtFechaHora(trabajo.creadoEn)}</Dato>
            <Dato titulo="Identificador" testid="progreso-id">
              <span className="font-mono text-xs break-all">{trabajo.id}</span>
              <span className="block text-[11px] text-gray-400 mt-0.5">Solo quien la solicitó puede abrir esta dirección.</span>
            </Dato>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/descargas" className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
              Volver a «Descargas»
            </Link>
            <Link
              to="/descargas/mis-descargas"
              className="px-5 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors"
            >
              Ver «Mis descargas»
            </Link>
          </div>
        </section>

        <aside data-testid="demo-estado-trabajo" className="rounded-xl border border-dashed border-violet-300 bg-violet-50/60 p-4 self-start">
          <p className="text-xs font-semibold text-violet-900">Demostración</p>
          <p className="text-xs text-violet-800/80 mt-1">
            Cambia el estado de esta descarga para ver cómo se libera un lugar de las {MAX_EN_PROGRESO} descargas en progreso.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {["en_cola", "en_ejecucion", "listo", "fallido"].map((e) => (
              <button
                key={e}
                type="button"
                data-testid={`demo-estado-${e}`}
                disabled={trabajo.estado === e}
                onClick={() => cambiarEstado(trabajo.id, e)}
                className="text-left rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm text-violet-800 hover:bg-violet-100 disabled:opacity-50 disabled:cursor-default"
              >
                Pasar a «{ESTADOS[e].etiqueta}»
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
