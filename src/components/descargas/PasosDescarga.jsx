// Recorrido de una descarga: Solicitada → En cola → Generando archivo → Lista.
// Si el trabajo falla, el paso donde se detuvo («Generando archivo») queda marcado con error.
const PASOS = [
  { clave: "solicitada", etiqueta: "Solicitada" },
  { clave: "en_cola", etiqueta: "En cola" },
  { clave: "en_ejecucion", etiqueta: "Generando archivo" },
  { clave: "listo", etiqueta: "Lista" },
];

// Paso en el que está cada estado (índice en PASOS).
const POSICION = { en_cola: 1, en_ejecucion: 2, listo: 3, fallido: 2 };

function situacion(indice, estado) {
  if (estado === "listo") return "hecho";
  const actual = POSICION[estado];
  if (estado === "fallido" && indice === actual) return "error";
  if (indice < actual) return "hecho";
  if (indice === actual) return "actual";
  return "pendiente";
}

const TEXTO_SITUACION = {
  hecho: "completado",
  actual: "en curso",
  pendiente: "pendiente",
  error: "con error",
};

function Marca({ situacion: s }) {
  const base = "relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold";
  if (s === "hecho") {
    return (
      <span className={`${base} border-violet-600 bg-violet-600 text-white`} aria-hidden="true">
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10.5l4 4 8-9" />
        </svg>
      </span>
    );
  }
  if (s === "error") {
    return (
      <span className={`${base} border-red-500 bg-red-500 text-white`} aria-hidden="true">
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </span>
    );
  }
  if (s === "actual") {
    return (
      <span className={`${base} border-violet-600 bg-white`} aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-violet-600 animate-pulse motion-reduce:animate-none" />
      </span>
    );
  }
  return <span className={`${base} border-gray-200 bg-white`} aria-hidden="true" />;
}

export default function PasosDescarga({ estado }) {
  return (
    <ol data-testid="pasos-descarga" aria-label="Pasos de la descarga" className="flex items-start">
      {PASOS.map((p, i) => {
        const s = situacion(i, estado);
        const ultimo = i === PASOS.length - 1;
        const esActual = i === POSICION[estado];
        // El tramo que sale de un paso se pinta solo si ese paso ya terminó.
        const tramo = s === "hecho" && !ultimo ? "after:bg-violet-600" : "after:bg-gray-200";
        return (
          <li
            key={p.clave}
            data-paso={p.clave}
            data-situacion={s}
            aria-current={esActual ? "step" : undefined}
            className={`relative flex flex-1 flex-col items-center text-center ${
              ultimo ? "" : `after:absolute after:left-1/2 after:top-3.5 after:h-0.5 after:w-full after:-translate-y-1/2 ${tramo}`
            }`}
          >
            <Marca situacion={s} />
            <span
              className={`mt-2 text-xs font-medium ${
                s === "error" ? "text-red-700" : s === "pendiente" ? "text-gray-400" : s === "actual" ? "text-violet-700" : "text-gray-700"
              }`}
            >
              {p.etiqueta}
              <span className="sr-only"> ({TEXTO_SITUACION[s]})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
