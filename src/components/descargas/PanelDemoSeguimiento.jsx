// Panel de demostración de la página de una descarga (solo para el mockup): permite cambiar el estado de la descarga,
// simular una falla de conexión, abrir una dirección que no existe y ver, consulta por consulta, qué hace el polling.
import { Link } from "react-router-dom";
import { MAX_EN_PROGRESO } from "../../data/descargasData";
import { fijarConexionCaida, useConexionCaida, useRegistroConsultas } from "./descargasApi";
import { fmtNum } from "./descargasLogica";
import { ESTADOS, cambiarEstado, reiniciarSimulacion } from "./descargasTrabajos";
import { ESPERAS_REINTENTO_MS, ID_INEXISTENTE, INTERVALO_CONSULTA_MS } from "./descargasSimulacion";

const ESTADOS_DEMO = ["en_cola", "en_ejecucion", "listo", "fallido", "expirado"];

const pad = (n) => String(n).padStart(2, "0");
function horaCompleta(ms) {
  const f = new Date(ms);
  return `${pad(f.getHours())}:${pad(f.getMinutes())}:${pad(f.getSeconds())}`;
}

const SEGUNDOS = (ms) => Math.round(ms / 1000);

const CHIP_RESULTADO = {
  200: { texto: "200", clases: "bg-green-50 text-green-700 border-green-200" },
  404: { texto: "404", clases: "bg-amber-50 text-amber-700 border-amber-200" },
  "sin-conexion": { texto: "sin conexión", clases: "bg-red-50 text-red-700 border-red-200" },
};

function EntradaRegistro({ c }) {
  const chip = CHIP_RESULTADO[c.resultado];
  return (
    <li data-testid="consulta" data-resultado={c.resultado} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 py-1.5 text-xs">
      <span className="w-6 text-right tabular-nums text-gray-400">#{c.n}</span>
      <span className="tabular-nums text-gray-500">{horaCompleta(c.hora)}</span>
      <span className={`rounded-full border px-1.5 py-px font-semibold ${chip.clases}`}>{chip.texto}</span>
      {c.estado && <span className="text-gray-700">{ESTADOS[c.estado]?.etiqueta}</span>}
      {c.resumen && <span className="tabular-nums text-gray-500">{c.resumen}</span>}
    </li>
  );
}

export default function PanelDemoSeguimiento({ sondeo }) {
  const { fase, descarga, consultarYa } = sondeo;
  const { consultas, total, ultimaRespuesta } = useRegistroConsultas();
  const conexionCaida = useConexionCaida();

  const pasarA = (estado) => {
    cambiarEstado(descarga.id, estado);
    consultarYa();
  };
  const reiniciar = () => {
    reiniciarSimulacion(descarga.id);
    consultarYa();
  };

  return (
    <aside
      data-testid="demo-estado-trabajo"
      aria-label="Demostración"
      className="rounded-xl border border-dashed border-violet-300 bg-violet-50/60 p-4"
    >
      <p className="text-xs font-semibold text-violet-900">Demostración</p>
      <p className="mt-1 text-xs text-violet-800/80">
        Solo para revisar el mockup: cambia el estado de la descarga, simula una falla de conexión y mira cada consulta que hace la
        página. Un estado fijado a mano libera o toma un lugar de las {MAX_EN_PROGRESO} descargas en progreso.
      </p>

      <div className="mt-3">
        <p className="mb-1 flex items-baseline justify-between text-xs font-semibold text-violet-900">
          <span>Consultas al servidor</span>
          <span className="font-normal text-violet-800/80">
            Total: <span data-testid="consultas-total" className="font-semibold tabular-nums">{fmtNum(total)}</span>
          </span>
        </p>
        {consultas.length === 0 ? (
          <p data-testid="log-consultas-vacio" className="rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-gray-500">
            Aún no hay consultas.
          </p>
        ) : (
          <ol data-testid="log-consultas" className="divide-y divide-gray-100 rounded-lg border border-violet-200 bg-white px-3">
            {consultas.slice(0, 6).map((c) => (
              <EntradaRegistro key={c.n} c={c} />
            ))}
          </ol>
        )}
        {ultimaRespuesta && (
          <details className="mt-2 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-gray-600">
            <summary className="cursor-pointer font-medium text-violet-800">Última respuesta del servidor</summary>
            <pre
              tabIndex={0}
              aria-label="Última respuesta del servidor"
              data-testid="ultima-respuesta"
              className="mt-2 max-h-56 overflow-auto rounded bg-gray-50 p-2 text-[11px] leading-snug text-gray-700"
            >
              {JSON.stringify(ultimaRespuesta, null, 2)}
            </pre>
          </details>
        )}
      </div>
      {fase === "ok" && descarga && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-semibold text-violet-900">Estado de esta descarga</p>
          <div className="flex flex-col gap-1.5">
            {ESTADOS_DEMO.map((e) => (
              <button
                key={e}
                type="button"
                data-testid={`demo-estado-${e}`}
                disabled={descarga.estado === e}
                onClick={() => pasarA(e)}
                className="rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-left text-sm text-violet-800 hover:bg-violet-100 disabled:cursor-default disabled:opacity-50"
              >
                Pasar a «{ESTADOS[e].etiqueta}»
              </button>
            ))}
            <button
              type="button"
              data-testid="demo-reiniciar-simulacion"
              onClick={reiniciar}
              className="rounded-lg border border-violet-300 bg-violet-100 px-3 py-1.5 text-left text-sm font-medium text-violet-900 hover:bg-violet-200"
            >
              Reiniciar simulación
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-violet-800/70">
            Al cambiar el estado a mano la descarga deja de avanzar sola. «Reiniciar simulación» la devuelve a «En cola» y la deja
            avanzar con el reloj (cola → ejecución → lista).
          </p>
        </div>
      )}

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold text-violet-900">Conexión y direcciones</p>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={conexionCaida}
            onChange={(e) => fijarConexionCaida(e.target.checked)}
            data-testid="demo-fallo-red"
            className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-violet-600"
          />
          <span>Simular que se cae la conexión con el servidor</span>
        </label>
        <Link
          to={`/descargas/${ID_INEXISTENTE}`}
          data-testid="demo-url-inexistente"
          className="mt-2 inline-block rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-sm text-violet-800 hover:bg-violet-100"
        >
          Abrir una dirección que no existe
        </Link>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold text-violet-900">Cómo hace el polling</p>
        <ul className="list-disc space-y-1 pl-4 text-[11px] leading-snug text-violet-900/80">
          <li>
            Consulta el estado cada {SEGUNDOS(INTERVALO_CONSULTA_MS)} s mientras la descarga está «En cola» o «En ejecución»; nunca
            hay dos consultas a la vez.
          </li>
          <li>Se detiene cuando la descarga termina (lista, fallida o expirada) o si la dirección no existe (404).</li>
          <li>Con la pestaña en segundo plano no consulta; al volver, consulta de inmediato.</li>
          <li>
            Si falla la conexión, conserva lo último que mostró y reintenta a los {ESPERAS_REINTENTO_MS.map(SEGUNDOS).slice(0, 3).join(", ")}…
            hasta {SEGUNDOS(ESPERAS_REINTENTO_MS[ESPERAS_REINTENTO_MS.length - 1])} s entre intentos.
          </li>
          <li>Al salir de la página cancela la consulta en curso.</li>
        </ul>
      </div>

    </aside>
  );
}
