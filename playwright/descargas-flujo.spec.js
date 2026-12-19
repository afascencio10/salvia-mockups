// Pantalla «Descargas» — flujo completo:
//   elegir descargable → aplicar filtros → pop-up de confirmación → URL de la descarga,
//   con el límite de 3 descargas en progreso por persona, «Mis descargas» y el acceso por rol.
//
// Ejecutar:  npx playwright test playwright/descargas-flujo.spec.js --trace off
import { DESCARGABLES, FILTROS, FORMULARIOS_PSICOSOCIALES } from "../src/data/descargasData.js";
import {
  HOY,
  MAX_EN_PROGRESO,
  UMBRAL_ARCHIVO_GRANDE,
  abrirDemo,
  abrirDescargas,
  descargable,
  elegirDescargable,
  elegirFormulario,
  esperadoTodo,
  esperarEstimado,
  expect,
  fijarEnProgreso,
  fijarRango,
  filtrosDe,
  fmtFecha,
  fmtNum,
  idRango,
  leerEstimado,
  test,
} from "./descargas-helpers.js";

test.use({ locale: "es-CO" });

const UUID = /\/descargas\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const contador = (page) => page.getByTestId("contador-progreso");
const idDeLaUrl = (page) => new URL(page.url()).pathname.split("/").pop();

