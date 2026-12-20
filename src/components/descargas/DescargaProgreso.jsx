// Página de una descarga (/descargas/:trabajoId): sigue el avance del trabajo con polling y cubre los casos
//   · la descarga no existe (o es de otra persona) → «No encontramos esta descarga»
//   · está en progreso (en cola o en ejecución)   → barra de avance, pasos y aviso del correo
//   · ya terminó (lista, fallida o expirada)       → descarga del archivo o «Ejecutar de nuevo»
// La página no lee los trabajos directamente: los consulta a una API simulada (descargasApi.js) cada pocos
// segundos (sondeoDescarga.js), igual que lo haría contra el servidor.
import { useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { MAX_EN_PROGRESO, VIGENCIA_DIAS } from "../../data/descargasData";
import { fmtFecha, fmtFechaHora, fmtNum } from "./descargasLogica";
import { INTERVALO_CONSULTA_MS } from "./descargasSimulacion";
import { EN_PROGRESO, ESTADOS, ejecutarDeNuevo } from "./descargasTrabajos";
import { usePollingDescarga } from "./sondeoDescarga";
import BadgeEstado from "./BadgeEstado";
import PanelDemoSeguimiento from "./PanelDemoSeguimiento";
import PasosDescarga from "./PasosDescarga";

const ENCABEZADOS = {
  en_cola: {
    titulo: "Tu descarga está en cola",
    detalle: "Está esperando su turno y en unos segundos empezará a generarse. Puedes salir de esta página: la dirección sigue activa.",
  },
  en_ejecucion: {
    titulo: "Estamos generando tu archivo",
    detalle:
      "Las filas se escriben en el archivo CSV a medida que se leen. Puedes cambiar de pestaña, cerrar sesión y volver a esta dirección: el trabajo sigue en el servidor.",
  },
  listo: {
    titulo: "Tu archivo está listo",
    detalle: "El archivo CSV se generó completo y ya puedes descargarlo.",
  },
  fallido: {
    titulo: "No se pudo generar el archivo",
    detalle:
      "Algo falló mientras se generaba. El detalle técnico queda en el registro de la plataforma. Puedes ejecutar la descarga de nuevo con los mismos filtros.",
  },
  expirado: {
    titulo: "El archivo ya no está disponible",
    detalle: `Los archivos se conservan ${VIGENCIA_DIAS} días. Puedes ejecutar la descarga de nuevo con los mismos filtros: se crea una descarga nueva con su propia dirección.`,
  },
};

const horaDe = (iso) => (iso ? iso.split("T")[1]?.slice(0, 5) || "" : "");
const segundosHasta = (ms, ahora) => (ms ? Math.max(0, Math.ceil((ms - ahora) / 1000)) : null);

// ── Iconos ────────────────────────────────────────────────────────────────────
function IconoCorreo({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </svg>
  );
}

function IconoArchivo({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

function IconoAlerta({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l9.5 17h-19z" />
      <path d="M12 10v4.5M12 17.5v.5" />
    </svg>
  );
}

function IconoGiro({ className }) {
  return (
    <svg className={`${className} animate-spin motion-reduce:animate-none`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ── Piezas de la página ───────────────────────────────────────────────────────
function Dato({ titulo, children, testid }) {
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-0.5 border-b border-gray-100 py-2.5 last:border-b-0 sm:grid-cols-[9rem_1fr]">
      <dt className="pt-0.5 text-xs font-semibold uppercase tracking-wide text-gray-400">{titulo}</dt>
      <dd data-testid={testid} className="min-w-0 text-sm text-gray-800">
        {children}
      </dd>
    </div>
  );
}

function AccionesDeSalida() {
  return (
    <div className="flex flex-wrap gap-2">
      <Link to="/descargas" className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
        Volver a «Descargas»
      </Link>
      <Link
        to="/descargas/mis-descargas"
        className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
      >
        Ver «Mis descargas»
      </Link>
    </div>
  );
}

// Anuncio para lectores de pantalla: solo dice el estado, así no se repite con cada consulta.
function AnuncioEstado({ estado }) {
  return (
    <p role="status" aria-live="polite" data-testid="anuncio-estado" className="sr-only">
      {`Estado de la descarga: ${ESTADOS[estado].etiqueta}.`}
    </p>
  );
}

function CargandoDescarga() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Consultando el estado de la descarga"
      data-testid="descarga-cargando"
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-5 w-64 animate-pulse rounded bg-gray-200 motion-reduce:animate-none" />
          <div className="h-3.5 w-96 max-w-full animate-pulse rounded bg-gray-100 motion-reduce:animate-none" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded-full bg-gray-100 motion-reduce:animate-none" />
      </div>
      <div className="mt-6 h-3 w-full animate-pulse rounded-full bg-gray-100 motion-reduce:animate-none" />
      <div className="mt-6 grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="mx-auto h-7 w-7 animate-pulse rounded-full bg-gray-100 motion-reduce:animate-none" />
        ))}
      </div>
      <p className="mt-5 flex items-center gap-2 text-xs text-gray-500">
        <IconoGiro className="h-3.5 w-3.5" /> Consultando el estado de la descarga…
      </p>
    </div>
  );
}

