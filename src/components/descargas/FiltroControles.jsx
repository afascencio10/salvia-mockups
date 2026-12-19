import { useState } from "react";
import { DEPARTAMENTOS } from "../../data/descargasData";
import {
  ATAJOS_RANGO,
  HOY,
  fmtNum,
  municipiosDe,
  normalizar,
  opcionDeshabilitada,
} from "./descargasLogica";

const claseCampo =
  "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white disabled:bg-gray-50 disabled:text-gray-400";

const chipBase = "text-xs px-3 py-1.5 rounded-full border transition-colors";
const chipActivo = "bg-violet-600 border-violet-600 text-white";
const chipInactivo = "border-gray-300 text-gray-700 hover:bg-gray-50";

// ── Contenedor de cada filtro ─────────────────────────────────────────────────
export function FiltroTarjeta({ f, activo, onLimpiar, etiquetaLimpiar = "Limpiar", ancho = false, revision, children }) {
  return (
    <section
      data-testid={`filtro-${f.id}`}
      data-filter-id={f.id}
      data-control={f.control}
      aria-labelledby={`etiqueta-${f.id}`}
      className={`bg-white rounded-xl border border-gray-200 p-4 ${ancho ? "md:col-span-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="min-w-0">
          <h3 id={`etiqueta-${f.id}`} className="text-sm font-semibold text-gray-800 leading-snug">
            {f.etiqueta}
            {f.obligatorio && (
              <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-wide text-violet-700 bg-violet-50 border border-violet-200 rounded-full px-2 py-0.5">
                Obligatorio
              </span>
            )}
          </h3>
          {revision && (
            <p data-testid={`revision-${f.id}`} className="text-[11px] text-gray-400 mt-0.5 font-mono">
              {f.id} · {f.familia} · sensibilidad {f.sensibilidad.toLowerCase()}
            </p>
          )}
        </div>
        {activo && (
          <button
            type="button"
            onClick={onLimpiar}
            data-testid={`limpiar-${f.id}`}
            className="flex-shrink-0 text-xs text-violet-600 hover:text-violet-800 hover:underline"
          >
            {etiquetaLimpiar}
          </button>
        )}
      </div>
      {children}
      {revision && (
        <div className="mt-3 rounded-lg bg-gray-50 border border-dashed border-gray-300 px-3 py-2 text-[11px] text-gray-500 space-y-0.5">
          <p>
            <span className="font-semibold text-gray-600">Columna del archivo:</span> {f.columna} ·{" "}
            <span className="font-semibold text-gray-600">Cobertura:</span> {f.cobertura}
          </p>
          <p>
            <span className="font-semibold text-gray-600">Regla:</span> {f.regla}
          </p>
        </div>
      )}
    </section>
  );
}

// ── Rango de fechas ───────────────────────────────────────────────────────────
export function ControlRango({ f, valor, onChange, error, ayuda }) {
  const idDesde = `desde-${f.id}`;
  const idHasta = `hasta-${f.id}`;
  const idError = `error-${f.id}`;
  return (
    <div>
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <label htmlFor={idDesde} className="block text-xs font-medium text-gray-500 mb-1">
            Desde
          </label>
          <input
            id={idDesde}
            type="date"
            data-testid={idDesde}
            value={valor.desde}
            max={HOY}
            onChange={(e) => onChange({ ...valor, desde: e.target.value })}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? idError : undefined}
            className={`${claseCampo} w-44 ${error ? "border-red-300" : ""}`}
          />
        </div>
        <div>
          <label htmlFor={idHasta} className="block text-xs font-medium text-gray-500 mb-1">
            Hasta
          </label>
          <input
            id={idHasta}
            type="date"
            data-testid={idHasta}
            value={valor.hasta}
            max={HOY}
            onChange={(e) => onChange({ ...valor, hasta: e.target.value })}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? idError : undefined}
            className={`${claseCampo} w-44 ${error ? "border-red-300" : ""}`}
          />
        </div>
      </div>
      {f.obligatorio && (
        <div role="group" aria-label="Atajos de rango" className="flex flex-wrap gap-1.5 mt-3">
          {ATAJOS_RANGO.map((a) => {
            const r = a.rango();
            const activo = valor.desde === r.desde && valor.hasta === r.hasta;
            return (
              <button
                key={a.id}
                type="button"
                data-testid={`atajo-${f.id}-${a.id}`}
                aria-pressed={activo}
                onClick={() => onChange(r)}
                className={`${chipBase} ${activo ? chipActivo : chipInactivo}`}
              >
                {a.etiqueta}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p id={idError} role="alert" data-testid={idError} className="text-xs text-red-600 mt-2">
          {error}
        </p>
      )}
      {ayuda && <p className="text-[11px] text-gray-400 mt-2">{ayuda}</p>}
    </div>
  );
}

// ── Selección múltiple y lista con búsqueda ───────────────────────────────────
export function ControlLista({ f, valor, onChange, casillas, revision }) {
  const [q, setQ] = useState("");
  const conBusqueda = f.control === "busqueda" || f.opciones.length > 8;
  const visibles = f.opciones.filter((o) => normalizar(o.etiqueta).includes(normalizar(q)));

  const alternar = (v) => {
    const set = new Set(valor);
    if (set.has(v)) set.delete(v);
    else set.add(v);
    onChange(f.opciones.filter((o) => set.has(o.valor)).map((o) => o.valor));
  };

  return (
    <div>
      {conBusqueda && (
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={f.control === "busqueda" ? "Buscar entidad…" : "Buscar en la lista…"}
          aria-label={`Buscar en ${f.etiqueta}`}
          data-testid={`buscar-${f.id}`}
          className={`${claseCampo} mb-2`}
        />
      )}
      <ul
        data-testid={`lista-${f.id}`}
        className="max-h-72 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100"
      >
        {visibles.map((o) => {
          const deshabilitada = opcionDeshabilitada(o, casillas);
          const marcada = valor.includes(o.valor);
          return (
            <li key={o.valor}>
              <label
                className={`flex items-start gap-2.5 px-3 py-2 text-sm ${
                  deshabilitada ? "cursor-not-allowed bg-gray-50 text-gray-400" : "cursor-pointer hover:bg-gray-50 text-gray-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={marcada}
                  disabled={deshabilitada}
                  onChange={() => alternar(o.valor)}
                  data-testid={`opt-${f.id}-${o.valor}`}
                  className="mt-0.5 h-4 w-4 flex-shrink-0 rounded border-gray-300 accent-violet-600"
                />
                <span className="flex-1 min-w-0 leading-snug">
                  {o.etiqueta}
                  {o.nota && <span className="block text-[11px] text-gray-400">{o.nota}</span>}
                  {revision && <span className="block text-[11px] font-mono text-gray-400">valor: {o.valor}</span>}
                </span>
                <span
                  data-testid={`conteo-${f.id}-${o.valor}`}
                  className="flex-shrink-0 text-xs text-gray-400 tabular-nums"
                >
                  {fmtNum(o.registros)}
                </span>
              </label>
            </li>
          );
        })}
        {visibles.length === 0 && <li className="px-3 py-3 text-sm text-gray-400">Sin resultados para «{q}».</li>}
      </ul>
      <p className="text-[11px] text-gray-400 mt-1.5">
        {valor.length === 0
          ? "Sin selección: no se restringe. Si eliges varias, basta con que el registro cumpla una."
          : `${valor.length} ${valor.length === 1 ? "opción elegida" : "opciones elegidas"}.`}
      </p>
    </div>
  );
}