async function abrirPopup(page, { todo = false } = {}) {
  await page.getByTestId(todo ? "btn-descargar-todo" : "btn-descargar").click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

async function irANuevaDescarga(page) {
  await page.getByTestId("tab-nueva").click();
  await expect(page).toHaveURL(/\/descargas$/);
}

// Pide y confirma «Descargar todo» del descargable `id`; deja la página en la URL de esa descarga.
async function pedirDescargaTodo(page, id) {
  await elegirDescargable(page, id);
  if (id === 8) await elegirFormulario(page);
  await abrirPopup(page, { todo: true });
  await page.getByTestId("btn-confirmar").click();
  await expect(page).toHaveURL(UUID);
  return idDeLaUrl(page);
}

// ═══════════════════════════════════════════════════════════════════════════
// 1 · Pop-up de confirmación
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · pop-up de confirmación", () => {
  test("resume descargable, filtros, alcance, registros, archivo, vigencia y cupo antes de generar", async ({ page }) => {
    const d = descargable(3);
    const rango = filtrosDe(3).find((f) => f.id === idRango(3));
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    await esperarEstimado(page, 316); // rango por defecto: último mes (18/11 – 18/12/2026) sin borradores
    await abrirPopup(page);

    const dialogo = page.getByRole("dialog", { name: "Confirmar descarga" });
    await expect(dialogo).toHaveAttribute("aria-modal", "true");
    await expect(page.getByTestId("modal-confirmacion")).toBeVisible();
    await expect(page.getByTestId("modal-descargable")).toHaveText(d.nombre);
    await expect(page.getByTestId(`modal-filtro-${rango.id}`)).toHaveText(`${rango.etiqueta}: 18/11/2026 – 18/12/2026`);
    await expect(page.locator('[data-testid^="modal-filtro-"]')).toHaveCount(1);
    await expect(page.getByTestId("modal-alcance")).toHaveText("Todo el país");
    await expect(page.getByTestId("modal-registros")).toContainText("≈ 316 registros esperados");
    await expect(page.getByTestId("modal-archivo")).toContainText(`${d.archivo}_AAAAMMDD_HHMMSS.csv`);
    await expect(page.getByTestId("modal-vigencia")).toHaveText("Disponible por 5 días desde que el archivo esté listo.");
    await expect(page.getByTestId("modal-cupo")).toHaveText("En progreso: 0 de 3. Con esta serán 1 de 3.");
    await expect(page.getByTestId("modal-ultimo-cupo")).toHaveCount(0);
    await expect(page.getByTestId("modal-aviso-datos")).toContainText("El archivo incluye datos personales y sensibles.");
    await expect(page.getByTestId("modal-aviso-grande")).toHaveCount(0);
    await expect(page.getByTestId("modal-limite")).toHaveCount(0);
    await expect(page.getByTestId("btn-cancelar")).toBeEnabled();
    await expect(page.getByTestId("btn-confirmar")).toBeEnabled();
    await expect(page.getByTestId("btn-confirmar")).toBeFocused();
  });

  test("lista cada filtro aplicado con su texto (rango, departamento y municipio, lista y fecha de los hechos)", async ({ page }) => {
    const d = descargable(2);
    const cascada = FILTROS[2].find((f) => f.control === "cascada");
    const lista = FILTROS[2].find((f) => f.control === "multi");
    const hechos = FILTROS[2].find((f) => f.control === "rango" && !f.obligatorio);
    const opcion = lista.opciones[0];
    await abrirDescargas(page);
    await elegirDescargable(page, 2);
    await fijarRango(page, idRango(2), d.rangoDatos[0], HOY);
    await page.getByTestId(`dep-${cascada.id}`).selectOption("05");
    await page.getByTestId(`mun-${cascada.id}-05001`).check();
    await page.getByTestId(`opt-${lista.id}-${opcion.valor}`).check();
    await fijarRango(page, hechos.id, "2026-01-01", "2026-03-01");
    const estimado = await leerEstimado(page);
    expect(estimado).toBeGreaterThan(0);

    await abrirPopup(page);
    await expect(page.locator('[data-testid^="modal-filtro-"]')).toHaveCount(4);
    await expect(page.getByTestId(`modal-filtro-${idRango(2)}`)).toContainText(`${fmtFecha(d.rangoDatos[0])} – ${fmtFecha(HOY)}`);
    await expect(page.getByTestId(`modal-filtro-${cascada.id}`)).toHaveText(
      `${cascada.etiqueta.replace("Departamento → Municipio", "Departamento y municipio")}: Antioquia · Medellín`,
    );
    await expect(page.getByTestId(`modal-filtro-${lista.id}`)).toHaveText(`${lista.etiqueta}: ${opcion.etiqueta}`);
    await expect(page.getByTestId(`modal-filtro-${hechos.id}`)).toHaveText(`${hechos.etiqueta}: 01/01/2026 – 01/03/2026`);
    await expect(page.getByTestId("modal-registros")).toContainText(`≈ ${fmtNum(estimado)} registros esperados`);
  });

  test("incluye la casilla «Incluir borradores» en el resumen cuando está marcada", async ({ page }) => {
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    await page.getByTestId("casilla-borradores").check();
    await abrirPopup(page);
    await expect(page.getByTestId("modal-casilla")).toHaveText("Incluir borradores");
  });

  test("es un diálogo accesible: el foco queda dentro y Tab no se sale de la ventana", async ({ page }) => {
    await abrirDescargas(page);
    await elegirDescargable(page, 1);
    await abrirPopup(page);
    const dentro = () => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    expect(await dentro()).toBe(true);
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      expect(await dentro(), `Tab ${i + 1}`).toBe(true);
    }
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Shift+Tab");
      expect(await dentro(), `Shift+Tab ${i + 1}`).toBe(true);
    }
  });

  for (const [nombre, cerrar] of [
    ["con el botón «Cancelar»", (page) => page.getByTestId("btn-cancelar").click()],
    ["con la tecla Escape", (page) => page.keyboard.press("Escape")],
    ["con un clic en el fondo", (page) => page.mouse.click(8, 8)],
  ]) {
    test(`cancelar ${nombre} cierra el pop-up sin crear la descarga y devuelve el foco`, async ({ page }) => {
      await abrirDescargas(page);
      await elegirDescargable(page, 1);
      await abrirPopup(page);
      await cerrar(page);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page).toHaveURL(/\/descargas$/);
      await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");
      await expect(page.getByTestId("btn-descargar")).toBeFocused();
      await page.getByTestId("tab-mis-descargas").click();
      await expect(page.getByTestId("mis-descargas-vacio")).toBeVisible();
    });
  }

  test("sin registros no se puede confirmar: avisa y solo permite volver a los filtros", async ({ page }) => {
    const d = descargable(2); // sus datos terminan el 04/03/2026: el último mes queda vacío
    await abrirDescargas(page);
    await elegirDescargable(page, 2);
    await esperarEstimado(page, 0);
    await expect(page.getByTestId("aviso-cero")).toBeVisible();
    await abrirPopup(page);

    await expect(page.getByTestId("modal-sin-registros")).toBeVisible();
    await expect(page.getByRole("dialog", { name: "No hay registros con estos filtros" })).toBeVisible();
    await expect(page.getByTestId("modal-descargable")).toContainText(d.nombre);
    await expect(page.getByTestId("modal-registros")).toHaveText("0");
    await expect(page.getByTestId("btn-confirmar")).toHaveCount(0);
    await expect(page.getByTestId("btn-cancelar")).toHaveCount(0);
    await page.getByTestId("btn-volver").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId("btn-descargar")).toBeFocused();
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");

    // Con «Descargar todo» el mismo descargable sí tiene registros.
    await abrirPopup(page, { todo: true });
    await expect(page.getByTestId("modal-confirmacion")).toBeVisible();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 2 · Confirmar → URL propia de la descarga
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · confirmar lleva a la URL de la descarga", () => {
  test("crea la descarga «En cola», redirige a una URL con identificador y no expone datos en la dirección", async ({ page }) => {
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    await abrirPopup(page);
    await page.getByTestId("btn-confirmar").click();

    await expect(page).toHaveURL(UUID);
    const id = idDeLaUrl(page);
    expect(new URL(page.url()).search).toBe(""); // nada de filtros ni datos en la URL
    expect(new URL(page.url()).hash).toBe("");
    await expect(page.getByTestId("descarga-progreso")).toHaveAttribute("data-trabajo", id);
    await expect(page.getByTestId("estado-trabajo")).toHaveAttribute("data-estado", "en_cola");
    await expect(page.getByTestId("estado-trabajo")).toHaveText("En cola");
    await expect(page.getByTestId("progreso-descargable")).toHaveText(descargable(3).nombre);
    await expect(page.getByTestId("progreso-filtros")).toContainText("18/11/2026 – 18/12/2026");
    await expect(page.getByTestId("progreso-registros")).toContainText("≈ 316");
    await expect(page.getByTestId("progreso-archivo")).toHaveText(new RegExp(`^${descargable(3).archivo}_20261218_\\d{6}\\.csv$`));
    await expect(page.getByTestId("progreso-id")).toContainText(id);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");

    // Aparece en «Mis descargas» con su estado y su enlace de seguimiento.
    await expect(page.getByTestId("tab-mis-descargas")).toContainText("1");
    await page.getByTestId("tab-mis-descargas").click();
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 1 de 3");
    const fila = page.getByTestId("fila-trabajo");
    await expect(fila).toHaveCount(1);
    await expect(fila).toContainText(descargable(3).nombre);
    await expect(fila).toContainText("18/11/2026 – 18/12/2026");
    await expect(fila.getByTestId("estado-trabajo")).toHaveText("En cola");
    await fila.getByTestId("ver-progreso").click();
    await expect(page).toHaveURL(new RegExp(`/descargas/${id}$`));
  });

  test("la descarga persiste: sobrevive a recargar y a abrir la dirección en otra pestaña", async ({ page, context }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 1);
    await page.reload();
    await expect(page.getByTestId("descarga-progreso")).toHaveAttribute("data-trabajo", id);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");

    const otra = await context.newPage();
    await otra.goto(page.url());
    await expect(otra.getByTestId("descarga-progreso")).toHaveAttribute("data-trabajo", id);
    await otra.close();
  });

  test("solo quien la pidió puede abrirla: otra persona (otra sesión) ve «No encontramos esta descarga»", async ({ page, browser }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 1);
    const otraPersona = await browser.newContext({ locale: "es-CO" });
    const pagina = await otraPersona.newPage();
    await pagina.goto(page.url());
    await expect(pagina.getByTestId("descarga-no-encontrada")).toBeVisible();
    await expect(pagina.getByRole("heading", { name: "No encontramos esta descarga" })).toBeVisible();
    await expect(pagina.getByTestId("descarga-progreso")).toHaveCount(0);
    await otraPersona.close();
  });

  test("una dirección que no existe muestra «No encontramos esta descarga» con salidas claras", async ({ page }) => {
    await page.goto("/descargas/00000000-0000-4000-8000-000000000000");
    const aviso = page.getByTestId("descarga-no-encontrada");
    await expect(aviso).toBeVisible();
    await expect(aviso.getByRole("link", { name: "Nueva descarga" })).toBeVisible();
    await aviso.getByRole("link", { name: /Ver «Mis descargas»/ }).click();
    await expect(page).toHaveURL(/\/descargas\/mis-descargas$/);
  });

  test("un doble clic en «Confirmar y generar» crea una sola descarga", async ({ page }) => {
    await abrirDescargas(page);
    await elegirDescargable(page, 1);
    await abrirPopup(page, { todo: true });
    await page.getByTestId("btn-confirmar").dblclick();
    await expect(page).toHaveURL(UUID);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");
    await page.getByTestId("tab-mis-descargas").click();
    await expect(page.getByTestId("fila-trabajo")).toHaveCount(1);
  });

  for (const form of FORMULARIOS_PSICOSOCIALES) {
    test(`8 · ${form.etiqueta}: el pop-up y el archivo corresponden al tipo de formulario elegido`, async ({ page }) => {
      const d = descargable(8);
      await abrirDescargas(page);
      await elegirDescargable(page, 8);
      await fijarRango(page, idRango(8), d.rangoDatos[0], HOY);
      await elegirFormulario(page, form);
      await esperarEstimado(page, form.registros);
      await abrirPopup(page);
      await expect(page.getByTestId("modal-descargable")).toHaveText(`${d.nombre} · ${form.etiqueta}`);
      await expect(page.getByTestId("modal-archivo")).toContainText(`${form.archivo}_AAAAMMDD_HHMMSS.csv`);
      await expect(page.getByTestId("modal-registros")).toContainText(`≈ ${fmtNum(form.registros)} registros esperados`);
      await page.getByTestId("btn-confirmar").click();
      await expect(page).toHaveURL(UUID);
      await expect(page.getByTestId("progreso-descargable")).toHaveText(`${d.nombre} · ${form.etiqueta}`);
      await expect(page.getByTestId("progreso-archivo")).toHaveText(new RegExp(`^${form.archivo}_20261218_\\d{6}\\.csv$`));
      await expect(page.getByTestId("progreso-registros")).toContainText(`≈ ${fmtNum(form.registros)}`);
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 3 · «Descargar todo» en cada descargable
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · «Descargar todo»", () => {
  for (const d of DESCARGABLES) {
    test(`${d.id} · ${d.nombre}: pide todos los registros, sin rango ni filtros avanzados`, async ({ page }) => {
      await abrirDescargas(page);
      await elegirDescargable(page, d.id);
      if (d.id === 8) await elegirFormulario(page);

      // Con un rango inválido «Descargar» se bloquea, pero «Descargar todo» no usa el rango y sigue disponible.
      await fijarRango(page, idRango(d.id), "2026-12-10", "2026-12-01");
      await expect(page.getByTestId("btn-descargar")).toBeDisabled();
      await expect(page.getByTestId("btn-descargar-todo")).toBeEnabled();

      const esperado = esperadoTodo(d.id);
      await abrirPopup(page, { todo: true });
      await expect(page.getByTestId("modal-filtros")).toContainText("Todos los registros del descargable");
      await expect(page.getByTestId("modal-filtros")).toContainText("Sin rango de fechas ni filtros avanzados.");
      await expect(page.locator('[data-testid^="modal-filtro-"]')).toHaveCount(0);
      await expect(page.getByTestId("modal-registros")).toContainText(`≈ ${fmtNum(esperado)} registros esperados`);
      await expect(page.getByTestId("modal-aviso-grande")).toHaveCount(esperado > UMBRAL_ARCHIVO_GRANDE ? 1 : 0);
      if (esperado > UMBRAL_ARCHIVO_GRANDE) {
        await expect(page.getByTestId("modal-aviso-grande")).toContainText(`más de ${fmtNum(UMBRAL_ARCHIVO_GRANDE)} registros`);
      }

      await page.getByTestId("btn-confirmar").click();
      await expect(page).toHaveURL(UUID);
      await expect(page.getByTestId("progreso-filtros")).toContainText("Todos los registros del descargable");
      await expect(page.getByTestId("progreso-registros")).toContainText(`≈ ${fmtNum(esperado)}`);
    });
  }

  for (const d of DESCARGABLES.filter((x) => x.casilla)) {
    test(`${d.id} · «Descargar todo» conserva la casilla «${d.casilla.etiqueta}»`, async ({ page }) => {
      await abrirDescargas(page);
      await elegirDescargable(page, d.id);
      await page.getByTestId(`casilla-${d.casilla.clave}`).check();
      await abrirPopup(page, { todo: true });
      await expect(page.getByTestId("modal-filtros")).toContainText("Todos los registros del descargable");
      await expect(page.getByTestId("modal-filtros")).toContainText(d.casilla.etiqueta);
      await expect(page.getByTestId("modal-registros")).toContainText(`≈ ${fmtNum(esperadoTodo(d.id, { casilla: true }))} registros esperados`);
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 4 · Comportamiento de la pantalla
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · comportamiento de la pantalla", () => {
  test("cambiar de descargable reinicia filtros y casillas", async ({ page }) => {
    const lista = FILTROS[3].find((f) => f.control === "multi");
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    await page.getByTestId(`opt-${lista.id}-${lista.opciones[0].valor}`).check();
    await page.getByTestId("casilla-borradores").check();
    await fijarRango(page, idRango(3), "2026-10-01", "2026-10-31");
    await expect(page.getByTestId(`chip-${lista.id}`)).toBeVisible();
    await expect(page.getByTestId("chip-casilla-borradores")).toBeVisible();

    await elegirDescargable(page, 1);
    await expect(page.getByTestId("chips-activos")).toContainText("ninguno");
    await elegirDescargable(page, 3);
    await expect(page.getByTestId("chips-activos")).toContainText("ninguno");
    await expect(page.getByTestId("casilla-borradores")).not.toBeChecked();
    await expect(page.getByTestId(`desde-${idRango(3)}`)).toHaveValue("2026-11-18");
    await expect(page.getByTestId(`hasta-${idRango(3)}`)).toHaveValue(HOY);
  });

  test("«Limpiar filtros» devuelve todo a su valor inicial, casilla incluida", async ({ page }) => {
    const lista = FILTROS[3].find((f) => f.control === "multi");
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    await page.getByTestId(`opt-${lista.id}-${lista.opciones[0].valor}`).check();
    await page.getByTestId("casilla-borradores").check();
    await fijarRango(page, idRango(3), "2026-10-01", "2026-10-31");
    await page.getByTestId("btn-limpiar").click();
    await expect(page.getByTestId("chips-activos")).toContainText("ninguno");
    await expect(page.getByTestId("casilla-borradores")).not.toBeChecked();
    await expect(page.getByTestId(`opt-${lista.id}-${lista.opciones[0].valor}`)).not.toBeChecked();
    await expect(page.getByTestId(`desde-${idRango(3)}`)).toHaveValue("2026-11-18");
    await esperarEstimado(page, 316);
  });

  test("el modo revisión muestra el ID y la regla de cada filtro, y se recuerda al recargar", async ({ page }) => {
    await abrirDescargas(page);
    await elegirDescargable(page, 3);
    for (const f of filtrosDe(3)) await expect(page.getByTestId(`revision-${f.id}`)).toHaveCount(0);

    await abrirDemo(page);
    await page.getByTestId("demo-modo-revision").check();
    for (const f of filtrosDe(3)) {
      await expect(page.getByTestId(`revision-${f.id}`), f.id).toBeVisible();
      await expect(page.getByTestId(`revision-${f.id}`)).toContainText(f.id);
    }

    await page.reload();
    await elegirDescargable(page, 3);
    await expect(page.getByTestId(`revision-${filtrosDe(3)[0].id}`)).toBeVisible();
  });

  test("hoy simulado es el 18/12/2026, sin depender del reloj del navegador", async ({ page }) => {
    await abrirDescargas(page);
    await expect(page.getByTestId("hoy-simulado")).toHaveText("18/12/2026");
    await elegirDescargable(page, 1);
    await expect(page.getByTestId(`hasta-${idRango(1)}`)).toHaveAttribute("max", HOY);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 5 · Límite de 3 descargas en progreso por persona
// ═══════════════════════════════════════════════════════════════════════════
test.describe(`Descargas · límite de ${MAX_EN_PROGRESO} descargas en progreso`, () => {
  for (let n = 0; n <= MAX_EN_PROGRESO; n += 1) {
    test(`con ${n} en progreso: contador, aviso, botones y cupo del pop-up`, async ({ page }) => {
      const lleno = n === MAX_EN_PROGRESO;
      await abrirDescargas(page);
      await fijarEnProgreso(page, n);
      await expect(contador(page)).toContainText(`Descargas en progreso: ${n} de ${MAX_EN_PROGRESO}`);
      await expect(page.getByTestId("banner-limite")).toHaveCount(lleno ? 1 : 0);

      await elegirDescargable(page, 1);
      await expect(page.getByTestId("btn-descargar")).toBeEnabled({ enabled: !lleno });
      await expect(page.getByTestId("btn-descargar-todo")).toBeEnabled({ enabled: !lleno });
      await expect(page.getByTestId("motivo-bloqueo")).toHaveCount(lleno ? 1 : 0);

      if (lleno) {
        await expect(page.getByTestId("banner-limite")).toContainText(`Ya tienes ${MAX_EN_PROGRESO} descargas en progreso`);
        await expect(page.getByTestId("motivo-bloqueo")).toContainText(`Máximo alcanzado: ${MAX_EN_PROGRESO} descargas en progreso.`);
        await expect(page.getByTestId("motivo-bloqueo").getByRole("link", { name: "Ver «Mis descargas»" })).toBeVisible();
        // Se pueden seguir ajustando los filtros, pero no se puede descargar.
        await fijarRango(page, idRango(1), "2026-10-01", "2026-10-31");
        await expect(page.getByTestId("btn-descargar")).toBeDisabled();
        await page.getByTestId("banner-limite-enlace").click();
        await expect(page).toHaveURL(/\/descargas\/mis-descargas$/);
        await expect(page.getByTestId("fila-trabajo")).toHaveCount(MAX_EN_PROGRESO);
        await expect(page.getByTestId("mis-descargas-cupo")).toHaveText(`En progreso: ${MAX_EN_PROGRESO} de ${MAX_EN_PROGRESO}`);
        return;
      }

      await abrirPopup(page);
      await expect(page.getByTestId("modal-cupo")).toContainText(`En progreso: ${n} de ${MAX_EN_PROGRESO}. Con esta serán ${n + 1} de ${MAX_EN_PROGRESO}.`);
      await expect(page.getByTestId("modal-ultimo-cupo")).toHaveCount(n + 1 === MAX_EN_PROGRESO ? 1 : 0);
      await expect(page.getByTestId("modal-limite")).toHaveCount(0);
      await expect(page.getByTestId("btn-confirmar")).toBeEnabled();
    });
  }

  test("flujo real: tres descargas llenan el cupo; terminar o fallar una lo libera; «En ejecución» no", async ({ page }) => {
    await abrirDescargas(page);
    const ids = [];
    for (const dl of [1, 4, 5]) {
      await irANuevaDescarga(page);
      ids.push(await pedirDescargaTodo(page, dl));
      await expect(contador(page)).toHaveAttribute("data-en-progreso", String(ids.length));
    }
    expect(new Set(ids).size).toBe(3);

    // Cupo lleno: aviso, botones bloqueados y camino a «Mis descargas».
    await expect(page.getByTestId("banner-limite")).toBeVisible();
    await irANuevaDescarga(page);
    await elegirDescargable(page, 7);
    await expect(page.getByTestId("btn-descargar")).toBeDisabled();
    await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
    await expect(page.getByTestId("motivo-bloqueo")).toContainText("Máximo alcanzado: 3 descargas en progreso.");
    await page.getByTestId("banner-limite-enlace").click();
    await expect(page.getByTestId("fila-trabajo")).toHaveCount(3);
    await expect(page.getByTestId("fila-trabajo").getByTestId("estado-trabajo")).toHaveText(["En cola", "En cola", "En cola"]);

    // «En ejecución» sigue contando para el límite.
    await page.locator(`[data-trabajo="${ids[0]}"]`).getByTestId("ver-progreso").click();
    await page.getByTestId("demo-estado-en_ejecucion").click();
    await expect(page.getByTestId("estado-trabajo")).toHaveAttribute("data-estado", "en_ejecucion");
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "3");
    await expect(page.getByTestId("banner-limite")).toBeVisible();

    // «Listo» libera un lugar y muestra la vigencia de 5 días.
    await page.getByTestId("demo-estado-listo").click();
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "2");
    await expect(page.getByTestId("banner-limite")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Tu archivo está listo" })).toBeVisible();
    await expect(page.getByText("El archivo estará disponible hasta el 23/12/2026 (5 días).")).toBeVisible();

    // Con un lugar libre se puede pedir otra, y esa vuelve a llenar el cupo (con aviso de «última descarga»).
    await irANuevaDescarga(page);
    await elegirDescargable(page, 7);
    await expect(page.getByTestId("btn-descargar")).toBeEnabled();
    await abrirPopup(page, { todo: true });
    await expect(page.getByTestId("modal-cupo")).toContainText("En progreso: 2 de 3. Con esta serán 3 de 3.");
    await expect(page.getByTestId("modal-ultimo-cupo")).toBeVisible();
    await page.getByTestId("btn-confirmar").click();
    await expect(page).toHaveURL(UUID);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "3");
    await expect(page.getByTestId("banner-limite")).toBeVisible();

    // Una descarga fallida también libera su lugar.
    await page.getByTestId("demo-estado-fallido").click();
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "2");
    await expect(page.getByRole("heading", { name: "No se pudo generar el archivo" })).toBeVisible();

    // En «Mis descargas» el estado de cada una es el que corresponde.
    await page.getByTestId("tab-mis-descargas").click();
    await expect(page.getByTestId("fila-trabajo")).toHaveCount(4);
    await expect(page.locator(`[data-trabajo="${ids[0]}"]`).getByTestId("estado-trabajo")).toHaveText("Listo");
    await expect(page.locator(`[data-trabajo="${ids[0]}"]`)).toContainText("23/12/2026");
  });

  test("si otra pestaña llena el cupo con el pop-up abierto, el pop-up lo avisa y bloquea «Confirmar»", async ({ page, context }) => {
    await abrirDescargas(page);
    await fijarEnProgreso(page, 2);
    await elegirDescargable(page, 1);
    await abrirPopup(page, { todo: true });
    await expect(page.getByTestId("modal-ultimo-cupo")).toBeVisible();
    await expect(page.getByTestId("btn-confirmar")).toBeEnabled();

    const otra = await context.newPage();
    await abrirDescargas(otra);
    await fijarEnProgreso(otra, 3);

    await expect(page.getByTestId("modal-limite")).toContainText("Ya tienes 3 descargas en progreso");
    await expect(page.getByTestId("modal-cupo")).toHaveText("En progreso: 3 de 3.");
    await expect(page.getByTestId("modal-ultimo-cupo")).toHaveCount(0);
    await expect(page.getByTestId("btn-confirmar")).toBeDisabled();
    await expect(page.getByTestId("banner-limite")).toBeVisible();
    await otra.close();

    // Al cancelar, la pantalla queda bloqueada hasta que se libere un lugar.
    await page.getByTestId("btn-cancelar").click();
    await expect(page.getByTestId("btn-descargar")).toBeDisabled();
    await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 6 · «Mis descargas»
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · «Mis descargas»", () => {
  test("sin solicitudes muestra el estado vacío con salida a «Nueva descarga»", async ({ page }) => {
    await page.goto("/descargas/mis-descargas");
    await expect(page.getByTestId("mis-descargas-vacio")).toContainText("Aún no has pedido descargas.");
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 0 de 3");
    await expect(page.getByTestId("tab-mis-descargas")).toHaveAttribute("aria-current", "page");
    await page.getByTestId("mis-descargas-vacio").getByRole("link", { name: "Nueva descarga" }).click();
    await expect(page).toHaveURL(/\/descargas$/);
    await expect(page.getByTestId("tab-nueva")).toHaveAttribute("aria-current", "page");
  });

  test("muestra las columnas definidas en la especificación y el resumen de cada solicitud", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 4);
    await page.getByTestId("tab-nueva").click();
    await elegirDescargable(page, 3);
    await abrirPopup(page);
    await page.getByTestId("btn-confirmar").click();
    await expect(page).toHaveURL(UUID);
    await page.getByTestId("tab-mis-descargas").click();

    await expect(page.getByRole("columnheader")).toHaveText([
      "Fecha de solicitud",
      "Descargable",
      "Filtros",
      "Estado",
      "Registros y tamaño",
      "Disponible hasta",
      "Acciones",
    ]);
    const filas = page.getByTestId("fila-trabajo");
    await expect(filas).toHaveCount(2);
    // La más reciente primero.
    await expect(filas.nth(0)).toContainText(descargable(3).nombre);
    await expect(filas.nth(0)).toContainText("18/11/2026 – 18/12/2026");
    await expect(filas.nth(1)).toContainText(descargable(4).nombre);
    await expect(filas.nth(1)).toContainText("Descargar todo");
    await expect(filas.nth(0)).toContainText("18/12/2026"); // fecha de solicitud (hoy simulado)
  });

  test("«Reiniciar descargas simuladas» borra las solicitudes y deja el contador en 0", async ({ page }) => {
    await abrirDescargas(page);
    await fijarEnProgreso(page, 3);
    await expect(page.getByTestId("banner-limite")).toBeVisible();
    await page.getByTestId("demo-reiniciar").click();
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");
    await expect(page.getByTestId("banner-limite")).toHaveCount(0);
    await page.getByTestId("tab-mis-descargas").click();
    await expect(page.getByTestId("mis-descargas-vacio")).toBeVisible();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 7 · Acceso por rol (menú lateral)
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Descargas · acceso desde el menú lateral", () => {
  test("«Descargas» aparece solo para Supervisor y Administrador (y con «Todos»)", async ({ page }) => {
    await page.goto("/casos");
    const selector = page.locator("aside select");
    const roles = await selector.locator("option").allTextContents();
    expect(roles).toEqual(expect.arrayContaining(["Todos", "Supervisor", "Administrador"]));
    const enlace = page.locator("aside nav").getByRole("link", { name: "Descargas" });
    for (const rol of roles) {
      await selector.selectOption(rol);
      await expect(enlace, `rol: ${rol}`).toHaveCount(["Todos", "Supervisor", "Administrador"].includes(rol) ? 1 : 0);
    }
  });

  test("el ítem del menú abre la pantalla y queda resaltado", async ({ page }) => {
    await page.goto("/casos");
    await page.locator("aside select").selectOption("Administrador");
    await page.locator("aside nav").getByRole("link", { name: "Descargas" }).click();
    await expect(page).toHaveURL(/\/descargas$/);
    await expect(page.getByRole("heading", { level: 1, name: "Descargas" })).toBeVisible();
    await expect(page.locator("aside nav").getByRole("link", { name: "Descargas" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("lista-descargables").getByRole("radio")).toHaveCount(DESCARGABLES.length);
  });
});
