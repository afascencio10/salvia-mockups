import { ESTADOS } from "./descargasTrabajos";

export default function BadgeEstado({ estado }) {
  const e = ESTADOS[estado] || ESTADOS.en_cola;
  return (
    <span
      data-testid="estado-trabajo"
      data-estado={estado}
      className={`inline-block whitespace-nowrap text-xs font-semibold px-2.5 py-1 rounded-full border ${e.clases}`}
    >
      {e.etiqueta}
    </span>
  );
}
