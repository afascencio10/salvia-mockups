import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { DESCARGABLES, MAX_EN_PROGRESO } from "../../data/descargasData";
import {
  armarSolicitud,
  casillasIniciales,
  descargablePorId,
  esRangoObligatorio,
  estimarRegistros,
  etiquetaResumen,
  filtroActivo,
  filtrosDe,
  fmtFecha,
  fmtNum,
  limpiarOpcionesLigadas,
  nombreArchivo,
  patronArchivo,
  textoFiltro,
  validar,
  validarTodo,
  valorInicial,
  valoresIniciales,
} from "./descargasLogica";
import { crearTrabajo } from "./descargasTrabajos";
import {
  CasillaIncluir,
  ControlCascada,
  ControlLista,
  ControlRango,
  ControlSiNo,
  ControlUnica,
  FiltroTarjeta,
} from "./FiltroControles";
import ModalConfirmacion from "./ModalConfirmacion";

function Paso({ n }) {
  return (
    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
      {n}
    </span>
  );
}

export default function Descargas() {
  const navigate = useNavigate();
  const { revision, enProgreso, limiteAlcanzado } = useOutletContext();
  const refFiltros = useRef(null);
  const enviando = useRef(false);

  const [dl, setDl] = useState(null);
  const [valores, setValores] = useState({});
  const [casillas, setCasillas] = useState(casillasIniciales());
  const [solicitud, setSolicitud] = useState(null);

  const descargable = dl ? descargablePorId(dl) : null;
  const filtros = useMemo(() => (dl ? filtrosDe(dl) : []), [dl]);
  const obligatorios = filtros.filter((f) => f.obligatorio);
  const recomendados = filtros.filter((f) => !f.obligatorio);

  const errores = useMemo(() => (dl ? validar(dl, valores) : {}), [dl, valores]);
  const erroresTodo = useMemo(() => (dl ? validarTodo(dl, valores) : {}), [dl, valores]);
  const hayErrores = Object.keys(errores).length > 0;
  const hayErroresTodo = Object.keys(erroresTodo).length > 0;

  const estimado = useMemo(
    () => (dl && !hayErrores ? estimarRegistros(dl, valores, casillas) : null),
    [dl, valores, casillas, hayErrores],
  );

  // ── Acciones sobre los filtros ──────────────────────────────────────────────
  const elegirDescargable = (id) => {
    setDl(id);
    setValores(valoresIniciales(id));
    setCasillas(casillasIniciales());
    requestAnimationFrame(() => refFiltros.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const cambiarValor = (idFiltro, valor) => setValores((prev) => ({ ...prev, [idFiltro]: valor }));

  const cambiarCasilla = (clave, marcada) => {
    const nuevas = { ...casillas, [clave]: marcada };
    setCasillas(nuevas);
    setValores((prev) => limpiarOpcionesLigadas(dl, prev, nuevas));
  };

  const limpiarFiltros = () => {
    setValores(valoresIniciales(dl));
    setCasillas(casillasIniciales());
  };

  // ── Pop-up y confirmación ───────────────────────────────────────────────────
  const abrirConfirmacion = (todo) => setSolicitud(armarSolicitud(dl, valores, casillas, { todo }));

  const confirmar = () => {
    if (limiteAlcanzado || enviando.current) return;
    enviando.current = true; // un doble clic no debe crear dos descargas
    const trabajo = crearTrabajo({ ...solicitud, nombreArchivo: nombreArchivo(dl, valores) });
    if (!trabajo) {
      enviando.current = false; // otra pestaña llenó el cupo: el pop-up pasa a mostrar el aviso del límite
      return;
    }
    navigate(`/descargas/${trabajo.id}`);
  };

  // ── Motivo por el que no se puede continuar ─────────────────────────────────
  const motivos = [];
  if (limiteAlcanzado) motivos.push(`Máximo alcanzado: ${MAX_EN_PROGRESO} descargas en progreso.`);
  if (dl && hayErrores) motivos.push(Object.values(errores)[0]);
  const bloqueaDescargar = !dl || hayErrores || limiteAlcanzado;
  const bloqueaTodo = !dl || hayErroresTodo || limiteAlcanzado;

  // Filtros activos que se pueden quitar con la «×».
  const chips = filtros
    .filter((f) => !f.obligatorio && filtroActivo(f, valores[f.id]))
    .map((f) => ({ id: f.id, etiqueta: etiquetaResumen(f), texto: textoFiltro(f, valores[f.id]), f }));
  if (descargable?.casilla && casillas[descargable.casilla.clave]) {
    chips.push({ id: `casilla-${descargable.casilla.clave}`, etiqueta: descargable.casilla.etiqueta, texto: "", casilla: descargable.casilla.clave });
  }

  const renderControl = (f) => {
    const v = valores[f.id];
    switch (f.control) {
      case "rango":
        return (
          <ControlRango
            f={f}
            valor={v}
            error={errores[f.id]}
            onChange={(nuevo) => cambiarValor(f.id, nuevo)}
            ayuda={
              f.obligatorio
                ? `Se filtra por la ${descargable.fechaBase.toLowerCase()} (hora de Colombia). Hay registros del ${fmtFecha(descargable.rangoDatos[0])} al ${fmtFecha(descargable.rangoDatos[1])}.`
                : "Opcional: deja las fechas vacías para no restringir."
            }
          />
        );
      case "multi":
      case "busqueda":
        return <ControlLista f={f} valor={v} casillas={casillas} revision={revision} onChange={(nuevo) => cambiarValor(f.id, nuevo)} />;
      case "unica":
        return (
          <ControlUnica
            f={f}
            valor={v}
            onChange={(nuevo) => cambiarValor(f.id, nuevo)}
            ayuda={f.obligatorio ? "Cada solicitud genera un solo archivo: elige el tipo de formulario." : undefined}
          />
        );
      case "sino":
        return <ControlSiNo f={f} valor={v} onChange={(nuevo) => cambiarValor(f.id, nuevo)} />;
      case "cascada":
        return <ControlCascada f={f} valor={v} onChange={(nuevo) => cambiarValor(f.id, nuevo)} />;
      default:
        return null;
    }
  };

  const tarjeta = (f) => {
    const ancho = f.control === "cascada" || esRangoObligatorio(f);
    const obligatorioConDefecto = esRangoObligatorio(f);
    return (
      <FiltroTarjeta
        key={f.id}
        f={f}
        ancho={ancho}
        revision={revision}
        activo={obligatorioConDefecto ? false : filtroActivo(f, valores[f.id])}
        onLimpiar={() => cambiarValor(f.id, valorInicial(f))}
      >
        {renderControl(f)}
      </FiltroTarjeta>
    );
  };

  // Sin contenedor propio: así la barra fija de abajo (sticky) puede acompañar a toda la página y no solo a este bloque.
  return (
    <>
      {/* Paso 1 · descargable */}
      <section aria-labelledby="paso-1" className="mb-8">
        <h2 id="paso-1" className="flex items-center gap-2.5 text-base font-semibold text-gray-900 mb-3">
          <Paso n={1} /> Elige el descargable
        </h2>
        <div role="radiogroup" aria-labelledby="paso-1" data-testid="lista-descargables" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {DESCARGABLES.map((d) => {
            const sel = dl === d.id;
            return (
              <label
                key={d.id}
                className={`flex gap-3 rounded-xl border p-4 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-violet-400 ${
                  sel ? "border-violet-500 bg-violet-50 shadow-sm" : "border-gray-200 bg-white hover:border-violet-300 hover:bg-violet-50/40"
                }`}
              >
                <input
                  type="radio"
                  name="descargable"
                  value={d.id}
                  checked={sel}
                  onChange={() => elegirDescargable(d.id)}
                  data-testid={`descargable-${d.id}`}
                  className="sr-only"
                />
                <span
                  className={`flex-shrink-0 w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                    sel ? "bg-violet-600 text-white" : "bg-violet-100 text-violet-700"
                  }`}
                >
                  {d.id}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-gray-900 leading-snug">{d.nombre}</span>
                  <span className="block text-xs text-gray-500 mt-0.5 leading-snug">{d.descripcion}</span>
                  <span className="block text-[11px] text-gray-400 mt-1.5 tabular-nums">
                    {d.id === 8 ? "298 sesiones (232 con formulario)" : `${fmtNum(d.total)} registros`}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Paso 2 · filtros */}
      <section ref={refFiltros} aria-labelledby="paso-2" className="scroll-mt-4">
        <h2 id="paso-2" className="flex items-center gap-2.5 text-base font-semibold text-gray-900 mb-3">
          <Paso n={2} /> Aplica los filtros
        </h2>

        {!descargable ? (
          <div
            data-testid="filtros-deshabilitados"
            aria-disabled="true"
            className="rounded-xl border border-dashed border-gray-300 bg-gray-50/60 px-6 py-10 text-center text-sm text-gray-400"
          >
            Los filtros se habilitan al elegir un descargable.
          </div>
        ) : (
          <div data-testid="bloque-filtros" data-descargable={descargable.id}>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 mb-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-sm text-gray-900">
                  <span className="text-gray-500">Descargable:</span>{" "}
                  <span data-testid="descargable-elegido" className="font-semibold">{descargable.nombre}</span>
                </p>
                <p data-testid="conteo-filtros" className="text-xs text-gray-500">
                  {filtros.length} filtros: {obligatorios.length} {obligatorios.length === 1 ? "obligatorio" : "obligatorios"} y{" "}
                  {recomendados.length} {recomendados.length === 1 ? "recomendado" : "recomendados"}
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {descargable.filaPor} · {descargable.id === 8 ? "298 sesiones" : `${fmtNum(descargable.total)} registros`} (medición del 16-dic-2026)
              </p>
              {revision && (
                <p className="text-[11px] font-mono text-gray-400 mt-1">Entidad principal: {descargable.entidadPrincipal}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1.5" data-testid="chips-activos">
                <span className="text-xs text-gray-500 mr-1">Filtros activos:</span>
                {chips.length === 0 && <span className="text-xs text-gray-400">ninguno (además del rango de fechas)</span>}
                {chips.map((c) => (
                  <span
                    key={c.id}
                    data-testid={`chip-${c.id}`}
                    className="inline-flex items-center gap-1.5 max-w-full text-xs bg-violet-50 border border-violet-200 text-violet-800 rounded-full pl-3 pr-1.5 py-1"
                  >
                    <span className="truncate">
                      <span className="font-semibold">{c.etiqueta}</span>
                      {c.texto && <>: {c.texto}</>}
                    </span>
                    <button
                      type="button"
                      aria-label={`Quitar ${c.etiqueta}`}
                      data-testid={`quitar-${c.id}`}
                      onClick={() => (c.casilla ? cambiarCasilla(c.casilla, false) : cambiarValor(c.id, valorInicial(c.f)))}
                      className="flex-shrink-0 w-4 h-4 rounded-full hover:bg-violet-200 text-violet-700 leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Filtros obligatorios</h3>
            <div className="grid gap-4 md:grid-cols-2 items-start mb-6" data-testid="grupo-obligatorios">
              {obligatorios.map(tarjeta)}
            </div>

            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Filtros recomendados</h3>
            <div className="grid gap-4 md:grid-cols-2 items-start" data-testid="grupo-recomendados">
              {recomendados.map(tarjeta)}
            </div>

            {descargable.casilla && (
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Registros que no salen por defecto</h3>
                <CasillaIncluir
                  casilla={descargable.casilla}
                  marcada={casillas[descargable.casilla.clave]}
                  onChange={(m) => cambiarCasilla(descargable.casilla.clave, m)}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Paso 3 · acciones (barra fija) */}
      <div
        data-testid="barra-acciones"
        className="sticky bottom-0 z-10 -mx-8 mt-8 border-t border-gray-200 bg-white/95 px-8 py-3 backdrop-blur"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            {descargable ? (
              <>
                <p className="text-xs text-gray-500">Registros esperados con estos filtros</p>
                <p data-testid="resumen-estimado" className="text-2xl font-bold text-gray-900 tabular-nums leading-tight">
                  {estimado === null ? <span className="text-gray-300">—</span> : `≈ ${fmtNum(estimado)}`}
                </p>
                <p data-testid="resumen-archivo" className="text-xs text-gray-500 truncate">
                  {patronArchivo(dl, valores)} · Todo el país · incluye datos personales
                </p>
                {estimado === 0 && (
                  <p data-testid="aviso-cero" className="text-xs text-amber-700 mt-1">
                    Con estos filtros no hay registros. Amplía el rango de fechas, quita algún filtro o usa «Descargar todo».
                  </p>
                )}
              </>
            ) : (
              <p data-testid="resumen-vacio" className="text-sm text-gray-500">
                Elige un descargable para ver el resumen y descargar.
              </p>
            )}
            {motivos.length > 0 && (
              <p data-testid="motivo-bloqueo" className="text-xs text-amber-700 mt-1">
                {motivos[0]}{" "}
                {limiteAlcanzado && (
                  <Link to="/descargas/mis-descargas" className="underline font-medium">
                    Ver «Mis descargas»
                  </Link>
                )}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="btn-limpiar"
              disabled={!dl}
              onClick={limpiarFiltros}
              className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Limpiar filtros
            </button>
            <button
              type="button"
              data-testid="btn-descargar-todo"
              disabled={bloqueaTodo}
              onClick={() => abrirConfirmacion(true)}
              title={dl ? "Descarga todos los registros: quita el rango de fechas y los filtros avanzados" : undefined}
              className="px-5 py-2 text-sm font-semibold rounded-full border border-violet-600 text-violet-700 hover:bg-violet-50 transition-colors disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed"
            >
              Descargar todo
            </button>
            <button
              type="button"
              data-testid="btn-descargar"
              disabled={bloqueaDescargar}
              onClick={() => abrirConfirmacion(false)}
              className="px-6 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              Descargar
            </button>
          </div>
        </div>
      </div>

      {solicitud && (
        <ModalConfirmacion
          solicitud={solicitud}
          enProgreso={enProgreso}
          limiteAlcanzado={limiteAlcanzado}
          onConfirmar={confirmar}
          onCancelar={() => setSolicitud(null)}
        />
      )}
    </>
  );
}
