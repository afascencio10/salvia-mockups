// Pantalla «Descargas» — página de una descarga (/descargas/:id) con polling.
//   · la descarga no existe  → «No encontramos esta descarga» (una sola consulta, 404) y se deja de consultar
//   · está en progreso       → barra de avance, consulta cada 3 s, aviso del correo al que llegará la notificación
//   · ya terminó             → lista (descargar), fallida o expirada («Ejecutar de nuevo»)
//   · sin conexión           → conserva lo mostrado, avisa y reintenta con esperas crecientes
//
// El polling se prueba con el reloj del navegador detenido (`page.clock`): el tiempo solo avanza cuando la prueba lo
// pide, así cada consulta, cada espera y cada porcentaje son exactos y la prueba no depende de cuánto tarde la máquina.
//
// Ejecutar:  npx playwright test playwright/descargas-seguimiento.spec.js --trace off
import {
  COLA_MS,
  CORREO_NOTIFICACION,
  ESPERAS_REINTENTO_MS,
  ID_INEXISTENTE,
  INTERVALO_CONSULTA_MS,
  LATENCIA_MS,
  ejecucionMs,
  lineaDeTiempo,
} from "../src/components/descargas/descargasSimulacion.js";
import { MAX_EN_PROGRESO, VIGENCIA_DIAS } from "../src/data/descargasData.js";
import { HOY, abrirDemo, abrirDescargas, descargable, elegirDescargable, esperadoTodo, expect, fijarEnProgreso, fmtFecha, fmtNum, test } from "./descargas-helpers.js";

test.use({ locale: "es-CO" });

const UUID = /\/descargas\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const idDeLaUrl = (page) => new URL(page.url()).pathname.split("/").pop();
const contador = (page) => page.getByTestId("contador-progreso");

// El descargable más grande (14.168 registros): en la simulación tarda ~41 s en terminar, así que sigue «En ejecución»
// mientras las pruebas dejan pasar mucho tiempo (pestaña oculta, reintentos sin conexión).
const DESCARGABLE_LARGO = 2;

// Pide y confirma «Descargar todo» del descargable `id`; deja la página en la URL de esa descarga.
async function pedirDescargaTodo(page, id) {
  await elegirDescargable(page, id);
  await page.getByTestId("btn-descargar-todo").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("btn-confirmar").click();
  await expect(page).toHaveURL(UUID);
  return idDeLaUrl(page);
}

// ── Reloj del navegador ───────────────────────────────────────────────────────
// Se instala antes de abrir la pantalla y queda detenido: la página no avanza hasta que se llama a `avanzar`.
// Ojo: un `goto` o un `reload` reinician el reloj; por eso las pruebas navegan dentro de la aplicación.
const INICIO = new Date("2026-12-18T10:00:00-05:00");

async function relojDetenido(page) {
  await page.clock.install({ time: INICIO });
  await page.clock.pauseAt(new Date(INICIO.getTime() + 1000));
}

const avanzar = (page, ms) => page.clock.runFor(ms);

// Deja pasar el intervalo del polling y la latencia del servidor: llega la respuesta de la consulta siguiente.
async function siguienteConsulta(page) {
  await avanzar(page, INTERVALO_CONSULTA_MS);
  await avanzar(page, LATENCIA_MS);
}

const total = (page) => page.getByTestId("consultas-total");
const estadoDe = (page) => page.getByTestId("descarga-progreso");
const indicador = (page) => page.getByTestId("indicador-sondeo");

async function fijarVisibilidad(page, oculta) {
  await page.evaluate((oculta) => {
    if (oculta) Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    else delete document.visibilityState;
    document.dispatchEvent(new Event("visibilitychange"));
  }, oculta);
}

