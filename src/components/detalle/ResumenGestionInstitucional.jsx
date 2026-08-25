import { useState } from "react";
import {
  entidadesPorCaso,
  generarEntidadesGenerico,
  SECTORES_ENTIDAD,
  ACCIONES_ADELANTADAS_POR_ENTIDAD,
} from "../../data/entidadesData";
import { oficios as todosLosOficios, ESTADOS_OFICIO } from "../../data/oficiosData";
import ModalDetalleIndicador from "../ModalDetalleIndicador";

const ESTADOS_OFICIO_EN_GESTION = ESTADOS_OFICIO.filter(
  (e) => e !== "Radicado" && e !== "Respondido"
);

const TONES = {
  violet: { bg: "bg-violet-50", border: "border-violet-100", label: "text-violet-500", value: "text-violet-700" },
  red:    { bg: "bg-red-50",    border: "border-red-100",    label: "text-red-500",    value: "text-red-700" },
  green:  { bg: "bg-green-50",  border: "border-green-100",  label: "text-green-500",  value: "text-green-700" },
  amber:  { bg: "bg-amber-50",  border: "border-amber-100",  label: "text-amber-500",  value: "text-amber-700" },
  gray:   { bg: "bg-gray-50",   border: "border-gray-100",   label: "text-gray-500",   value: "text-gray-700" },
};

// Meter: el relleno lleva el color de severidad; el track sin rellenar es un escalón
// más claro de la misma rampa (nunca gris genérico) para que el estado se lea en el anillo completo.
const TONE_RING = {
  green: { track: "stroke-green-100", fill: "stroke-green-500" },
  amber: { track: "stroke-amber-100", fill: "stroke-amber-500" },
  red:   { track: "stroke-red-100",   fill: "stroke-red-500" },
  gray:  { track: "stroke-gray-100",  fill: "stroke-gray-300" },
};

const barreraEstadoColor = {
  Articulando: "bg-orange-100 text-orange-700 border-orange-200",
  Activo:      "bg-red-100 text-red-700 border-red-200",
  Resuelto:    "bg-green-100 text-green-700 border-green-200",
};

const oficioBucketColor = {
  "En gestión": "bg-amber-100 text-amber-700 border-amber-200",
  "Radicado":   "bg-teal-100 text-teal-700 border-teal-200",
  "Respondido": "bg-green-100 text-green-700 border-green-200",
};

// Umbrales RAG para el % de obligaciones completadas: <40% crítico, 40–79% en progreso, ≥80% completo.
function toneParaPorcentaje(pct) {
  if (pct == null) return "gray";
  if (pct >= 80) return "green";
  if (pct >= 40) return "amber";
  return "red";
}

function totalObligacionesDe(entidad) {
  return ACCIONES_ADELANTADAS_POR_ENTIDAD[entidad.entidad]?.length ?? 0;
}

function completadasDe(entidad) {
  return entidad.obligacionesCompletadas?.length ?? 0;
}

function CircularProgress({ pct, tone }) {
  const size = 88;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * (pct ?? 0)) / 100;
  const ring = TONE_RING[tone] ?? TONE_RING.gray;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={strokeWidth} className={ring.track} />
        {pct != null && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={ring.fill}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-sm font-bold ${TONES[tone]?.value ?? "text-gray-500"}`}>
          {pct != null ? `${pct}%` : "—"}
        </span>
      </div>
    </div>
  );
}

function StatTile({ icon, label, value, tone = "violet", onClick }) {
  const t = TONES[tone] ?? TONES.violet;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${t.bg} border ${t.border} rounded-xl px-4 py-3 text-left w-full cursor-pointer hover:shadow-sm hover:brightness-[0.98] transition-all`}
    >
      <p className={`text-xs font-medium ${t.label} flex items-center gap-1`}>
        <span>{icon}</span>{label}
      </p>
      <p className={`text-2xl font-bold mt-0.5 ${t.value}`}>{value}</p>
    </button>
  );
}

