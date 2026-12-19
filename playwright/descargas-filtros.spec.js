// Pantalla «Descargas» — valida cada uno de los filtros de la v1 con todas sus opciones, para los 11 descargables.
//
// Qué se comprueba:
//  - Cada descargable habilita exactamente los filtros definidos en la especificación (69 en total).
//  - Cada filtro, con cada una de sus opciones: se puede elegir y quitar, muestra el conteo del libro de la
//    especificación, aparece en el resumen de filtros activos y mueve los «registros esperados» como corresponde.
//  - Rango de fechas (obligatorio y opcional), listas, selección única, Sí/No/Todos, búsqueda, departamento → municipio.
//
// Ejecutar:  npx playwright test playwright/descargas-filtros.spec.js --trace off
import {
  DEPARTAMENTOS,
  DESCARGABLES,
  FILTROS,
  FORMULARIOS_PSICOSOCIALES,
  MUNICIPIOS,
} from "../src/data/descargasData.js";
import {
  HOY,
  abrirDescargas,
  abrirYPreparar,
  baseDe,
  elegirDescargable,
  elegirFormulario,
  esperadoPorConteo,
  esperadoPorCasosGeo,
  esperarEstimado,
  expect,
  filtrosDe,
  fijarRango,
  fmtFecha,
  fmtNum,
  idRango,
  leerEstimado,
  marcarOpcion,
  normalizar,
  test,
} from "./descargas-helpers.js";

test.use({ locale: "es-CO" });