// Spec (DEC-05): quien no es el solicitante, o una dirección que no existe, recibe «no encontrado».
function NoEncontrada() {
  return (
    <div data-testid="descarga-no-encontrada" className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
      <h2 className="text-lg font-bold text-gray-900">No encontramos esta descarga</h2>
      <p className="mx-auto mt-1 max-w-lg text-sm text-gray-500">
        Esta dirección no corresponde a ninguna descarga tuya: puede estar mal escrita o ser de otra persona (por seguridad no
        distinguimos los dos casos). Si la pediste en otra sesión de la demostración, abre «Mis descargas».
      </p>
      <p data-testid="sondeo-detenido" className="mx-auto mt-3 max-w-lg text-xs text-gray-400">
        Dejamos de consultar: una dirección que no existe no cambia sola.
      </p>
      <div className="mt-5 flex justify-center gap-2">
        <Link to="/descargas" className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
          Nueva descarga
        </Link>
        <Link
          to="/descargas/mis-descargas"
          className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
        >
          Ver «Mis descargas»
        </Link>
      </div>
    </div>
  );
}

// La primera consulta falló y aún no hay nada que mostrar.
function ErrorDeCarga({ sondeo }) {
  const { fallos, proxima, ahora, consultando, consultarYa } = sondeo;
  const faltan = segundosHasta(proxima, ahora);
  return (
    <div data-testid="descarga-error-carga" className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <div role="alert">
        <h2 className="text-lg font-bold text-red-900">No pudimos consultar el estado de la descarga</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-red-800/90">
          Hubo un problema de conexión con el servidor. Tu descarga no se pierde: sigue en el servidor. Reintentamos automáticamente.
        </p>
      </div>
      <p data-testid="error-carga-reintento" className="mt-3 text-xs tabular-nums text-red-800/80">
        {consultando ? "Consultando…" : `Intento ${fallos} sin respuesta${faltan === null ? "" : ` · próximo reintento en ${faltan} s`}`}
      </p>
      <button
        type="button"
        data-testid="btn-reintentar-ahora"
        disabled={consultando}
        onClick={consultarYa}
        className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-default disabled:opacity-60"
      >
        Reintentar ahora
      </button>
    </div>
  );
}