export default function ResumenGestionInstitucional({ casoId, barreras }) {
  const entidades = entidadesPorCaso[casoId] ?? generarEntidadesGenerico();
  const oficiosDelCaso = todosLosOficios.filter((o) => o.casoId === casoId);

  const totalObligaciones = entidades.reduce((sum, e) => sum + totalObligacionesDe(e), 0);
  const completadasObligaciones = entidades.reduce((sum, e) => sum + completadasDe(e), 0);
  const pctGlobal = totalObligaciones > 0 ? Math.round((completadasObligaciones / totalObligaciones) * 100) : null;
  const toneGlobal = toneParaPorcentaje(pctGlobal);

  const porSector = SECTORES_ENTIDAD.map((sector) => {
    const entidadesSector = entidades.filter((e) => e.sector === sector);
    const total = entidadesSector.reduce((sum, e) => sum + totalObligacionesDe(e), 0);
    const completadas = entidadesSector.reduce((sum, e) => sum + completadasDe(e), 0);
    return {
      sector,
      cantidadEntidades: entidadesSector.length,
      total,
      completadas,
      pct: total > 0 ? Math.round((completadas / total) * 100) : null,
    };
  });

  const barrerasPorEstado = {
    Articulando: barreras.filter((b) => b.estado === "Articulando").length,
    Activo:      barreras.filter((b) => b.estado === "Activo").length,
    Resuelto:    barreras.filter((b) => b.estado === "Resuelto").length,
  };
  const barrerasSinResolver = barrerasPorEstado.Articulando + barrerasPorEstado.Activo;

  const oficiosPorBucket = {
    "En gestión": oficiosDelCaso.filter((o) => ESTADOS_OFICIO_EN_GESTION.includes(o.estado)).length,
    "Radicado":   oficiosDelCaso.filter((o) => o.estado === "Radicado").length,
    "Respondido": oficiosDelCaso.filter((o) => o.estado === "Respondido").length,
  };

  const [modal, setModal] = useState(null);

  const obligacionesFlat = (lista) =>
    lista.flatMap((e) => {
      const opciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[e.entidad] ?? [];
      const completadasSet = new Set(e.obligacionesCompletadas ?? []);
      return opciones.map((obligacion) => ({
        entidad: e.entidad,
        sector: e.sector,
        obligacion,
        completada: completadasSet.has(obligacion),
      }));
    });

  const abrirEntidades = () =>
    setModal({ tipo: "entidades", titulo: "Entidades agregadas", filas: entidades });

  const abrirObligaciones = (sector) =>
    setModal({
      tipo: "obligaciones",
      titulo: sector ? `Obligaciones completadas — ${sector}` : "Obligaciones completadas",
      filas: obligacionesFlat(sector ? entidades.filter((e) => e.sector === sector) : entidades),
    });

  const abrirBarreras = (estado) =>
    setModal({
      tipo: "barreras",
      titulo: estado ? `Barreras — ${estado}` : "Barreras sin resolver",
      filas: estado ? barreras.filter((b) => b.estado === estado) : barreras.filter((b) => b.estado !== "Resuelto"),
    });

  const abrirOficios = (bucket) =>
    setModal({
      tipo: "oficios",
      titulo: `Oficios — ${bucket}`,
      filas: oficiosDelCaso.filter((o) =>
        bucket === "En gestión" ? ESTADOS_OFICIO_EN_GESTION.includes(o.estado) : o.estado === bucket
      ),
    });

  return (
    <div className="bg-gradient-to-br from-violet-50/60 to-white border border-violet-100 rounded-xl p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="text-lg">📊</span>
        <h3 className="text-sm font-bold text-gray-900">Resumen de Gestión Institucional</h3>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile icon="🏛️" label="Entidades agregadas" value={entidades.length} tone="violet" onClick={abrirEntidades} />
        <StatTile
          icon="📋"
          label="Obligaciones completadas"
          value={pctGlobal != null ? `${completadasObligaciones}/${totalObligaciones} · ${pctGlobal}%` : "Sin obligaciones"}
          tone={toneGlobal}
          onClick={() => abrirObligaciones()}
        />
        <StatTile
          icon="⚠️"
          label="Barreras sin resolver"
          value={barrerasSinResolver}
          tone={barrerasSinResolver > 0 ? "red" : "green"}
          onClick={() => abrirBarreras()}
        />
        <StatTile
          icon="📄"
          label="Oficios en gestión"
          value={oficiosPorBucket["En gestión"]}
          tone={oficiosPorBucket["En gestión"] > 0 ? "amber" : "green"}
          onClick={() => abrirOficios("En gestión")}
        />
      </div>

      {/* % obligaciones completadas por sector */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          % Obligaciones completadas por sector
        </p>
        <div className="grid grid-cols-3 gap-2">
          {porSector.map((s) => {
            const tone = toneParaPorcentaje(s.pct);
            return (
              <button
                type="button"
                key={s.sector}
                onClick={() => abrirObligaciones(s.sector)}
                className="flex flex-col items-center text-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <CircularProgress pct={s.pct} tone={tone} />
                <span className="text-xs font-medium text-gray-700 mt-1">{s.sector}</span>
                <span className="text-[11px] text-gray-400">
                  {s.cantidadEntidades} entidad{s.cantidadEntidades === 1 ? "" : "es"}
                </span>
                <span className="text-[11px] text-gray-400">
                  {s.total > 0 ? `${s.completadas}/${s.total} obligaciones` : "Sin obligaciones"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Barreras y oficios por estado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-violet-100">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Barreras por estado
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(barrerasPorEstado).map(([estado, count]) => (
              <button
                type="button"
                key={estado}
                onClick={() => abrirBarreras(estado)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer hover:brightness-95 transition-all ${barreraEstadoColor[estado]}`}
              >
                {estado}: {count}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Oficios por estado
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(oficiosPorBucket).map(([bucket, count]) => (
              <button
                type="button"
                key={bucket}
                onClick={() => abrirOficios(bucket)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer hover:brightness-95 transition-all ${oficioBucketColor[bucket]}`}
              >
                {bucket}: {count}
              </button>
            ))}
          </div>
        </div>
      </div>

      {modal && (
        <ModalDetalleIndicador
          titulo={modal.titulo}
          tipo={modal.tipo}
          filas={modal.filas}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}