const NOMBRE_CONTROL = {
  rango: "Rango de fechas",
  multi: "Selección múltiple",
  unica: "Selección única",
  sino: "Sí / No / Todos",
  cascada: "Departamento → Municipio",
  busqueda: "Lista con búsqueda",
};

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ═══════════════════════════════════════════════════════════════════════════
// 1 · Catálogo: qué filtros se habilitan en cada descargable
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · catálogo de descargables y filtros (especificación v1)", () => {
  test("la especificación v1 tiene 11 descargables y 69 filtros (12 obligatorios y 57 recomendados)", () => {
    const todos = Object.values(FILTROS).flat();
    expect(DESCARGABLES).toHaveLength(11);
    expect(todos).toHaveLength(69);
    expect(todos.filter((f) => f.obligatorio)).toHaveLength(12);
    expect(todos.filter((f) => !f.obligatorio)).toHaveLength(57);
    const porControl = {};
    for (const f of todos) porControl[f.control] = (porControl[f.control] || 0) + 1;
    // 13 rangos de fechas (11 obligatorios + 2 de «fecha de los hechos»), 10 cascadas departamento → municipio,
    // 2 listas de entidades con búsqueda y 44 filtros con lista de valores del libro (34 + 3 + 7).
    expect(porControl).toEqual({
      rango: 13,
      multi: 34,
      unica: 3,
      sino: 7,
      cascada: 10,
      busqueda: 2,
    });
  });

  test("antes de elegir un descargable los filtros están deshabilitados y no se puede descargar", async ({ page }) => {
    await abrirDescargas(page);
    await expect(page.getByTestId("filtros-deshabilitados")).toContainText("Los filtros se habilitan al elegir un descargable");
    await expect(page.getByTestId("bloque-filtros")).toHaveCount(0);
    await expect(page.getByTestId("btn-descargar")).toBeDisabled();
    await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
    await expect(page.getByTestId("btn-limpiar")).toBeDisabled();
    await expect(page.getByTestId("lista-descargables").getByRole("radio")).toHaveCount(11);
    await expect(page.getByTestId("lista-descargables").getByRole("radio", { checked: true })).toHaveCount(0);
  });

  for (const d of DESCARGABLES) {
    test(`${d.id} · ${d.nombre}: habilita exactamente sus ${filtrosDe(d.id).length} filtros`, async ({ page }) => {
      const filtros = filtrosDe(d.id);
      const obligatorios = filtros.filter((f) => f.obligatorio);
      const recomendados = filtros.filter((f) => !f.obligatorio);

      await abrirDescargas(page);
      await elegirDescargable(page, d.id);

      await expect(page.getByTestId("descargable-elegido")).toHaveText(d.nombre);
      await expect(page.getByTestId("conteo-filtros")).toContainText(
        `${filtros.length} filtros: ${plural(obligatorios.length, "obligatorio", "obligatorios")} y ${plural(recomendados.length, "recomendado", "recomendados")}`,
      );

      // Mismos filtros y mismo orden: primero los obligatorios, luego los recomendados.
      const ids = (grupo) => page.getByTestId(grupo).locator("[data-filter-id]").evaluateAll((els) => els.map((e) => e.dataset.filterId));
      expect(await ids("grupo-obligatorios")).toEqual(obligatorios.map((f) => f.id));
      expect(await ids("grupo-recomendados")).toEqual(recomendados.map((f) => f.id));

      for (const f of filtros) {
        const tarjeta = page.getByTestId(`filtro-${f.id}`);
        await expect(tarjeta, `${f.id} visible`).toBeVisible();
        await expect(tarjeta).toHaveAttribute("data-control", f.control);
        await expect(tarjeta.getByRole("heading", { level: 3 })).toContainText(f.etiqueta);
        await expect(tarjeta.getByText("Obligatorio", { exact: true })).toHaveCount(f.obligatorio ? 1 : 0);
      }

      // Casillas «Incluir …»: solo en el descargable 3 (borradores) y el 6 (datos de prueba).
      for (const otro of DESCARGABLES) {
        if (!otro.casilla) continue;
        await expect(page.getByTestId(`casilla-${otro.casilla.clave}`)).toHaveCount(otro.id === d.id ? 1 : 0);
      }
      if (d.casilla) {
        await expect(page.getByTestId(`casilla-${d.casilla.clave}`)).not.toBeChecked();
        await expect(page.getByText(d.casilla.etiqueta, { exact: true })).toBeVisible();
      }

      // Rango por defecto: último mes (hoy simulado = 18/12/2026).
      const rango = idRango(d.id);
      await expect(page.getByTestId(`desde-${rango}`)).toHaveValue("2026-11-18");
      await expect(page.getByTestId(`hasta-${rango}`)).toHaveValue(HOY);

      // Archivo, alcance y aviso de datos personales en la barra de acciones.
      const patron = d.archivo ? `${d.archivo}_AAAAMMDD_HHMMSS.csv` : "formulario_<tipo>_AAAAMMDD_HHMMSS.csv";
      await expect(page.getByTestId("resumen-archivo")).toContainText(patron);
      await expect(page.getByTestId("resumen-archivo")).toContainText("Todo el país");
      await expect(page.getByTestId("resumen-archivo")).toContainText("incluye datos personales");

      if (d.id === 8) {
        // Sin tipo de formulario no hay conteo ni se puede descargar.
        expect(await leerEstimado(page)).toBeNull();
        await expect(page.getByTestId("btn-descargar")).toBeDisabled();
        await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
      } else {
        expect(await leerEstimado(page)).not.toBeNull();
        await expect(page.getByTestId("btn-descargar")).toBeEnabled();
        await expect(page.getByTestId("btn-descargar-todo")).toBeEnabled();
      }
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 2 · Cada filtro con todas sus opciones
// ═══════════════════════════════════════════════════════════════════════════
for (const d of DESCARGABLES) {
  test.describe(`Descargas · filtros del descargable ${d.id} · ${d.nombre}`, () => {
    for (const f of filtrosDe(d.id)) {
      const titulo = `${f.id} · ${f.etiqueta} [${NOMBRE_CONTROL[f.control]}${f.obligatorio ? ", obligatorio" : ""}]`;

      // ── Rango de fechas obligatorio ─────────────────────────────────────
      if (f.control === "rango" && f.obligatorio) {
        test(titulo, async ({ page }) => {
          await abrirDescargas(page);
          await elegirDescargable(page, d.id);
          if (d.id === 8) await elegirFormulario(page);
          const desde = page.getByTestId(`desde-${f.id}`);
          const hasta = page.getByTestId(`hasta-${f.id}`);
          const error = page.getByTestId(`error-${f.id}`);
          const descargar = page.getByTestId("btn-descargar");

          // Por defecto: el último mes.
          await expect(desde).toHaveValue("2026-11-18");
          await expect(hasta).toHaveValue("2026-12-18");
          await expect(page.getByTestId(`atajo-${f.id}-ultimo-mes`)).toHaveAttribute("aria-pressed", "true");
          await expect(error).toHaveCount(0);
          await expect(descargar).toBeEnabled();

          // Atajos de rango.
          const atajos = [
            ["ultimos-3-meses", "2026-09-18"],
            ["ultimos-6-meses", "2026-06-18"],
            ["este-anio", "2026-01-01"],
            ["ultimo-mes", "2026-11-18"],
          ];
          for (const [id, esperadoDesde] of atajos) {
            await page.getByTestId(`atajo-${f.id}-${id}`).click();
            await expect(desde).toHaveValue(esperadoDesde);
            await expect(hasta).toHaveValue(HOY);
            await expect(page.getByTestId(`atajo-${f.id}-${id}`)).toHaveAttribute("aria-pressed", "true");
          }

          // Rango propio: se respeta y el atajo deja de estar marcado.
          await fijarRango(page, f.id, "2026-10-01", "2026-10-31");
          await expect(page.getByTestId(`atajo-${f.id}-ultimo-mes`)).toHaveAttribute("aria-pressed", "false");
          await expect(error).toHaveCount(0);
          await expect(descargar).toBeEnabled();

          // Validaciones: es obligatorio, «Desde» no puede pasar de «Hasta» y no se aceptan fechas futuras.
          await desde.fill("");
          await expect(error).toHaveText("Falta la fecha «Desde».");
          await expect(descargar).toBeDisabled();
          await hasta.fill("");
          await expect(error).toHaveText("Elige el rango de fechas: es obligatorio.");
          await expect(descargar).toBeDisabled();
          await desde.fill("2026-10-01");
          await expect(error).toHaveText("Falta la fecha «Hasta».");
          await fijarRango(page, f.id, "2026-12-10", "2026-12-01");
          await expect(error).toHaveText("La fecha «Desde» no puede ser posterior a «Hasta».");
          await expect(descargar).toBeDisabled();
          expect(await leerEstimado(page)).toBeNull();
          await fijarRango(page, f.id, "2026-12-01", "2026-12-19");
          await expect(error).toHaveText(`La fecha «Hasta» no puede ser posterior a hoy (${fmtFecha(HOY)}).`);
          await expect(descargar).toBeDisabled();

          // «Descargar todo» no usa el rango: sigue disponible con el rango inválido (salvo el 8 sin formulario, que sí lo tiene).
          await expect(page.getByTestId("btn-descargar-todo")).toBeEnabled();

          // Volver a un rango válido quita el error.
          await page.getByTestId(`atajo-${f.id}-ultimo-mes`).click();
          await expect(error).toHaveCount(0);
          await expect(descargar).toBeEnabled();

          // Un rango sin datos da 0 registros y avisa; un rango que cubre todos los datos da el total.
          await fijarRango(page, f.id, "2020-01-01", "2020-01-31");
          await esperarEstimado(page, 0);
          await expect(page.getByTestId("aviso-cero")).toBeVisible();
          await fijarRango(page, f.id, d.rangoDatos[0], HOY);
          const sinCasilla = d.casilla ? Math.round((baseDe(d.id) * (d.total - d.casilla.registros)) / d.total) : baseDe(d.id);
          await esperarEstimado(page, sinCasilla);
          await expect(page.getByTestId("aviso-cero")).toHaveCount(0);
        });
        continue;
      }

      // ── Rango de fechas opcional (fecha de los hechos) ──────────────────
      if (f.control === "rango") {
        test(titulo, async ({ page }) => {
          await abrirYPreparar(page, d.id);
          const desde = page.getByTestId(`desde-${f.id}`);
          const hasta = page.getByTestId(`hasta-${f.id}`);
          const error = page.getByTestId(`error-${f.id}`);
          const chip = page.getByTestId(`chip-${f.id}`);
          const total = await leerEstimado(page);

          // Vacío por defecto: no restringe y no hay atajos (solo el rango obligatorio los tiene).
          await expect(desde).toHaveValue("");
          await expect(hasta).toHaveValue("");
          await expect(chip).toHaveCount(0);
          await expect(page.getByTestId(`atajo-${f.id}-ultimo-mes`)).toHaveCount(0);

          // Solo «Desde», solo «Hasta» y ambas.
          await desde.fill("2026-01-01");
          await expect(chip).toContainText(`${f.etiqueta}: desde el 01/01/2026`);
          await desde.fill("");
          await hasta.fill("2026-01-31");
          await expect(chip).toContainText(`${f.etiqueta}: hasta el 31/01/2026`);
          await desde.fill("2026-01-01");
          await expect(chip).toContainText(`${f.etiqueta}: 01/01/2026 – 31/01/2026`);
          await expect(error).toHaveCount(0);

          // Un mes concreto restringe; un rango sin datos da 0; uno que cubre todo no cambia el total.
          const mes = await leerEstimado(page);
          expect(mes).toBeGreaterThan(0);
          expect(mes).toBeLessThan(total);
          await fijarRango(page, f.id, "2000-01-01", "2000-12-31");
          await esperarEstimado(page, 0);
          await fijarRango(page, f.id, "2000-01-01", HOY);
          await esperarEstimado(page, total);

          // Validaciones.
          await fijarRango(page, f.id, "2026-02-01", "2026-01-01");
          await expect(error).toHaveText("La fecha «Desde» no puede ser posterior a «Hasta».");
          await expect(page.getByTestId("btn-descargar")).toBeDisabled();
          await fijarRango(page, f.id, "2026-01-01", "2026-12-19");
          await expect(error).toHaveText(`La fecha «Hasta» no puede ser posterior a hoy (${fmtFecha(HOY)}).`);

          // Quitar el filtro desde el resumen y con «Limpiar».
          await fijarRango(page, f.id, "2026-01-01", "2026-01-31");
          await page.getByTestId(`quitar-${f.id}`).click();
          await expect(desde).toHaveValue("");
          await expect(hasta).toHaveValue("");
          await expect(chip).toHaveCount(0);
          await fijarRango(page, f.id, "2026-01-01", "2026-01-31");
          await page.getByTestId(`limpiar-${f.id}`).click();
          await expect(desde).toHaveValue("");
          await expect(page.getByTestId("btn-descargar")).toBeEnabled();
          await esperarEstimado(page, total);
        });
        continue;
      }

      // ── Selección múltiple y lista con búsqueda ─────────────────────────
      if (f.control === "multi" || f.control === "busqueda") {
        test(titulo, async ({ page }) => {
          await abrirYPreparar(page, d.id);
          const lista = page.getByTestId(`lista-${f.id}`);
          const chip = page.getByTestId(`chip-${f.id}`);
          const total = await leerEstimado(page);
          expect(total).toBe(baseDe(d.id));

          // Todas las opciones del libro, con su conteo.
          await expect(lista.getByRole("checkbox")).toHaveCount(f.opciones.length);
          for (const o of f.opciones) {
            await expect(page.getByTestId(`conteo-${f.id}-${o.valor}`), `conteo de «${o.etiqueta}»`).toHaveText(fmtNum(o.registros));
            await expect(page.getByTestId(`opt-${f.id}-${o.valor}`)).not.toBeChecked();
            await expect(page.getByTestId(`opt-${f.id}-${o.valor}`)).toBeEnabled();
          }

          // Cada opción por separado.
          for (const o of f.opciones) {
            const caja = page.getByTestId(`opt-${f.id}-${o.valor}`);
            await caja.check();
            await expect(caja).toBeChecked();
            await expect(chip, `chip de «${o.etiqueta}»`).toContainText(o.etiqueta);
            await esperarEstimado(page, esperadoPorConteo(d.id, o.registros));
            await caja.uncheck();
            await expect(chip).toHaveCount(0);
            await esperarEstimado(page, total);
          }

          // Varias opciones a la vez: basta con cumplir una (O).
          const par = f.opciones.slice(0, 2);
          if (par.length === 2) {
            for (const o of par) await page.getByTestId(`opt-${f.id}-${o.valor}`).check();
            await expect(chip).toContainText(par.map((o) => o.etiqueta).join(", "));
            await expect(lista.locator("xpath=..")).toContainText("2 opciones elegidas");
            await esperarEstimado(page, esperadoPorConteo(d.id, par[0].registros + par[1].registros));
            await page.getByTestId(`limpiar-${f.id}`).click();
            await expect(lista.getByRole("checkbox", { checked: true })).toHaveCount(0);
            await expect(chip).toHaveCount(0);
            await esperarEstimado(page, total);
          }

          // Todas las opciones elegidas a la vez: basta con cumplir cualquiera (suma de conteos, con tope en el total;
          // si la lista no cubre todos los casos —p. ej. no trae «Sin dato»— restringe un poco).
          for (const o of f.opciones) await page.getByTestId(`opt-${f.id}-${o.valor}`).check();
          await expect(lista.getByRole("checkbox", { checked: true })).toHaveCount(f.opciones.length);
          await expect(chip).toContainText(f.opciones[0].etiqueta);
          await esperarEstimado(page, esperadoPorConteo(d.id, f.opciones.reduce((s, o) => s + o.registros, 0)));
          await page.getByTestId(`quitar-${f.id}`).click();
          await expect(lista.getByRole("checkbox", { checked: true })).toHaveCount(0);

          // Búsqueda dentro de la lista (en las listas largas y en la de entidades).
          const buscador = page.getByTestId(`buscar-${f.id}`);
          const conBusqueda = f.control === "busqueda" || f.opciones.length > 8;
          await expect(buscador).toHaveCount(conBusqueda ? 1 : 0);
          if (conBusqueda) {
            const modelo = f.opciones.find((o) => !o.sinDato) || f.opciones[0];
            const consulta = modelo.etiqueta.slice(0, 5);
            const coinciden = f.opciones.filter((o) => normalizar(o.etiqueta).includes(normalizar(consulta)));
            await buscador.fill(consulta.toUpperCase());
            await expect(lista.getByRole("checkbox")).toHaveCount(coinciden.length);
            await expect(page.getByTestId(`opt-${f.id}-${modelo.valor}`)).toBeVisible();
            await buscador.fill("zzzz sin resultados");
            await expect(lista).toContainText("Sin resultados");
            await buscador.fill("");
            await expect(lista.getByRole("checkbox")).toHaveCount(f.opciones.length);
          }
        });
        continue;
      }

      // ── Selección única ─────────────────────────────────────────────────
      if (f.control === "unica") {
        test(titulo, async ({ page }) => {
          await abrirDescargas(page);
          await elegirDescargable(page, d.id);

          if (f.obligatorio) {
            // Tipo de formulario del descargable 8: obligatorio, sin valor por defecto y define el archivo.
            expect(d.id).toBe(8);
            await expect(page.getByTestId(`filtro-${f.id}`).getByRole("radio")).toHaveCount(FORMULARIOS_PSICOSOCIALES.length);
            await expect(page.getByTestId(`filtro-${f.id}`).getByRole("radio", { checked: true })).toHaveCount(0);
            await expect(page.getByTestId(`opt-${f.id}-todas`)).toHaveCount(0);
            await expect(page.getByTestId("btn-descargar")).toBeDisabled();
            await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
            await expect(page.getByTestId("motivo-bloqueo")).toContainText("Elige el tipo de formulario");
            expect(await leerEstimado(page)).toBeNull();
            await fijarRango(page, idRango(d.id), d.rangoDatos[0], HOY);

            for (const o of FORMULARIOS_PSICOSOCIALES) {
              await expect(page.getByTestId(`conteo-${f.id}-${o.valor}`)).toHaveText(fmtNum(o.registros));
              await page.getByTestId(`opt-${f.id}-${o.valor}`).check();
              await expect(page.getByTestId(`filtro-${f.id}`).getByRole("radio", { checked: true })).toHaveCount(1);
              await expect(page.getByTestId("btn-descargar")).toBeEnabled();
              await expect(page.getByTestId("btn-descargar-todo")).toBeEnabled();
              await expect(page.getByTestId("motivo-bloqueo")).toHaveCount(0);
              await expect(page.getByTestId("resumen-archivo")).toContainText(`${o.archivo}_AAAAMMDD_HHMMSS.csv`);
              await esperarEstimado(page, o.registros);
            }
            // Quitar el tipo vuelve a bloquear.
            await page.getByTestId(`limpiar-${f.id}`).click();
            await expect(page.getByTestId("btn-descargar")).toBeDisabled();
            return;
          }

          await fijarRango(page, idRango(d.id), d.rangoDatos[0], HOY);
          if (d.casilla) await page.getByTestId(`casilla-${d.casilla.clave}`).check();
          const total = await leerEstimado(page);
          await expect(page.getByTestId(`opt-${f.id}-todas`)).toBeChecked();
          await expect(page.getByTestId(`filtro-${f.id}`).getByRole("radio")).toHaveCount(f.opciones.length + 1);
          for (const o of f.opciones) {
            await expect(page.getByTestId(`conteo-${f.id}-${o.valor}`)).toHaveText(fmtNum(o.registros));
            await page.getByTestId(`opt-${f.id}-${o.valor}`).check();
            await expect(page.getByTestId(`filtro-${f.id}`).getByRole("radio", { checked: true })).toHaveCount(1);
            await expect(page.getByTestId(`chip-${f.id}`)).toContainText(o.etiqueta);
            await esperarEstimado(page, esperadoPorConteo(d.id, o.registros));
          }
          await page.getByTestId(`opt-${f.id}-todas`).check();
          await expect(page.getByTestId(`chip-${f.id}`)).toHaveCount(0);
          await esperarEstimado(page, total);
          await page.getByTestId(`opt-${f.id}-${f.opciones[0].valor}`).check();
          await page.getByTestId(`limpiar-${f.id}`).click();
          await expect(page.getByTestId(`opt-${f.id}-todas`)).toBeChecked();
        });
        continue;
      }

      // ── Sí / No / Todos ─────────────────────────────────────────────────
      if (f.control === "sino") {
        test(titulo, async ({ page }) => {
          await abrirYPreparar(page, d.id);
          const total = await leerEstimado(page);
          const grupo = page.getByTestId(`filtro-${f.id}`);
          await expect(grupo.getByRole("radio")).toHaveCount(3);
          await expect(page.getByTestId(`opt-${f.id}-todos`)).toBeChecked();
          await expect(page.getByTestId(`chip-${f.id}`)).toHaveCount(0);

          for (const o of f.opciones) {
            await expect(page.getByTestId(`conteo-${f.id}-${o.valor}`)).toHaveText(fmtNum(o.registros));
            await marcarOpcion(page, `opt-${f.id}-${o.valor}`);
            await expect(page.getByTestId(`chip-${f.id}`)).toContainText(`${f.etiqueta}: ${o.etiqueta}`);
            await esperarEstimado(page, esperadoPorConteo(d.id, o.registros));
          }
          await marcarOpcion(page, `opt-${f.id}-todos`);
          await expect(page.getByTestId(`chip-${f.id}`)).toHaveCount(0);
          await esperarEstimado(page, total);

          await marcarOpcion(page, `opt-${f.id}-no`);
          await page.getByTestId(`limpiar-${f.id}`).click();
          await expect(page.getByTestId(`opt-${f.id}-todos`)).toBeChecked();
        });
        continue;
      }

      // ── Departamento → Municipio en cascada ─────────────────────────────
      if (f.control === "cascada") {
        test(titulo, async ({ page }) => {
          test.slow(); // recorre los 33 departamentos y sus municipios (≈10 s con 4 procesos en paralelo)
          await abrirYPreparar(page, d.id);
          const sel = page.getByTestId(`dep-${f.id}`);
          const lista = page.getByTestId(`municipios-${f.id}`);
          const chip = page.getByTestId(`chip-${f.id}`);
          const total = await leerEstimado(page);

          // Sin departamento: no restringe y los municipios esperan.
          await expect(sel).toHaveValue("");
          await expect(sel.locator("option")).toHaveCount(DEPARTAMENTOS.length + 1);
          await expect(page.getByTestId(`mun-vacio-${f.id}`)).toContainText("Elige un departamento");
          await expect(chip).toHaveCount(0);

          // Los 33 departamentos: cada uno muestra todos sus municipios y filtra por el departamento completo.
          for (const dep of DEPARTAMENTOS) {
            await sel.selectOption(dep.codigo);
            const munis = MUNICIPIOS[dep.codigo];
            await expect(lista.getByRole("checkbox"), `municipios de ${dep.nombre}`).toHaveCount(munis.length);
            await expect(chip).toContainText(`${dep.nombre} (todos los municipios)`);
            await esperarEstimado(page, esperadoPorCasosGeo(d.id, dep.casos));

            // Primer y último municipio del departamento (o el único).
            const elegidos = munis.length > 1 ? [munis[0], munis[munis.length - 1]] : [munis[0]];
            for (const m of elegidos) await page.getByTestId(`mun-${f.id}-${m[0]}`).check();
            await expect(chip).toContainText(`${dep.nombre} · ${elegidos.map((m) => m[1]).join(", ")}`);
            await expect(page.getByText(plural(elegidos.length, "municipio elegido", "municipios elegidos"))).toBeVisible();
            for (const m of elegidos) await page.getByTestId(`mun-${f.id}-${m[0]}`).uncheck();
            await expect(chip).toContainText(`${dep.nombre} (todos los municipios)`);
          }

          // Cambiar de departamento reinicia los municipios elegidos.
          await sel.selectOption("05");
          await page.getByTestId(`mun-${f.id}-05001`).check();
          await expect(chip).toContainText("Antioquia · Medellín");
          await esperarEstimado(page, esperadoPorCasosGeo(d.id, 1211));
          await sel.selectOption("25");
          await expect(chip).toContainText("Cundinamarca (todos los municipios)");
          await expect(lista.getByRole("checkbox", { checked: true })).toHaveCount(0);
          await sel.selectOption("05");
          await expect(page.getByTestId(`mun-${f.id}-05001`)).not.toBeChecked();

          // Búsqueda de municipio (Antioquia tiene 125).
          const buscador = page.getByTestId(`buscar-mun-${f.id}`);
          await buscador.fill("MEDEL");
          await expect(lista.getByRole("checkbox")).toHaveCount(1);
          await expect(lista).toContainText("Medellín");
          await buscador.fill("zzzz");
          await expect(lista).toContainText("Sin resultados");
          await buscador.fill("");
          await expect(lista.getByRole("checkbox")).toHaveCount(MUNICIPIOS["05"].length);

          // Bogotá, D.C. tiene un único municipio; el departamento «Todos» vuelve a no restringir.
          await sel.selectOption("11");
          await expect(lista.getByRole("checkbox")).toHaveCount(1);
          await expect(buscador).toHaveCount(0);
          await page.getByTestId(`limpiar-${f.id}`).click();
          await expect(sel).toHaveValue("");
          await expect(chip).toHaveCount(0);
          await esperarEstimado(page, total);
        });
        continue;
      }

      throw new Error(`Control sin prueba: ${f.id} (${f.control})`);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 3 · Catálogo geográfico completo (departamento → municipios)
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · catálogo de departamentos y municipios", () => {
  test("33 departamentos y 1.121 municipios, con los nombres de cada departamento en orden alfabético", async ({ page }) => {
    test.slow();
    expect(DEPARTAMENTOS).toHaveLength(33);
    expect(Object.values(MUNICIPIOS).flat()).toHaveLength(1121);
    await abrirDescargas(page);
    await elegirDescargable(page, 2);
    const sel = page.getByTestId("dep-D2-02");
    const nombres = await sel.locator("option").allTextContents();
    expect(nombres).toEqual(["Todos los departamentos", ...DEPARTAMENTOS.map((x) => x.nombre)]);
    let suma = 0;
    for (const dep of DEPARTAMENTOS) {
      await sel.selectOption(dep.codigo);
      const esperados = MUNICIPIOS[dep.codigo].map((m) => m[1]);
      suma += esperados.length;
      await expect(page.getByTestId("municipios-D2-02").locator("li")).toHaveText(esperados);
    }
    expect(suma).toBe(1121);
  });

  test("el departamento de cada municipio coincide con los dos primeros dígitos de su código DIVIPOLA", () => {
    for (const dep of DEPARTAMENTOS) {
      for (const [codigo] of MUNICIPIOS[dep.codigo]) expect(codigo.startsWith(dep.codigo), `${codigo} en ${dep.nombre}`).toBe(true);
    }
  });
});