function BarraAvance({ d }) {
  if (d.estado === "en_cola") {
    return (
      <div data-testid="barra-avance" data-modo="indeterminado">
        <div className="mb-1.5 flex items-baseline justify-between text-sm">
          <span className="font-medium text-gray-700">Esperando turno…</span>
          <span className="text-xs text-gray-400">Todavía no empieza a escribirse el archivo</span>
        </div>
        <div
          role="progressbar"
          aria-label="Avance de la generación del archivo"
          aria-valuetext="En cola: todavía no empieza"
          className="h-3 overflow-hidden rounded-full bg-gray-100"
        >
          <div className="h-full w-1/4 animate-pulse rounded-full bg-amber-300 motion-reduce:animate-none" />
        </div>
      </div>
    );
  }
  const pct = d.estado === "listo" ? 100 : Math.min(99, Math.floor(d.progreso * 100));
  const terminada = d.estado === "listo";
  return (
    <div data-testid="barra-avance" data-modo="determinado" data-porcentaje={pct}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-gray-700">
          <span data-testid="avance-porcentaje" className="tabular-nums">{pct} %</span>
          {terminada ? " completado" : " generado"}
        </span>
        <span data-testid="avance-registros" className="text-xs tabular-nums text-gray-500">
          {fmtNum(d.registrosProcesados)} de {fmtNum(d.registrosTotales)} registros{terminada ? "" : " (estimado)"}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Avance de la generación del archivo"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct} %, ${fmtNum(d.registrosProcesados)} de ${fmtNum(d.registrosTotales)} registros`}
        className="h-3 overflow-hidden rounded-full bg-gray-100"
      >
        <div
          style={{ width: `${pct}%` }}
          className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
            terminada ? "bg-green-500" : "bg-violet-600"
          }`}
        />
      </div>
    </div>
  );
}

// Dice cada cuánto se actualiza la página y cuándo fue la última vez. Es lo que hace visible el polling.
function IndicadorSondeo({ sondeo, enProgreso }) {
  const { consultando, ultimaOk, proxima, ahora, pausada, fallos, consultarYa } = sondeo;
  const hace = ultimaOk ? Math.max(0, Math.round((ahora - ultimaOk) / 1000)) : null;
  const faltan = segundosHasta(proxima, ahora);

  let modo = "espera";
  let contenido;
  if (!enProgreso) {
    modo = "detenido";
    contenido = <span>Actualización automática detenida: el estado de la descarga ya no va a cambiar.</span>;
  } else if (consultando) {
    modo = "consultando";
    contenido = (
      <>
        <IconoGiro className="h-3.5 w-3.5 text-violet-600" />
        <span>Consultando el estado…</span>
      </>
    );
  } else if (pausada) {
    modo = "pausado";
    contenido = <span>En pausa: esta pestaña está en segundo plano. Al volver se actualiza al instante.</span>;
  } else if (fallos > 0) {
    modo = "reintentando";
    contenido = (
      <>
        <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
        <span className="tabular-nums">
          Sin conexión · reintento {fallos}
          {faltan === null ? "" : ` en ${faltan} s`}
        </span>
      </>
    );
  } else {
    contenido = (
      <>
        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
        <span className="tabular-nums">
          Se actualiza solo cada {Math.round(INTERVALO_CONSULTA_MS / 1000)} s
          {hace === null ? "" : ` · Última actualización: ${hace < 1 ? "justo ahora" : `hace ${hace} s`}`}
          {faltan === null ? "" : ` · Próxima consulta en ${faltan} s`}
        </span>
      </>
    );
  }

  return (
    <div
      data-testid="indicador-sondeo"
      data-modo={modo}
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs text-gray-600"
    >
      <p className="flex flex-wrap items-center gap-2">{contenido}</p>
      {enProgreso && fallos === 0 && (
        <button
          type="button"
          data-testid="btn-actualizar-ahora"
          disabled={consultando}
          onClick={consultarYa}
          className="rounded-full border border-gray-200 bg-white px-3 py-1 font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-default disabled:opacity-50"
        >
          Actualizar ahora
        </button>
      )}
    </div>
  );
}

// Texto fijo (sin cuenta regresiva) para que el lector de pantalla no lo repita cada segundo.
function AvisoSinConexion({ consultarYa, consultando }) {
  return (
    <div
      role="alert"
      data-testid="aviso-sin-conexion"
      className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <p className="min-w-0 flex-1 basis-80">
        <span className="font-semibold">No pudimos actualizar el estado.</span> Perdimos la conexión con el servidor; lo que ves es lo
        último que supimos. La descarga sigue su curso y seguimos intentando solos.
      </p>
      <button
        type="button"
        data-testid="btn-reintentar-ahora"
        disabled={consultando}
        onClick={consultarYa}
        className="shrink-0 rounded-full border border-red-300 bg-white px-4 py-1.5 font-medium text-red-700 hover:bg-red-100 disabled:cursor-default disabled:opacity-60"
      >
        Reintentar ahora
      </button>
    </div>
  );
}

// A qué correo llega el aviso cuando el archivo queda completo.
function AvisoCorreo({ d }) {
  const correo = (
    <strong data-testid="correo-notificacion" className="font-semibold">
      {d.correoNotificacion}
    </strong>
  );
  if (d.estado === "listo") {
    const [fecha = "", hora = ""] = fmtFechaHora(d.notificadaEn).split(" ");
    return (
      <div
        data-testid="aviso-correo"
        data-situacion="enviado"
        className="flex gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
      >
        <IconoCorreo className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
        <p>
          Te enviamos el aviso de que el archivo está completo a {correo}
          {fecha ? ` el ${fecha}${hora ? ` a las ${hora}` : ""}` : ""}.
        </p>
      </div>
    );
  }
  return (
    <div
      data-testid="aviso-correo"
      data-situacion="pendiente"
      className="flex gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-950"
    >
      <IconoCorreo className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
      <div>
        <p className="font-semibold">Te avisaremos por correo cuando el archivo esté completo</p>
        <p className="mt-0.5 text-violet-900/90">
          Enviaremos la notificación a {correo}, el correo de tu cuenta, con el enlace a esta página. Puedes cerrar esta página o seguir
          trabajando: la descarga continúa en segundo plano y también la encuentras en «Mis descargas».
        </p>
      </div>
    </div>
  );
}

function BloqueListo({ d }) {
  const [iniciada, setIniciada] = useState(false);
  return (
    <div data-testid="descarga-lista" className="rounded-xl border border-green-200 bg-green-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <IconoArchivo className="h-9 w-9 shrink-0 text-green-600" />
          <div className="min-w-0">
            <p data-testid="listo-archivo" className="break-all font-mono text-sm text-gray-900">
              {d.archivo}
            </p>
            <p data-testid="listo-detalle" className="mt-0.5 text-xs text-gray-600">
              CSV · {fmtNum(d.registrosTotales)} registros · {d.tamano}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="btn-descargar-archivo"
          onClick={() => setIniciada(true)}
          className="rounded-full bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
        >
          Descargar archivo
        </button>
      </div>
      {d.venceEn && (
        <p className="mt-3 text-sm text-gray-700">{`El archivo estará disponible hasta el ${fmtFecha(d.venceEn)} (${VIGENCIA_DIAS} días).`}</p>
      )}
      <p className="mt-0.5 text-xs text-gray-500">Puedes descargarlo varias veces mientras el archivo exista.</p>
      {iniciada && (
        <p
          role="status"
          data-testid="descarga-simulada"
          className="mt-3 rounded-lg border border-green-200 bg-white px-3 py-2 text-sm text-green-800"
        >
          Descarga simulada: en la plataforma el navegador guardaría «{d.archivo}» en tu computador. Este mockup no genera ningún archivo.
        </p>
      )}
      <p
        data-testid="aviso-datos-personales"
        className="mt-3 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
      >
        <IconoAlerta className="mt-px h-4 w-4 shrink-0 text-amber-600" />
        <span>El archivo incluye datos personales y sensibles. Guárdalo y compártelo solo según la política de protección de datos.</span>
      </p>
    </div>
  );
}

// «Ejecutar de nuevo» (fallida o expirada): crea una descarga nueva con los mismos filtros y una dirección nueva.
function BloqueReintento({ d }) {
  const navigate = useNavigate();
  const { limiteAlcanzado } = useOutletContext();
  const [sinCupo, setSinCupo] = useState(false);
  const bloqueado = limiteAlcanzado || sinCupo;

  const ejecutar = () => {
    const nueva = ejecutarDeNuevo(d.id);
    if (nueva) navigate(`/descargas/${nueva.id}`);
    else setSinCupo(true);
  };

  return (
    <div data-testid="bloque-reintento" className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-72 text-sm text-gray-700">
          Se crea una descarga nueva con los mismos filtros y una dirección nueva. Cuenta como una de tus {MAX_EN_PROGRESO} descargas
          en progreso.
        </p>
        <button
          type="button"
          data-testid="btn-ejecutar-de-nuevo"
          disabled={bloqueado}
          aria-describedby={bloqueado ? "reintento-sin-cupo" : undefined}
          onClick={ejecutar}
          className="shrink-0 rounded-full bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Ejecutar de nuevo
        </button>
      </div>
      {bloqueado && (
        <p id="reintento-sin-cupo" data-testid="reintento-sin-cupo" className="mt-2 text-sm text-red-700">
          Ya tienes {MAX_EN_PROGRESO} descargas en progreso, el máximo permitido. Podrás ejecutarla de nuevo cuando termine alguna.
        </p>
      )}
    </div>
  );
}

function vigenciaTexto(d) {
  if (d.estado === "listo") return `${fmtFecha(d.venceEn)} ${horaDe(d.terminadaEn)}`.trim();
  if (d.estado === "expirado") return d.venceEn ? `Venció el ${fmtFecha(d.venceEn)}` : "Ya venció";
  if (d.estado === "fallido") return "—";
  return `${VIGENCIA_DIAS} días después de terminar`;
}

function ResumenSolicitud({ d }) {
  const s = d.solicitud;
  const listo = d.estado === "listo";
  return (
    <section aria-labelledby="titulo-resumen" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 id="titulo-resumen" className="text-sm font-bold text-gray-900">
        Detalle de la solicitud
      </h3>
      <p className="mt-0.5 text-xs text-gray-500">
        Es lo que pediste al confirmar y no se puede cambiar. Para otro conjunto de datos, crea una descarga nueva.
      </p>
      <dl className="mt-3">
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
                <li key={c} className="font-medium">
                  {c}
                </li>
              ))}
            </ul>
          )}
        </Dato>
        <Dato titulo="Registros" testid="progreso-registros">
          {listo ? `${fmtNum(d.registrosTotales)} · ${d.tamano}` : `≈ ${fmtNum(s.registros)}`}
        </Dato>
        <Dato titulo="Archivo" testid="progreso-archivo">
          <span className="break-all font-mono text-xs">{s.nombreArchivo}</span>
        </Dato>
        <Dato titulo="Solicitada" testid="progreso-solicitada">
          {fmtFechaHora(d.creadaEn)}
        </Dato>
        <Dato titulo="Inicio" testid="progreso-inicio">
          {d.iniciadaEn ? fmtFechaHora(d.iniciadaEn) : d.estado === "en_cola" ? "Aún no empieza" : "—"}
        </Dato>
        <Dato titulo="Fin" testid="progreso-fin">
          {d.terminadaEn ? fmtFechaHora(d.terminadaEn) : "—"}
        </Dato>
        <Dato titulo="Disponible hasta" testid="progreso-vigencia">
          {vigenciaTexto(d)}
        </Dato>
        <Dato titulo="Identificador" testid="progreso-id">
          <span className="break-all font-mono text-xs">{d.id}</span>
          <span className="mt-0.5 block text-[11px] text-gray-400">Solo quien la solicitó puede abrir esta dirección.</span>
        </Dato>
      </dl>
    </section>
  );
}

function VistaDescarga({ sondeo }) {
  const d = sondeo.descarga;
  const enProgreso = EN_PROGRESO.includes(d.estado);
  const { titulo, detalle } = ENCABEZADOS[d.estado];

  return (
    <div data-testid="descarga-progreso" data-trabajo={d.id} data-estado={d.estado} className="flex flex-col gap-5">
      <AnuncioEstado estado={d.estado} />

      <section aria-labelledby="titulo-descarga" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 id="titulo-descarga" className="text-lg font-bold text-gray-900">
              {titulo}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">{detalle}</p>
          </div>
          <div className="shrink-0">
            <BadgeEstado estado={d.estado} />
          </div>
        </div>

        {(enProgreso || d.estado === "listo") && (
          <div className="mt-5">
            <BarraAvance d={d} />
          </div>
        )}
        {d.estado !== "expirado" && (
          <div className="mt-6 px-2">
            <PasosDescarga estado={d.estado} />
          </div>
        )}

        {d.estado === "listo" && (
          <div className="mt-6">
            <BloqueListo d={d} />
          </div>
        )}
        {(d.estado === "fallido" || d.estado === "expirado") && (
          <div className="mt-6">
            <BloqueReintento d={d} />
          </div>
        )}
        {(enProgreso || d.estado === "listo") && (
          <div className="mt-4">
            <AvisoCorreo d={d} />
          </div>
        )}

        <div className="mt-4">
          <IndicadorSondeo sondeo={sondeo} enProgreso={enProgreso} />
          {sondeo.fallos > 0 && <AvisoSinConexion consultarYa={sondeo.consultarYa} consultando={sondeo.consultando} />}
        </div>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <AccionesDeSalida />
        </div>
      </section>

      <ResumenSolicitud d={d} />
    </div>
  );
}

function SeguimientoDescarga({ id }) {
  const sondeo = usePollingDescarga(id);
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        {sondeo.fase === "cargando" && <CargandoDescarga />}
        {sondeo.fase === "no-existe" && <NoEncontrada />}
        {sondeo.fase === "error" && <ErrorDeCarga sondeo={sondeo} />}
        {sondeo.fase === "ok" && <VistaDescarga sondeo={sondeo} />}
      </div>
      <PanelDemoSeguimiento sondeo={sondeo} />
    </div>
  );
}

export default function DescargaProgreso() {
  const { trabajoId } = useParams();
  // Con otra dirección se vuelve a empezar de cero (otro sondeo, otro estado).
  return <SeguimientoDescarga key={trabajoId} id={trabajoId} />;
}