// ── Selección única ───────────────────────────────────────────────────────────
export function ControlUnica({ f, valor, onChange, ayuda }) {
  const nombre = `unica-${f.id}`;
  return (
    <div>
      <div role="radiogroup" aria-labelledby={`etiqueta-${f.id}`} className="border border-gray-200 rounded-lg divide-y divide-gray-100">
        {!f.obligatorio && (
          <label className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name={nombre}
              checked={valor === ""}
              onChange={() => onChange("")}
              data-testid={`opt-${f.id}-todas`}
              className="h-4 w-4 accent-violet-600"
            />
            <span className="flex-1">Todas</span>
          </label>
        )}
        {f.opciones.map((o) => (
          <label key={o.valor} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name={nombre}
              checked={valor === o.valor}
              onChange={() => onChange(o.valor)}
              data-testid={`opt-${f.id}-${o.valor}`}
              className="h-4 w-4 accent-violet-600"
            />
            <span className="flex-1">{o.etiqueta}</span>
            <span data-testid={`conteo-${f.id}-${o.valor}`} className="text-xs text-gray-400 tabular-nums">
              {fmtNum(o.registros)}
            </span>
          </label>
        ))}
      </div>
      {ayuda && <p className="text-[11px] text-gray-400 mt-1.5">{ayuda}</p>}
    </div>
  );
}

