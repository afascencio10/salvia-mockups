import { useEffect, useRef } from "react";
import { MAX_EN_PROGRESO, UMBRAL_ARCHIVO_GRANDE, VIGENCIA_DIAS } from "../../data/descargasData";
import { fmtNum } from "./descargasLogica";

const SELECTOR_FOCO = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Fila({ titulo, children, testid }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 border-b border-gray-100 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400 pt-0.5">{titulo}</dt>
      <dd data-testid={testid} className="text-sm text-gray-800 min-w-0">
        {children}
      </dd>
    </div>
  );
}

// Los botones van en un pie fijo: si el contenido no cabe en la ventana, solo se desplaza el cuerpo.
const CUERPO = "overflow-y-auto px-6 pt-6 pb-4";
const PIE = "flex justify-end gap-2 border-t border-gray-100 px-6 py-4";

export default function ModalConfirmacion({ solicitud, enProgreso, limiteAlcanzado, onConfirmar, onCancelar }) {
  const dialogo = useRef(null);
  const alCancelar = useRef(onCancelar);
  const vacio = solicitud.vacio;
  const quedaraEn = enProgreso + 1;

  useEffect(() => {
    alCancelar.current = onCancelar;
  });

  // Foco dentro del diálogo, Escape para cerrar y Tab que no se sale de la ventana.
  useEffect(() => {
    const previo = document.activeElement;
    const nodo = dialogo.current;
    const primero = nodo?.querySelector("[data-autofocus]") || nodo?.querySelector(SELECTOR_FOCO);
    primero?.focus({ preventScroll: true });

    const alPulsar = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        alCancelar.current();
        return;
      }
      if (e.key !== "Tab" || !nodo) return;
      const focos = [...nodo.querySelectorAll(SELECTOR_FOCO)];
      if (focos.length === 0) return;
      const ini = focos[0];
      const fin = focos[focos.length - 1];
      if (e.shiftKey && document.activeElement === ini) {
        e.preventDefault();
        fin.focus();
      } else if (!e.shiftKey && document.activeElement === fin) {
        e.preventDefault();
        ini.focus();
      }
    };
    document.addEventListener("keydown", alPulsar);
    return () => {
      document.removeEventListener("keydown", alPulsar);
      if (previo && previo.focus) previo.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault(); // evita que el clic en el fondo le quite el foco al botón que se restaura al cerrar
          onCancelar();
        }
      }}
    >
      <div
        ref={dialogo}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        data-testid={vacio ? "modal-sin-registros" : "modal-confirmacion"}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col"
      >
        {vacio ? (
          <>
            <div className={CUERPO}>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-9 h-9 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-lg">!</span>
                <div>
                  <h2 id="modal-titulo" className="text-lg font-bold text-gray-900">
                    No hay registros con estos filtros
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    No se generará ningún archivo. Amplía el rango de fechas o quita algún filtro y vuelve a intentarlo.
                  </p>
                </div>
              </div>
              <dl className="mt-4">
                <Fila titulo="Descargable" testid="modal-descargable">
                  {solicitud.nombre}
                  {solicitud.formulario && <span className="text-gray-500"> · {solicitud.formulario}</span>}
                </Fila>
                <Fila titulo="Filtros" testid="modal-filtros">
                  <ListaFiltros solicitud={solicitud} />
                </Fila>
                <Fila titulo="Registros" testid="modal-registros">
                  <span className="font-semibold">0</span>
                </Fila>
              </dl>
            </div>
            <div className={PIE}>
              <button
                type="button"
                data-autofocus
                data-testid="btn-volver"
                onClick={onCancelar}
                className="px-5 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors"
              >
                Volver a los filtros
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={CUERPO}>
              <h2 id="modal-titulo" className="text-lg font-bold text-gray-900">
                Confirmar descarga
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Revisa los datos antes de generar el archivo. Se creará en segundo plano y te llevaremos a su página de seguimiento.
              </p>

              <dl className="mt-4">
                <Fila titulo="Descargable" testid="modal-descargable">
                  <span className="font-semibold">{solicitud.nombre}</span>
                  {solicitud.formulario && <span className="text-gray-600"> · {solicitud.formulario}</span>}
                </Fila>
                <Fila titulo="Filtros" testid="modal-filtros">
                  <ListaFiltros solicitud={solicitud} />
                </Fila>
                <Fila titulo="Alcance" testid="modal-alcance">
                  Todo el país
                </Fila>
                <Fila titulo="Registros" testid="modal-registros">
                  <span className="font-semibold">≈ {fmtNum(solicitud.registros)}</span>
                  <span className="text-gray-500"> registros esperados</span>
                  <span className="block text-[11px] text-gray-400 mt-0.5">
                    Cifra de demostración. En la plataforma será el conteo exacto con estos filtros.
                  </span>
                </Fila>
                <Fila titulo="Archivo" testid="modal-archivo">
                  <span className="font-mono text-xs break-all">{solicitud.patron}</span>
                  <span className="block text-[11px] text-gray-400 mt-0.5">Formato CSV.</span>
                </Fila>
                <Fila titulo="Vigencia" testid="modal-vigencia">
                  Disponible por {VIGENCIA_DIAS} días desde que el archivo esté listo.
                </Fila>
                <Fila titulo="Descargas" testid="modal-cupo">
                  En progreso: {enProgreso} de {MAX_EN_PROGRESO}.
                  {!limiteAlcanzado && ` Con esta serán ${quedaraEn} de ${MAX_EN_PROGRESO}.`}
                  {!limiteAlcanzado && quedaraEn === MAX_EN_PROGRESO && (
                    <span data-testid="modal-ultimo-cupo" className="block text-xs text-amber-700 mt-0.5">
                      Será tu última descarga simultánea: no podrás pedir otra hasta que termine alguna.
                    </span>
                  )}
                </Fila>
              </dl>

              <div
                data-testid="modal-aviso-datos"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              >
                <span aria-hidden="true" className="mt-px">⚠</span>
                <p>
                  <span className="font-semibold">El archivo incluye datos personales y sensibles.</span> Descárgalo solo si lo necesitas y guárdalo de forma segura.
                </p>
              </div>

              {solicitud.grande && (
                <div
                  data-testid="modal-aviso-grande"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"
                >
                  <span aria-hidden="true" className="mt-px">⏱</span>
                  <p>
                    <span className="font-semibold">Este archivo es muy grande</span> (más de {fmtNum(UMBRAL_ARCHIVO_GRANDE)} registros) y puede tardar varios minutos en generarse. Puedes seguir usando la plataforma mientras tanto.
                  </p>
                </div>
              )}

              {limiteAlcanzado && (
                <p
                  role="alert"
                  data-testid="modal-limite"
                  className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  Ya tienes {MAX_EN_PROGRESO} descargas en progreso. Espera a que termine alguna para confirmar esta.
                </p>
              )}
            </div>

            <div className={PIE}>
              <button
                type="button"
                data-testid="btn-cancelar"
                onClick={onCancelar}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-autofocus
                data-testid="btn-confirmar"
                disabled={limiteAlcanzado}
                onClick={onConfirmar}
                className="px-5 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Confirmar y generar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ListaFiltros({ solicitud }) {
  const { filtros, casillas, todo } = solicitud;
  if (todo) {
    return (
      <div>
        <p className="font-medium">Todos los registros del descargable</p>
        <p className="text-xs text-gray-500">Sin rango de fechas ni filtros avanzados.</p>
        {casillas.length > 0 && <p className="text-xs text-gray-500 mt-0.5">{casillas.join(" · ")}</p>}
      </div>
    );
  }
  if (filtros.length === 0 && casillas.length === 0) return <span className="text-gray-500">Sin filtros.</span>;
  return (
    <ul className="space-y-1">
      {filtros.map((x) => (
        <li key={x.id} data-testid={`modal-filtro-${x.id}`}>
          <span className="text-gray-500">{x.etiqueta}:</span> <span className="font-medium">{x.texto}</span>
        </li>
      ))}
      {casillas.map((c) => (
        <li key={c} data-testid="modal-casilla">
          <span className="font-medium">{c}</span>
        </li>
      ))}
    </ul>
  );
}