// ═══════════════════════════════════════════════════════════════════════════
// 1 · La descarga no existe
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Seguimiento de la descarga · no existe", () => {
  test("una dirección que no existe: una sola consulta (404), mensaje claro y el polling se detiene", async ({ page }) => {
    await relojDetenido(page);
    await page.goto(`/descargas/${ID_INEXISTENTE}`);

    await expect(page.getByTestId("descarga-cargando")).toBeVisible();
    await expect(total(page)).toHaveText("0");

    await avanzar(page, LATENCIA_MS);
    await expect(page.getByTestId("descarga-no-encontrada")).toBeVisible();
    await expect(page.getByRole("heading", { name: "No encontramos esta descarga" })).toBeVisible();
    await expect(page.getByTestId("sondeo-detenido")).toContainText("Dejamos de consultar");
    await expect(page.getByTestId("descarga-progreso")).toHaveCount(0);
    await expect(page.getByTestId("consulta")).toHaveCount(1);
    await expect(page.getByTestId("consulta")).toHaveAttribute("data-resultado", "404");

    // Un minuto después sigue habiendo una sola consulta.
    await avanzar(page, 60_000);
    await expect(total(page)).toHaveText("1");
    await expect(page.getByTestId("descarga-no-encontrada")).toBeVisible();
  });

  test("desde la demostración se llega a una dirección inexistente y de ahí se vuelve a «Nueva descarga»", async ({ page }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 3);
    await page.getByTestId("demo-url-inexistente").click();
    await expect(page).toHaveURL(new RegExp(`/descargas/${ID_INEXISTENTE}$`));
    await expect(page.getByTestId("descarga-no-encontrada")).toBeVisible();
    await expect(page.getByTestId("consulta")).toHaveAttribute("data-resultado", "404");
    await page.getByTestId("descarga-no-encontrada").getByRole("link", { name: "Nueva descarga" }).click();
    await expect(page).toHaveURL(/\/descargas$/);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 2 · En progreso: polling, avance y aviso del correo
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Seguimiento de la descarga · en progreso (polling)", () => {
  test.use({ modoSimulacion: "auto" });

  test("en cola → en ejecución → lista: consulta cada 3 s, muestra el avance y se detiene al terminar", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 7);
    const registros = esperadoTodo(7);
    const sim = { colaMs: COLA_MS, ejecucionMs: ejecucionMs(registros) };

    // Antes de la primera respuesta: esqueleto de carga y ninguna consulta.
    await expect(page.getByTestId("descarga-cargando")).toBeVisible();
    await expect(total(page)).toHaveText("0");
    await expect(page.getByTestId("log-consultas-vacio")).toBeVisible();

    // Primera respuesta: «En cola», con el aviso del correo y el indicador del polling.
    await avanzar(page, LATENCIA_MS);
    await expect(estadoDe(page)).toHaveAttribute("data-trabajo", id);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(page.getByRole("heading", { name: "Tu descarga está en cola" })).toBeVisible();
    await expect(page.getByTestId("barra-avance")).toHaveAttribute("data-modo", "indeterminado");
    await expect(page.getByTestId("aviso-correo")).toHaveAttribute("data-situacion", "pendiente");
    await expect(page.getByTestId("aviso-correo")).toContainText("Te avisaremos por correo cuando el archivo esté completo");
    await expect(page.getByTestId("correo-notificacion")).toHaveText(CORREO_NOTIFICACION);
    await expect(indicador(page)).toContainText("Se actualiza solo cada 3 s");
    await expect(total(page)).toHaveText("1");

    // La siguiente consulta no empieza antes de que pasen 3 s desde la respuesta…
    await avanzar(page, INTERVALO_CONSULTA_MS - 1);
    await expect(total(page)).toHaveText("1");
    await expect(indicador(page)).not.toHaveAttribute("data-modo", "consultando");
    // …y cuando empieza se ve «Consultando…» hasta que llega la respuesta (nunca hay dos a la vez).
    await avanzar(page, 1);
    await expect(indicador(page)).toHaveAttribute("data-modo", "consultando");
    await expect(page.getByTestId("btn-actualizar-ahora")).toBeDisabled();
    await avanzar(page, LATENCIA_MS);
    await expect(total(page)).toHaveText("2");

    // De ahí en adelante, una consulta por intervalo hasta que el archivo esté listo.
    let transcurrido = 2 * LATENCIA_MS + INTERVALO_CONSULTA_MS; // instante (desde que se creó la descarga) de la última respuesta
    let respuestas = 2;
    let ultimo = lineaDeTiempo(sim, 0, transcurrido);
    let vistoEnEjecucion = false;
    while (ultimo.estado !== "listo") {
      await expect(estadoDe(page)).toHaveAttribute("data-estado", ultimo.estado);
      if (ultimo.estado === "en_ejecucion") {
        vistoEnEjecucion = true;
        const pct = Math.min(99, Math.floor(ultimo.progreso * 100));
        await expect(page.getByRole("heading", { name: "Estamos generando tu archivo" })).toBeVisible();
        await expect(page.getByTestId("barra-avance")).toHaveAttribute("data-modo", "determinado");
        await expect(page.getByTestId("avance-porcentaje")).toHaveText(`${pct} %`);
        await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(pct));
        await expect(page.getByTestId("avance-registros")).toContainText(`de ${fmtNum(registros)} registros`);
        await expect(page.locator('[data-paso="en_ejecucion"]')).toHaveAttribute("data-situacion", "actual");
        await expect(page.getByTestId("aviso-correo")).toHaveAttribute("data-situacion", "pendiente");
        await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");
      }
      await siguienteConsulta(page);
      respuestas += 1;
      transcurrido += INTERVALO_CONSULTA_MS + LATENCIA_MS;
      ultimo = lineaDeTiempo(sim, 0, transcurrido);
      await expect(total(page)).toHaveText(String(respuestas));
      expect(respuestas, "el polling no debería necesitar tantas consultas").toBeLessThan(30);
    }
    expect(vistoEnEjecucion, "la descarga pasó por «En ejecución» con avance visible").toBe(true);

    // Terminó: archivo listo, aviso de correo enviado y el polling se detiene.
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "listo");
    await expect(page.getByRole("heading", { name: "Tu archivo está listo" })).toBeVisible();
    await expect(page.getByTestId("avance-porcentaje")).toHaveText("100 %");
    await expect(page.getByTestId("descarga-lista")).toBeVisible();
    await expect(page.getByTestId("listo-archivo")).toHaveText(new RegExp(`^${descargable(7).archivo}_20261218_\\d{6}\\.csv$`));
    await expect(page.getByTestId("listo-detalle")).toContainText(`${fmtNum(registros)} registros`);
    await expect(page.getByTestId("aviso-correo")).toHaveAttribute("data-situacion", "enviado");
    await expect(page.getByTestId("aviso-correo")).toContainText(`Te enviamos el aviso de que el archivo está completo a ${CORREO_NOTIFICACION}`);
    await expect(page.getByText(`El archivo estará disponible hasta el ${fmtFecha("2026-12-23")} (${VIGENCIA_DIAS} días).`)).toBeVisible();
    await expect(indicador(page)).toHaveAttribute("data-modo", "detenido");
    await expect(page.getByTestId("btn-actualizar-ahora")).toHaveCount(0);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");

    const consultasAlTerminar = await total(page).textContent();
    await avanzar(page, 60_000);
    await expect(total(page)).toHaveText(consultasAlTerminar ?? "");

    // El archivo se «descarga» (simulado: el mockup no genera archivos).
    await page.getByTestId("btn-descargar-archivo").click();
    await expect(page.getByTestId("descarga-simulada")).toContainText("Descarga simulada");
  });

  test("«Actualizar ahora» consulta de inmediato y el ritmo normal se retoma desde esa respuesta", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 7);
    await avanzar(page, LATENCIA_MS);
    await expect(total(page)).toHaveText("1");

    await avanzar(page, 1000);
    await page.getByTestId("btn-actualizar-ahora").click();
    await expect(indicador(page)).toHaveAttribute("data-modo", "consultando");
    await avanzar(page, LATENCIA_MS);
    await expect(total(page)).toHaveText("2");

    // La consulta programada antes se canceló: la siguiente llega 3 s después de la respuesta manual, no antes.
    await avanzar(page, INTERVALO_CONSULTA_MS - 1);
    await expect(total(page)).toHaveText("2");
    await avanzar(page, 1 + LATENCIA_MS);
    await expect(total(page)).toHaveText("3");
  });

  test("con la pestaña en segundo plano no consulta; al volver consulta de inmediato", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await pedirDescargaTodo(page, DESCARGABLE_LARGO);
    await avanzar(page, LATENCIA_MS);
    await expect(total(page)).toHaveText("1");

    await fijarVisibilidad(page, true);
    await expect(indicador(page)).toHaveAttribute("data-modo", "pausado");
    await expect(indicador(page)).toContainText("En pausa");
    await avanzar(page, 20_000);
    await expect(total(page)).toHaveText("1");

    await fijarVisibilidad(page, false);
    await expect(indicador(page)).toHaveAttribute("data-modo", "consultando");
    await avanzar(page, LATENCIA_MS);
    await expect(total(page)).toHaveText("2");
    await expect(indicador(page)).toHaveAttribute("data-modo", "espera");
    // Retoma el ritmo normal.
    await siguienteConsulta(page);
    await expect(total(page)).toHaveText("3");
  });

  test("si falla la conexión conserva lo mostrado, avisa y reintenta con esperas crecientes; al volver sigue solo", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await pedirDescargaTodo(page, DESCARGABLE_LARGO);
    await avanzar(page, LATENCIA_MS);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(page.getByTestId("aviso-sin-conexion")).toHaveCount(0);

    await page.getByTestId("demo-fallo-red").check();
    await siguienteConsulta(page); // primera consulta sin respuesta
    await expect(page.getByTestId("aviso-sin-conexion")).toBeVisible();
    await expect(page.getByRole("alert").filter({ hasText: "No pudimos actualizar el estado" })).toBeVisible();
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola"); // lo último que se supo sigue en pantalla
    await expect(indicador(page)).toHaveAttribute("data-modo", "reintentando");
    await expect(indicador(page)).toContainText("reintento 1");
    await expect(page.getByTestId("consulta").first()).toHaveAttribute("data-resultado", "sin-conexion");

    // Esperas crecientes entre reintentos: 3 s, 6 s, 12 s.
    for (const [i, espera] of ESPERAS_REINTENTO_MS.slice(0, 3).entries()) {
      const antes = Number(await total(page).textContent());
      await avanzar(page, espera - 1);
      await expect(total(page)).toHaveText(String(antes));
      await avanzar(page, 1 + LATENCIA_MS);
      await expect(total(page)).toHaveText(String(antes + 1));
      await expect(indicador(page)).toContainText(`reintento ${i + 2}`);
    }

    // Vuelve la conexión: «Reintentar ahora» recupera el estado y todo vuelve a la normalidad.
    await page.getByTestId("demo-fallo-red").uncheck();
    await page.getByTestId("btn-reintentar-ahora").click();
    await avanzar(page, LATENCIA_MS);
    await expect(page.getByTestId("aviso-sin-conexion")).toHaveCount(0);
    await expect(indicador(page)).toHaveAttribute("data-modo", "espera");
    await expect(page.getByTestId("consulta").first()).toHaveAttribute("data-resultado", "200");
    const antes = Number(await total(page).textContent());
    await siguienteConsulta(page);
    await expect(total(page)).toHaveText(String(antes + 1));
  });

  test("si la primera consulta falla (aún no hay datos) muestra el error con «Reintentar ahora» y se recupera", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 7);
    await expect(page.getByTestId("descarga-cargando")).toBeVisible();

    await page.getByTestId("demo-fallo-red").check();
    await avanzar(page, LATENCIA_MS);
    await expect(page.getByTestId("descarga-error-carga")).toBeVisible();
    await expect(page.getByRole("alert")).toContainText("No pudimos consultar el estado de la descarga");
    await expect(page.getByTestId("error-carga-reintento")).toContainText("Intento 1 sin respuesta");
    await expect(page.getByTestId("descarga-progreso")).toHaveCount(0);

    await page.getByTestId("demo-fallo-red").uncheck();
    await page.getByTestId("btn-reintentar-ahora").click();
    await avanzar(page, LATENCIA_MS);
    await expect(page.getByTestId("descarga-error-carga")).toHaveCount(0);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(page.getByTestId("aviso-correo")).toContainText(CORREO_NOTIFICACION);
  });

  test("«Reiniciar simulación» devuelve una descarga terminada a «En cola» y el polling se vuelve a activar", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 7);
    await avanzar(page, LATENCIA_MS);

    // La terminamos a mano: se detiene el polling.
    await page.getByTestId("demo-estado-listo").click();
    await avanzar(page, LATENCIA_MS);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "listo");
    await expect(indicador(page)).toHaveAttribute("data-modo", "detenido");

    await page.getByTestId("demo-reiniciar-simulacion").click();
    await avanzar(page, LATENCIA_MS);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(indicador(page)).toHaveAttribute("data-modo", "espera");
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");
    const antes = Number(await total(page).textContent());
    await siguienteConsulta(page);
    await expect(total(page)).toHaveText(String(antes + 1));
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 3 · Estados terminados y casos especiales (con los botones de demostración)
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Seguimiento de la descarga · estados", () => {
  test("lista: nombre, registros y tamaño, vigencia, descarga y el correo al que se avisó", async ({ page }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 3);
    await page.getByTestId("demo-estado-listo").click();

    await expect(estadoDe(page)).toHaveAttribute("data-estado", "listo");
    await expect(page.getByRole("heading", { name: "Tu archivo está listo" })).toBeVisible();
    await expect(page.getByTestId("estado-trabajo")).toHaveText("Listo");
    await expect(page.getByTestId("listo-archivo")).toHaveText(await page.getByTestId("progreso-archivo").innerText());
    await expect(page.getByTestId("listo-detalle")).toContainText("registros");
    await expect(page.getByTestId("listo-detalle")).toHaveText(/^CSV · [\d.]+ registros · [\d,]+ (KB|MB)$/);
    await expect(page.getByText(`El archivo estará disponible hasta el ${fmtFecha("2026-12-23")} (${VIGENCIA_DIAS} días).`)).toBeVisible();
    await expect(page.getByTestId("progreso-vigencia")).toContainText("23/12/2026");
    await expect(page.getByTestId("progreso-fin")).not.toHaveText("—");
    await expect(page.getByTestId("aviso-correo")).toHaveAttribute("data-situacion", "enviado");
    await expect(page.getByTestId("correo-notificacion")).toHaveText(CORREO_NOTIFICACION);
    await expect(page.getByTestId("aviso-datos-personales")).toContainText("datos personales y sensibles");
    await expect(page.locator('[data-paso="listo"]')).toHaveAttribute("aria-current", "step");
    await expect(page.locator('[data-situacion="hecho"]')).toHaveCount(4);
    await expect(page.getByTestId("btn-descargar-archivo")).toBeEnabled();
    expect(new URL(page.url()).search).toBe("");
    expect(page.url()).toContain(id);

    await expect(page.getByTestId("descarga-simulada")).toHaveCount(0);
    await page.getByTestId("btn-descargar-archivo").click();
    await expect(page.getByTestId("descarga-simulada")).toBeVisible();
  });

  test("en ejecución fijada a mano: barra al 40 %, pasos y aviso de correo; en cola: barra indeterminada", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 3);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(page.locator('[data-paso="en_cola"]')).toHaveAttribute("aria-current", "step");
    await expect(page.locator('[data-paso="solicitada"]')).toHaveAttribute("data-situacion", "hecho");
    await expect(page.locator('[data-paso="listo"]')).toHaveAttribute("data-situacion", "pendiente");

    await page.getByTestId("demo-estado-en_ejecucion").click();
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_ejecucion");
    await expect(page.getByTestId("avance-porcentaje")).toHaveText("40 %");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    await expect(page.locator('[data-paso="en_ejecucion"]')).toHaveAttribute("aria-current", "step");
    await expect(page.locator('[data-paso="en_cola"]')).toHaveAttribute("data-situacion", "hecho");
    await expect(page.getByTestId("progreso-inicio")).not.toHaveText("Aún no empieza");
    await expect(page.getByTestId("aviso-correo")).toContainText(CORREO_NOTIFICACION);

    await page.getByTestId("demo-estado-en_cola").click();
    await expect(page.getByTestId("barra-avance")).toHaveAttribute("data-modo", "indeterminado");
    await expect(page.getByTestId("progreso-inicio")).toHaveText(/Aún no empieza|\d{2}\/\d{2}\/\d{4}/);
  });

  test("al reabrir una descarga terminada desde la demostración, el polling se reactiva", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 3);
    await page.getByTestId("demo-estado-listo").click();
    await expect(indicador(page)).toHaveAttribute("data-modo", "detenido");
    await page.getByTestId("demo-estado-en_ejecucion").click();
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_ejecucion");
    await expect(indicador(page)).not.toHaveAttribute("data-modo", "detenido");
    await expect(indicador(page)).toContainText(/Se actualiza solo cada 3 s|Consultando/);
  });

  test("fallida: mensaje claro sin detalle técnico, sin aviso de correo y «Ejecutar de nuevo» crea otra descarga", async ({ page }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 3);
    await page.getByTestId("demo-estado-fallido").click();

    await expect(estadoDe(page)).toHaveAttribute("data-estado", "fallido");
    await expect(page.getByRole("heading", { name: "No se pudo generar el archivo" })).toBeVisible();
    await expect(page.getByTestId("estado-trabajo")).toHaveText("Fallido");
    await expect(page.locator('[data-paso="en_ejecucion"]')).toHaveAttribute("data-situacion", "error");
    await expect(page.getByTestId("aviso-correo")).toHaveCount(0);
    await expect(page.getByTestId("barra-avance")).toHaveCount(0);
    await expect(page.getByTestId("indicador-sondeo")).toHaveAttribute("data-modo", "detenido");
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");

    await page.getByTestId("btn-ejecutar-de-nuevo").click();
    await expect(page).toHaveURL(UUID);
    const nuevo = idDeLaUrl(page);
    expect(nuevo).not.toBe(id);
    await expect(estadoDe(page)).toHaveAttribute("data-trabajo", nuevo);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await expect(page.getByTestId("progreso-descargable")).toHaveText(descargable(3).nombre);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");

    // La fallida sigue en «Mis descargas», junto con la nueva.
    await page.getByTestId("tab-mis-descargas").click();
    await expect(page.getByTestId("fila-trabajo")).toHaveCount(2);
    await expect(page.locator(`[data-trabajo="${id}"]`).getByTestId("estado-trabajo")).toHaveText("Fallido");
  });

  test("expirada: «El archivo ya no está disponible» y se puede ejecutar de nuevo con los mismos filtros", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 3);
    const filtros = await page.getByTestId("progreso-filtros").innerText();
    await page.getByTestId("demo-estado-listo").click();
    await page.getByTestId("demo-estado-expirado").click();

    await expect(estadoDe(page)).toHaveAttribute("data-estado", "expirado");
    await expect(page.getByRole("heading", { name: "El archivo ya no está disponible" })).toBeVisible();
    await expect(page.getByTestId("estado-trabajo")).toHaveText("Expirado");
    await expect(page.getByTestId("btn-descargar-archivo")).toHaveCount(0);
    await expect(page.getByTestId("pasos-descarga")).toHaveCount(0);
    await expect(page.getByTestId("progreso-vigencia")).toContainText("Venció el 23/12/2026");

    await page.getByTestId("btn-ejecutar-de-nuevo").click();
    await expect(page).toHaveURL(UUID);
    await expect(page.getByTestId("progreso-filtros")).toHaveText(filtros);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
  });

  test("«Ejecutar de nuevo» respeta el máximo de descargas en progreso", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 3);
    await page.getByTestId("demo-estado-fallido").click();
    await expect(page.getByTestId("btn-ejecutar-de-nuevo")).toBeEnabled();
    await expect(page.getByTestId("reintento-sin-cupo")).toHaveCount(0);

    await fijarEnProgreso(page, MAX_EN_PROGRESO);
    await expect(page.getByTestId("btn-ejecutar-de-nuevo")).toBeDisabled();
    await expect(page.getByTestId("reintento-sin-cupo")).toContainText(`Ya tienes ${MAX_EN_PROGRESO} descargas en progreso`);

    await fijarEnProgreso(page, MAX_EN_PROGRESO - 1);
    await expect(page.getByTestId("btn-ejecutar-de-nuevo")).toBeEnabled();
    await expect(page.getByTestId("reintento-sin-cupo")).toHaveCount(0);
  });

  test("el detalle de la solicitud conserva descargable, filtros, registros, archivo, fechas e identificador", async ({ page }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 7);
    await expect(page.getByTestId("progreso-descargable")).toHaveText(descargable(7).nombre);
    await expect(page.getByTestId("progreso-filtros")).toContainText("Todos los registros del descargable");
    await expect(page.getByTestId("progreso-registros")).toContainText(`≈ ${fmtNum(esperadoTodo(7))}`);
    await expect(page.getByTestId("progreso-archivo")).toHaveText(new RegExp(`^${descargable(7).archivo}_20261218_\\d{6}\\.csv$`));
    await expect(page.getByTestId("progreso-solicitada")).toContainText(fmtFecha(HOY));
    await expect(page.getByTestId("progreso-inicio")).toHaveText("Aún no empieza");
    await expect(page.getByTestId("progreso-fin")).toHaveText("—");
    await expect(page.getByTestId("progreso-id")).toContainText(id);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 4 · Modo de avance (opciones de demostración)
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Seguimiento de la descarga · modo de avance", () => {
  test("el modo «Manual» deja la descarga quieta y el «Automático» la hace avanzar sola (solo a las nuevas)", async ({ page }) => {
    await relojDetenido(page);
    await abrirDescargas(page);
    await abrirDemo(page);
    await expect(page.getByTestId("demo-sim-manual")).toBeChecked(); // lo fija la prueba (por defecto es «Automático»)

    await pedirDescargaTodo(page, 7);
    await avanzar(page, LATENCIA_MS);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola");
    await avanzar(page, 60_000);
    await siguienteConsulta(page);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_cola"); // quieta, aunque pase el tiempo

    // Cambiar a «Automático» no toca a la que ya existe, pero sí a las siguientes.
    await abrirDemo(page);
    await page.locator("label", { has: page.getByTestId("demo-sim-auto") }).click();
    await expect(page.getByTestId("demo-sim-auto")).toBeChecked();
    await page.getByTestId("demo-estado-listo").click();
    await avanzar(page, LATENCIA_MS);
    await page.getByTestId("tab-nueva").click();
    await pedirDescargaTodo(page, 4);
    await avanzar(page, LATENCIA_MS);
    await avanzar(page, COLA_MS + 1000);
    await siguienteConsulta(page);
    await expect(estadoDe(page)).toHaveAttribute("data-estado", "en_ejecucion");
  });
});