// ── Sí / No / Todos ───────────────────────────────────────────────────────────
export function ControlSiNo({ f, valor, onChange }) {
  const nombre = `sino-${f.id}`;
  const opciones = [{ valor: "todos", etiqueta: "Todos" }, ...f.opciones];
  return (
    <div role="radiogroup" aria-labelledby={`etiqueta-${f.id}`} className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
      {opciones.map((o, i) => (
        <label key={o.valor} className={`cursor-pointer ${i > 0 ? "border-l border-gray-200" : ""}`}>
          <input
            type="radio"
            name={nombre}
            value={o.valor}
            checked={valor === o.valor}
            onChange={() => onChange(o.valor)}
            data-testid={`opt-${f.id}-${o.valor}`}
            className="peer sr-only"
          />
          <span className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-inset">
            {o.etiqueta}
            {o.registros !== undefined && (
              <span data-testid={`conteo-${f.id}-${o.valor}`} className="ml-1.5 text-xs opacity-70 tabular-nums">
                {fmtNum(o.registros)}
              </span>
            )}
          </span>
        </label>
      ))}
    </div>
  );
}

// ── Departamento → Municipio (en cascada) ─────────────────────────────────────
export function ControlCascada({ f, valor, onChange }) {
  const [q, setQ] = useState("");
  const municipios = valor.dep ? municipiosDe(valor.dep) : [];
  const visibles = municipios.filter((m) => normalizar(m[1]).includes(normalizar(q)));
  const dep = DEPARTAMENTOS.find((d) => d.codigo === valor.dep);
  const conBusqueda = municipios.length > 8;

  const alternar = (cod) => {
    const set = new Set(valor.muns);
    if (set.has(cod)) set.delete(cod);
    else set.add(cod);
    onChange({ dep: valor.dep, muns: municipios.filter((m) => set.has(m[0])).map((m) => m[0]) });
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label htmlFor={`dep-${f.id}`} className="block text-xs font-medium text-gray-500 mb-1">
          Departamento
        </label>
        <select
          id={`dep-${f.id}`}
          data-testid={`dep-${f.id}`}
          value={valor.dep}
          onChange={(e) => {
            setQ("");
            onChange({ dep: e.target.value, muns: [] });
          }}
          className={claseCampo}
        >
          <option value="">Todos los departamentos</option>
          {DEPARTAMENTOS.map((d) => (
            <option key={d.codigo} value={d.codigo}>
              {d.nombre}
            </option>
          ))}
        </select>
        <p className="text-[11px] text-gray-400 mt-1.5">{DEPARTAMENTOS.length} departamentos en el catálogo.</p>
      </div>
      <div>
        <p className="block text-xs font-medium text-gray-500 mb-1">
          Municipio{dep ? ` · ${municipios.length} en ${dep.nombre}` : ""}
        </p>
        {!dep ? (
          <p
            data-testid={`mun-vacio-${f.id}`}
            className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg px-3 py-2.5"
          >
            Elige un departamento para ver sus municipios.
          </p>
        ) : (
          <>
            {conBusqueda && (
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar municipio…"
                aria-label={`Buscar municipio en ${f.etiqueta}`}
                data-testid={`buscar-mun-${f.id}`}
                className={`${claseCampo} mb-2`}
              />
            )}
            <ul
              data-testid={`municipios-${f.id}`}
              className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100"
            >
              {visibles.map((m) => (
                <li key={m[0]}>
                  <label className="flex items-center gap-2.5 px-3 py-1.5 text-sm text-gray-700 cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={valor.muns.includes(m[0])}
                      onChange={() => alternar(m[0])}
                      data-testid={`mun-${f.id}-${m[0]}`}
                      className="h-4 w-4 rounded border-gray-300 accent-violet-600"
                    />
                    <span className="flex-1">{m[1]}</span>
                  </label>
                </li>
              ))}
              {visibles.length === 0 && <li className="px-3 py-3 text-sm text-gray-400">Sin resultados para «{q}».</li>}
            </ul>
            <p className="text-[11px] text-gray-400 mt-1.5">
              {valor.muns.length === 0
                ? `Sin selección: entran todos los municipios de ${dep.nombre}.`
                : `${valor.muns.length} ${valor.muns.length === 1 ? "municipio elegido" : "municipios elegidos"}.`}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// ── Casillas «Incluir …» ──────────────────────────────────────────────────────
export function CasillaIncluir({ casilla, marcada, onChange }) {
  return (
    <label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 cursor-pointer hover:bg-gray-50">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(e) => onChange(e.target.checked)}
        data-testid={`casilla-${casilla.clave}`}
        className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-violet-600"
      />
      <span className="text-sm text-gray-700">
        <span className="font-semibold">{casilla.etiqueta}</span>{" "}
        <span className="text-xs text-gray-400 tabular-nums">({fmtNum(casilla.registros)})</span>
        <span className="block text-xs text-gray-500 mt-0.5">{casilla.ayuda}</span>
      </span>
    </label>
  );
}

