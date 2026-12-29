// Módulo de feminicidio (prototipo): recorrido de punta a punta.
// reporte → apertura → validación → asignación → llamada → registro lineal (13 secciones) → seguimiento → timeline,
// más los caminos alternos: devolver y corregir, intentos fallidos, cierre por falta de consentimiento, reasignar y reabrir.
//
// Cada test arranca con el localStorage vacío, así que el prototipo siembra sus datos de ejemplo
// (casos 1 a 11 y reportes 1 a 15 del año en curso). El siguiente reporte es el 16 y el siguiente caso el 12.
// Para ver capturas de cada paso: FEM_SHOTS=/ruta/a/una/carpeta npx playwright test playwright/feminicidio-flujo.spec.js

import { test, expect } from "@playwright/test";

const BASE = "/feminicidio";
const SHOTS = process.env.FEM_SHOTS;

// Los códigos llevan el año del reloj (REP-AAAA-NNNN, FEM-AAAA-NNNN), tanto en los datos de ejemplo como en los nuevos.
const ANIO = new Date().getFullYear();
const REP = (n) => `REP-${ANIO}-${String(n).padStart(4, "0")}`;
const FEM = (n) => `FEM-${ANIO}-${String(n).padStart(4, "0")}`;

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function captura(page, nombre) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${nombre}.png`, fullPage: true });
}

/** Cambia de rol (y, si se indica, de persona) con la barra del prototipo. */
async function actuarComo(page, rol, persona) {
  await page.getByRole("button", { name: rol, exact: true }).first().click();
  if (persona) {
    await page.locator("select").filter({ has: page.locator("option", { hasText: persona }) }).first().selectOption({ label: persona });
  }
}

/** Fila (o tarjeta) más interna que contiene el texto y el control indicado. */
const fila = (page, texto, control) => page.locator("div").filter({ hasText: texto }).filter({ has: control }).last();

/** Responde un campo por su id: lista (por etiqueta o posición), ficha o texto. */
async function responder(raiz, id, valor) {
  const c = raiz.locator(`[data-campo="${id}"]`);
  const lista = c.locator("select");
  if (await lista.count()) {
    await lista.selectOption(typeof valor === "number" ? { index: valor } : { label: valor });
    return;
  }
  if (await c.getByRole("radio").count()) {
    await c.getByRole("radio", { name: valor, exact: true }).click();
    return;
  }
  await c.locator("input, textarea").first().fill(valor);
}

/** Rellena un campo obligatorio vacío. Devuelve 1 si hizo un cambio. `fijo` fuerza un valor concreto. */
async function rellenar(c, fijo) {
  const etiqueta = ((await c.locator("label").first().innerText()) || "").toLowerCase();

  const lista = c.locator("select");
  if (await lista.count()) {
    if (await lista.isDisabled()) return 0;
    const actual = await lista.inputValue();
    if (fijo !== undefined) {
      if (actual === fijo) return 0;
      await lista.selectOption({ label: fijo });
      return 1;
    }
    if (actual) return 0;
    await lista.selectOption({ index: 1 });
    return 1;
  }

  const fichas = c.getByRole("radio");
  if (await fichas.count()) {
    const marcada = c.locator('[role="radio"][aria-checked="true"]');
    if (fijo !== undefined) {
      if ((await marcada.count()) && (await marcada.innerText()).trim() === fijo) return 0;
      await c.getByRole("radio", { name: fijo, exact: true }).click();
      return 1;
    }
    if (await marcada.count()) return 0;
    await fichas.first().click();
    return 1;
  }

  const multiples = c.locator("button[aria-pressed]");
  if (await multiples.count()) {
    if (await c.locator('button[aria-pressed="true"]').count()) return 0;
    await multiples.first().click();
    return 1;
  }

  const entrada = c.locator("input:not([disabled]), textarea:not([disabled])").first();
  if (await entrada.count()) {
    const tipo = (await entrada.getAttribute("type")) || "textarea";
    const actual = await entrada.inputValue();
    if (fijo !== undefined) {
      if (actual === fijo) return 0;
      await entrada.fill(fijo);
      return 1;
    }
    if (actual) return 0;
    const valor = tipo === "date" ? (etiqueta.includes("nacimiento") ? "1990-03-15" : "2026-11-20")
      : tipo === "time" ? "10:30"
      : tipo === "number" ? "2"
      : "Dato de prueba para este campo";
    await entrada.fill(valor);
    return 1;
  }
  return 0;
}

/**
 * Completa todo lo obligatorio que esté visible, repitiendo hasta que no aparezcan campos nuevos
 * (las respuestas abren preguntas condicionales). `fijos` fuerza respuestas concretas: { idCampo: "valor" }.
 */
async function completarObligatorios(page, fijos = {}) {
  for (let pasada = 0; pasada < 10; pasada++) {
    let cambios = 0;
    const campos = page.locator("[data-campo]");
    for (let i = 0; i < (await campos.count()); i++) {
      const c = campos.nth(i);
      const id = await c.getAttribute("data-campo");
      const obligatorio = (await c.locator('label span[title="Obligatorio"]').count()) > 0 || id in fijos;
      if (obligatorio) cambios += await rellenar(c, fijos[id]);
    }
    // Un bloque repetible vacío exige al menos un ítem cuando su compuerta dice que sí.
    if (await page.getByText(/^Todavía no hay/).count()) {
      await page.getByRole("button", { name: /^\+ / }).first().click();
      cambios++;
    }
    if (!cambios) return;
  }
  throw new Error("El formulario no se estabilizó después de 10 pasadas");
}

async function expandirTodo(page) {
  for (let i = 0; i < 60; i++) {
    const cerrado = page.locator('button[data-plegable][aria-expanded="false"]').first();
    if (!(await cerrado.count())) return;
    await cerrado.click();
  }
}

/** Abre una sección del registro por su código («0.1», «4.1.1»…) y entra en modo edición. */
async function abrirEdicion(page, codigo) {
  await page.getByRole("navigation", { name: "Secciones del registro" }).getByRole("button", { name: new RegExp(`^(?:\\S{1,2}\\s)?${esc(codigo)}\\s`) }).click(); // el nombre puede empezar con el ícono de estado
  await page.getByRole("button", { name: /^(Diligenciar|Editar) sección$/ }).click();
}

async function guardarSeccion(page) {
  await page.getByRole("button", { name: "Guardar sección", exact: true }).click();
  const guardada = page.getByRole("button", { name: "Editar sección", exact: true });
  const errores = page.locator("#errores-seccion");
  await expect(guardada.or(errores)).toBeVisible();
  if (await errores.count()) {
    const detalle = await page.locator('[role="alert"]').allInnerTexts();
    throw new Error(`No se pudo guardar la sección: ${await errores.innerText()} · ${detalle.join(" | ")}`);
  }
}

function vigilarErrores(page) {
  const errores = [];
  page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errores.push(`console: ${m.text()}`); });
  return errores;
}

async function iniciarLlamada(page, { fallida = false } = {}) {
  await page.getByRole("button", { name: "Iniciar llamada", exact: true }).click();
  const ventana = page.getByRole("dialog", { name: "Registrar llamada con la familia" });
  await expect(ventana).toBeVisible();
  if (fallida) {
    await ventana.getByRole("radiogroup", { name: "Resultado de la llamada" }).getByRole("radio").nth(1).click();
    await ventana.getByRole("button", { name: "Registrar intento sin éxito" }).click();
  } else {
    await ventana.getByRole("button", { name: "Iniciar llamada y activar edición" }).click();
  }
  await expect(ventana).toBeHidden();
}

test.describe("Módulo de feminicidio · recorrido completo", () => {
  test("del reporte al seguimiento, con toda la trazabilidad", async ({ page }) => {
    test.setTimeout(300_000);
    const errores = vigilarErrores(page);

    /* 1 · Reporte (Agente Integral) */
    await page.goto(`${BASE}/reportar`);
    await actuarComo(page, "Agente Integral");
    await responder(page, "rp_canal", 1);
    await responder(page, "rp_victima_nombre", "Rosa Elena Quintero Mora");
    await responder(page, "rp_victima_documento", "1098765432");
    await responder(page, "rp_fecha_hecho", "2026-12-20");
    await responder(page, "rp_departamento", "Boyacá");
    await responder(page, "rp_municipio", "Tunja");
    await responder(page, "rp_descripcion", "Un familiar avisó que la mujer fue asesinada por su expareja; hay dos menores a cargo de una tía.");
    await responder(page, "rp_ninos", "Sí");
    await responder(page, "rp_riesgo", "No");
    await captura(page, "01-reporte-lleno");
    await page.getByRole("button", { name: "Enviar reporte" }).click();
    const enviado = page.getByRole("heading", { name: /Reporte REP-\d{4}-\d{4} enviado/ });
    await expect(enviado).toBeVisible();
    const reporteId = (await enviado.innerText()).match(/REP-\d{4}-\d{4}/)[0];
    expect(reporteId).toBe(REP(16));
    await captura(page, "02-reporte-enviado");

    /* 2 · Apertura del caso (Agente Integral) */
    await page.getByRole("link", { name: "Ver los reportes" }).click();
    await fila(page, reporteId, page.getByText("Abrir caso", { exact: true })).getByText("Abrir caso", { exact: true }).click();
    await expect(page.getByRole("heading", { name: "Apertura del caso" })).toBeVisible();
    await expect(page.locator('[data-campo="ap_nombres"] input')).toHaveValue("Rosa Elena Quintero Mora"); // precarga desde el reporte
    await responder(page, "ap_tipo_documento", 1);
    await responder(page, "ap_contacto_nombre", "Esperanza Mora Díaz");
    await responder(page, "ap_contacto_parentesco", 1);
    await responder(page, "ap_contacto_telefono", "3105550199");
    await captura(page, "03-apertura-llena");
    await page.getByRole("button", { name: "Abrir caso y enviar a validación" }).click();
    const abierto = page.getByRole("heading", { name: /Caso FEM-\d{4}-\d{4} abierto/ });
    await expect(abierto).toBeVisible();
    const casoId = (await abierto.innerText()).match(/FEM-\d{4}-\d{4}/)[0];
    expect(casoId).toBe(FEM(12));
    await captura(page, "04-caso-abierto");

    /* 3 · Validación y asignación (Supervisión) */
    await actuarComo(page, "Supervisión");
    await page.goto(`${BASE}/casos`);
    await fila(page, casoId, page.getByRole("button", { name: "Validar", exact: true })).getByRole("button", { name: "Validar", exact: true }).click();
    const validar = page.getByRole("dialog", { name: `Validar ${casoId}` });
    await expect(validar).toBeVisible();
    await expect(validar.getByText("✕")).toHaveCount(0); // todos los datos mínimos cumplen
    await captura(page, "05-validar");
    await validar.getByRole("button", { name: "Validar y continuar a asignar" }).click();
    const asignar = page.getByRole("dialog");
    await expect(asignar).toBeVisible();
    await asignar.getByRole("radio", { name: /Daniela Herrera/ }).click();
    await captura(page, "06-asignar");
    await asignar.getByRole("button", { name: /^Asignar caso$/ }).click();
    await expect(asignar).toBeHidden();

    /* 4 · El agente ve el caso en su lista y toma la primera llamada */
    await actuarComo(page, "Agente de familiares", "Daniela Herrera");
    await page.goto(`${BASE}/mis-casos`);
    await expect(page.getByText("Asignado · sin contacto").first()).toBeVisible();
    await fila(page, casoId, page.getByText("Abrir caso", { exact: true })).getByText("Abrir caso", { exact: true }).click();
    await expect(page.getByRole("heading", { name: "Rosa Elena Quintero Mora" })).toBeVisible();
    await expect(page.getByText("Modo edición apagado")).toBeVisible();
    await iniciarLlamada(page);
    await expect(page.getByRole("status")).toContainText("Llamada");
    await captura(page, "07-llamada-iniciada");

    /* 5 · Registro lineal: las 13 secciones, con el consentimiento primero */
    await abrirEdicion(page, "0.1");
    await completarObligatorios(page);
    await guardarSeccion(page);
    await abrirEdicion(page, "0.2");
    await completarObligatorios(page, { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "Sí" });
    await guardarSeccion(page);
    await captura(page, "08-consentimiento-guardado");
    // El total declarado de huérfanas/os y de personas dependientes debe coincidir con los ítems registrados (uno cada una).
    const totales = { "3": { m3_total: "1" }, "4.2": { m4_2_total: "1" } };
    for (const codigo of ["1.1", "1.2", "2.1", "2.2", "2.3", "3", "4.1", "4.1.1", "4.2", "5.1", "5.2"]) {
      await abrirEdicion(page, codigo);
      await completarObligatorios(page, totales[codigo] || {});
      await captura(page, `09-seccion-${codigo}`);
      await guardarSeccion(page);
    }
    await expect(page.getByRole("tab", { name: /Registro del caso.*13\/13/ })).toBeVisible();
    await expect(page.getByText("En atención").first()).toBeVisible(); // el registro completo no cambia el estado: el seguimiento ya corría en paralelo (N-08)
    await captura(page, "10-registro-completo");

    /* 6 · Seguimiento recurrente dentro de la misma llamada */
    await page.getByRole("tab", { name: /^Contactos/ }).click();
    await expect(page.getByRole("heading", { name: "Llamada 1", exact: true })).toBeVisible(); // la llamada en curso ya es una card de la pestaña
    await page.getByRole("link", { name: "Registrar seguimiento" }).click(); // el acceso vive en la franja de la llamada en curso
    await expect(page.getByText("Módulo 1 de 7")).toBeVisible();
    for (let modulo = 1; modulo <= 7; modulo++) {
      await expandirTodo(page);
      await completarObligatorios(page, modulo === 7 ? { s7_concluye: "No" } : {});
      await captura(page, `11-seguimiento-modulo-${modulo}`);
      if (modulo < 7) await page.getByRole("button", { name: "Siguiente →" }).click();
    }
    await page.getByRole("button", { name: "Guardar y cerrar seguimiento" }).click();
    const cierre = page.getByRole("dialog", { name: "Cerrar el seguimiento" });
    await expect(cierre).toBeVisible();
    await cierre.getByRole("button", { name: "Cerrar seguimiento" }).click();
    await expect(page.getByRole("tab", { name: /^Contactos\s*1$/ })).toBeVisible(); // al volver del seguimiento se abre la pestaña Contactos
    await expect(page.getByText("Seguimiento 1 · ver")).toBeVisible(); // la card de la llamada resume el seguimiento que se hizo en ella
    await captura(page, "12-seguimiento-cerrado");

    /* 7 · Finalizar la llamada y revisar el timeline */
    await page.getByRole("button", { name: "Finalizar llamada", exact: true }).click();
    await page.getByRole("dialog").getByRole("textbox").first().fill("Se completó el registro inicial y el primer seguimiento.");
    await page.getByRole("dialog").getByRole("button", { name: "Finalizar llamada" }).click();
    await expect(page.getByText("Modo edición apagado")).toBeVisible();

    await page.getByRole("tab", { name: /^Timeline/ }).click();
    for (const texto of [
      new RegExp(`Reporte ${REP(16)} recibido`),
      /Caso abierto con los datos mínimos/,
      /Caso validado por la supervisión/,
      /Caso asignado a Daniela Herrera/,
      /Primer contacto/,
      /Registro del caso completo: 13 de 13/,
      /Seguimiento 1 registrado/,
      /Llamada 1 finalizada/,
    ]) {
      await expect(page.getByText(texto).first()).toBeVisible();
    }
    await captura(page, "13-timeline");

    expect(errores).toEqual([]);
  });
});

test.describe("Módulo de feminicidio · caminos alternos", () => {
  test("la supervisión devuelve la apertura y el Agente Integral la corrige", async ({ page }) => {
    const errores = vigilarErrores(page);
    const casoId = FEM(10); // pendiente de validación; comparte documento con el caso 11

    await page.goto(`${BASE}/casos`);
    await fila(page, casoId, page.getByRole("button", { name: "Validar", exact: true })).getByRole("button", { name: "Validar", exact: true }).click();
    const validar = page.getByRole("dialog", { name: `Validar ${casoId}` });
    await expect(validar.getByText("Hay otro caso con este documento")).toBeVisible();
    await validar.getByRole("button", { name: "Devolver", exact: true }).click();
    await expect(validar.getByRole("button", { name: "Devolver al Agente Integral" })).toBeDisabled(); // el comentario es obligatorio
    await validar.getByRole("textbox").fill(`Parece el mismo hecho que ${FEM(11)}: confirme con la familia y deje una sola apertura.`);
    await validar.getByRole("button", { name: "Devolver al Agente Integral" }).click();

    await page.getByRole("button", { name: /^Devueltos/ }).click();
    await expect(page.getByText(casoId).first()).toBeVisible();

    await actuarComo(page, "Agente Integral");
    await page.goto(`${BASE}/casos`);
    await page.getByRole("button", { name: /^Devueltos/ }).click();
    await fila(page, casoId, page.getByRole("button", { name: "Corregir apertura" })).getByRole("button", { name: "Corregir apertura" }).click();
    await expect(page.getByText(/mismo hecho/).first()).toBeVisible(); // ve el comentario de la supervisión
    await responder(page, "ap_observaciones", "Se confirmó con la familia: es un hecho distinto.");
    await page.getByRole("button", { name: "Reenviar a validación" }).click();
    await expect(page.getByRole("heading", { name: `Apertura de ${casoId} reenviada` })).toBeVisible();

    await actuarComo(page, "Supervisión");
    await page.goto(`${BASE}/casos`);
    await expect(page.getByText(casoId).first()).toBeVisible(); // vuelve a «Por validar»
    expect(errores).toEqual([]);
  });

  test("tres intentos fallidos sugieren otra vía; sin consentimiento el caso se cierra", async ({ page }) => {
    const errores = vigilarErrores(page);
    const casoId = FEM(7); // asignado a Daniela, con un intento fallido

    await page.goto(`${BASE}/mis-casos`);
    await actuarComo(page, "Agente de familiares", "Daniela Herrera");
    await page.goto(`${BASE}/casos/${casoId}`);
    await iniciarLlamada(page, { fallida: true });
    await iniciarLlamada(page, { fallida: true });
    await expect(page.getByText(/intento/i).first()).toBeVisible();
    await captura(page, "20-intentos-fallidos");

    await iniciarLlamada(page);
    await abrirEdicion(page, "0.2");
    await responder(page, "m0_2_leyo_consentimiento", "Sí");
    await responder(page, "m0_2_autoriza", "No");
    await page.getByRole("button", { name: "Guardar sección", exact: true }).click();
    const confirmar = page.getByRole("dialog");
    await expect(confirmar).toBeVisible();
    await captura(page, "21-confirmar-cierre");
    await confirmar.getByRole("button", { name: "Guardar y cerrar el caso" }).click();
    await expect(page.getByText("Cerrado sin consentimiento").first()).toBeVisible();

    // La supervisión puede reabrirlo (Q-07: por definir)
    await actuarComo(page, "Supervisión");
    await expect(page.getByRole("button", { name: "Reabrir caso" })).toBeVisible();
    expect(errores).toEqual([]);
  });

  test("el seguimiento y el registro avanzan en paralelo desde la primera llamada (N-08)", async ({ page }) => {
    const errores = vigilarErrores(page);
    const casoId = FEM(7); // asignado a Daniela, sin contacto efectivo todavía

    await page.goto(`${BASE}/mis-casos`);
    await actuarComo(page, "Agente de familiares", "Daniela Herrera");
    await page.goto(`${BASE}/casos/${casoId}`);
    const avance = page.getByLabel("Avance del registro y del seguimiento");
    await expect(avance).toContainText("0/13 secciones");
    await expect(avance).toContainText("0 realizado(s)");

    // Con la primera llamada efectiva el caso pasa a «En atención» y el seguimiento ya se puede registrar,
    // aunque no haya consentimiento ni una sola sección del registro.
    await iniciarLlamada(page);
    await expect(page.getByRole("status")).toContainText("registrar el seguimiento en esta misma llamada");
    await page.getByRole("link", { name: "Registrar seguimiento" }).first().click();
    await expect(page.getByText("Módulo 1 de 7")).toBeVisible();
    await expect(page.getByText("No puede editar este seguimiento ahora")).toHaveCount(0);
    for (let modulo = 1; modulo <= 7; modulo++) {
      await expandirTodo(page);
      await completarObligatorios(page, modulo === 7 ? { s7_concluye: "No" } : {});
      if (modulo < 7) await page.getByRole("button", { name: "Siguiente →" }).click();
    }
    await page.getByRole("button", { name: "Guardar y cerrar seguimiento" }).click();
    await page.getByRole("dialog", { name: "Cerrar el seguimiento" }).getByRole("button", { name: "Cerrar seguimiento" }).click();
    await expect(page.getByRole("tab", { name: /^Contactos\s*2$/ })).toBeVisible(); // el caso ya tenía un intento sin éxito; con esta llamada son 2 contactos
    await expect(avance).toContainText("1 realizado(s)");
    await expect(avance).toContainText("0/13 secciones");
    await captura(page, "30-seguimiento-sin-registro");

    // Precedencia: hasta que 0.2 diga «Sí» solo se habilitan 0.1 y 0.2; el resto de secciones espera el consentimiento.
    await page.getByRole("tab", { name: /^Registro del caso/ }).click();
    await page.getByRole("navigation", { name: "Secciones del registro" }).getByRole("button", { name: /1\.2\s/ }).click();
    await expect(page.getByText("Sección bloqueada")).toBeVisible();
    await abrirEdicion(page, "0.1");
    await completarObligatorios(page);
    await guardarSeccion(page);
    await abrirEdicion(page, "0.2");
    await completarObligatorios(page, { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "Sí" });
    await guardarSeccion(page);
    // Con el consentimiento las demás secciones se habilitan y se pueden llenar en cualquier orden (aquí 2.1 antes que 1.1)
    await abrirEdicion(page, "2.1");
    await completarObligatorios(page);
    await guardarSeccion(page);
    await expect(avance).toContainText("3/13 secciones");
    await expect(avance).toContainText("1 realizado(s)");
    await captura(page, "31-registro-y-seguimiento-en-paralelo");

    // Cada avance queda en el timeline, en la misma llamada
    await page.getByRole("button", { name: "Finalizar llamada", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Finalizar llamada" }).click();
    await page.getByRole("tab", { name: /^Timeline/ }).click();
    for (const texto of [/Seguimiento 1 registrado/, /Sección guardada: 0\.2/, /Sección guardada: 2\.1/, /Llamada \d+ finalizada/]) {
      await expect(page.getByText(texto).first()).toBeVisible();
    }
    expect(errores).toEqual([]);
  });

  test("la pestaña Contactos lista las llamadas de la más antigua a la más reciente y permite programar contactos a futuro", async ({ page }) => {
    const errores = vigilarErrores(page);
    const enDias = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    await page.goto(`${BASE}/casos`);
    await actuarComo(page, "Agente de familiares", "Marcela Ospina");
    await page.goto(`${BASE}/casos/${FEM(5)}`);
    await page.getByRole("tab", { name: /^Contactos/ }).click();

    // Cards en vertical, de la más antigua a la más reciente; lo programado a futuro queda al final.
    const titulos = page.locator("[data-tipo] h3");
    await expect(titulos).toHaveText(["Llamada 1", "Llamada 2", "Llamada 3", "Llamada 4", "Contacto programado"]);
    await expect(page.getByText("Cumplió el contacto programado para el")).toBeVisible(); // la llamada 4 cumplió el contacto que se había programado
    await expect(page.getByText(/Seguimiento 1 · ver/)).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0); // ya no es una tabla
    await captura(page, "40-contactos");

    // «Llamadas» ya no es una vista del timeline
    await page.getByRole("tab", { name: /^Timeline/ }).click();
    await expect(page.getByRole("group", { name: "Vista del timeline" })).toHaveCount(0); // el Timeline es solo la línea de tiempo
    await expect(page.getByRole("button", { name: /^Llamadas/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Validación y asignaciones/ })).toHaveCount(0);

    // Programar, reprogramar y cancelar un contacto
    await page.getByRole("tab", { name: /^Contactos/ }).click();
    await page.getByRole("button", { name: "Programar contacto", exact: true }).click();
    const modal = page.getByRole("dialog", { name: "Programar un contacto" });
    await expect(modal.getByRole("button", { name: "Programar contacto" })).toBeDisabled(); // sin fecha no se puede programar
    await modal.getByLabel("Fecha").fill(enDias(9));
    await modal.getByLabel("Hora (opcional)").fill("09:30");
    await modal.getByLabel("Para qué es el contacto (opcional)").fill("Preguntar por la audiencia y completar la sección 2.3.");
    await modal.getByRole("button", { name: "Programar contacto" }).click();
    await expect(modal).toBeHidden();
    await expect(titulos).toHaveText(["Llamada 1", "Llamada 2", "Llamada 3", "Llamada 4", "Contacto programado", "Contacto programado"]);
    const nuevo = page.locator('[data-tipo="contacto"]').last();
    await expect(nuevo).toContainText("Preguntar por la audiencia");
    await expect(nuevo).toContainText("09:30");

    await nuevo.getByRole("button", { name: "Reprogramar" }).click();
    const reprogramar = page.getByRole("dialog", { name: "Reprogramar el contacto" });
    await reprogramar.getByLabel("Fecha").fill(enDias(12));
    await reprogramar.getByRole("button", { name: "Guardar el nuevo horario" }).click();
    await expect(page.locator('[data-tipo="contacto"]').last()).toContainText("reprogramado 1 vez/veces");

    await page.locator('[data-tipo="contacto"]').last().getByRole("button", { name: "Cancelar contacto" }).click();
    const cancelar = page.getByRole("dialog", { name: "Cancelar el contacto" });
    await expect(cancelar.getByRole("button", { name: "Cancelar contacto" })).toBeDisabled(); // el motivo es obligatorio
    await cancelar.getByRole("textbox").fill("La familia pidió esperar a la audiencia.");
    await cancelar.getByRole("button", { name: "Cancelar contacto" }).click();
    const cancelado = page.locator('[data-tipo="contacto"][data-estado="cancelado"]');
    await expect(cancelado).toHaveCount(1);
    await expect(cancelado).toContainText("La familia pidió esperar a la audiencia.");
    await captura(page, "41-contacto-cancelado");

    // Los tres movimientos quedan en el timeline
    await page.getByRole("tab", { name: /^Timeline/ }).click();
    await expect(page.getByText(/Contacto programado para el/).first()).toBeVisible();
    await expect(page.getByText(/Contacto reprogramado:/).first()).toBeVisible();
    await expect(page.getByText(/cancelado$/).first()).toBeVisible();

    // La supervisión ve los contactos pero no los programa; un contacto vencido se distingue
    await actuarComo(page, "Supervisión");
    await page.goto(`${BASE}/casos/${FEM(3)}?tab=contactos`);
    await expect(page.getByRole("button", { name: "Programar contacto", exact: true })).toBeDisabled();
    await expect(page.locator('[data-tipo="contacto"][data-estado="programado"]')).toContainText("Vencido hace 5 día(s)");
    expect(errores).toEqual([]);
  });

  test("la pestaña Tareas muestra las gestiones como tareas pendientes y completadas", async ({ page }) => {
    const errores = vigilarErrores(page);
    await page.goto(`${BASE}/casos`);
    await actuarComo(page, "Agente de familiares", "Daniela Herrera");
    await page.goto(`${BASE}/casos/${FEM(1)}?tab=gestiones`); // el nombre anterior de la pestaña sigue funcionando

    await expect(page.getByRole("tab", { name: /^Tareas\s*4$/, selected: true })).toBeVisible(); // 4 tareas pendientes
    await expect(page.getByRole("tab", { name: /^Gestiones/ })).toHaveCount(0);
    await expect(page.getByText(/^Pendientes\s*\(4\)$/)).toBeVisible();
    await expect(page.getByText(/^Completadas\s*\(3\)$/)).toBeVisible();

    // Pendientes: la barrera en gestión y los momentos de la acción simbólica; completadas: barrera superada y medidas entregadas
    const pendientes = page.locator('[data-completada="false"]');
    await expect(pendientes).toHaveCount(4);
    await expect(pendientes.first()).toContainText("En gestión");
    await expect(pendientes.filter({ hasText: "Acción simbólica" })).toHaveCount(3);
    await expect(page.locator('[data-completada="true"]')).toHaveCount(3);
    await expect(page.locator('[data-completada="true"][data-tarea="me"]')).toHaveCount(2);

    // «Gestionar» lleva al seguimiento, pero solo con una llamada en curso
    await expect(pendientes.first().getByRole("link", { name: "Gestionar" })).toHaveAttribute("aria-disabled", "true");
    await expect(page.locator('[data-completada="true"]').first().getByRole("link", { name: "Gestionar" })).toHaveCount(0);

    // El detalle de cada tarea se despliega
    await pendientes.first().getByRole("button", { name: "Ver el detalle" }).click();
    await expect(pendientes.first()).toContainText("Estado de la barrera");
    await captura(page, "42-tareas");

    // La ruta de atención sigue disponible al final, junto con la validación de la supervisión y las asignaciones
    await expect(page.getByText("Ruta de atención institucional")).toBeVisible();
    await expect(page.getByText("Validación de la supervisión", { exact: true })).toBeVisible();
    await expect(page.getByText("Validado", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Agentes de familiares asignados", { exact: true })).toBeVisible();
    await expect(page.getByText("Agente actual", { exact: true })).toBeVisible();

    // Un caso sin tareas lo dice y conserva la ruta
    await page.goto(`${BASE}/casos/${FEM(5)}?tab=tareas`);
    await expect(page.getByText(/Todavía no hay tareas/)).toBeVisible();
    await expect(page.getByText("Ruta de atención institucional")).toBeVisible();
    expect(errores).toEqual([]);
  });

  test("la pestaña Timeline muestra los eventos como cards con punto de color, de la más antigua a la más reciente", async ({ page }) => {
    const errores = vigilarErrores(page);
    await page.goto(`${BASE}/casos`);
    await actuarComo(page, "Agente de familiares", "Daniela Herrera");
    await page.goto(`${BASE}/casos/${FEM(1)}?tab=trazabilidad`); // el nombre anterior de la pestaña sigue funcionando

    await expect(page.getByRole("tab", { name: /^Timeline\s*\d+$/, selected: true })).toBeVisible();
    await expect(page.getByRole("tab", { name: /^Trazabilidad/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Validación y asignaciones/ })).toHaveCount(0);

    // Una card por evento (los cambios de gestión de un mismo seguimiento se juntan en una), en orden cronológico ascendente
    const filas = page.locator("li[data-evento]");
    expect(await filas.count()).toBeGreaterThan(20);
    const marcas = await filas.evaluateAll((els) => els.map((el) => el.getAttribute("data-ts")));
    expect(marcas).toEqual([...marcas].sort());
    await expect(filas.first()).toContainText("Entrada");
    await expect(filas.first()).toContainText("👤");

    // Cada card lleva la etiqueta del tipo, la fecha y quién lo hizo
    const llamada = filas.filter({ has: page.locator('span:text-is("Llamadas")') }).first();
    await expect(llamada).toContainText(/\d{2}\/\d{2}\/\d{4} · /);
    await expect(llamada).toContainText("Daniela Herrera");

    // El orden se puede invertir y los filtros siguen funcionando
    await page.getByRole("button", { name: "↑ Más antiguos primero" }).click();
    const invertidas = await filas.evaluateAll((els) => els.map((el) => el.getAttribute("data-ts")));
    expect(invertidas).toEqual([...invertidas].sort().reverse());
    await page.getByRole("button", { name: /^Registro \d+$/ }).click();
    expect(await filas.count()).toBeGreaterThan(0);
    await expect(filas.filter({ hasNot: page.locator('span:text-is("Registro")') })).toHaveCount(0);
    await captura(page, "43-timeline");
    await page.getByRole("button", { name: /^Todo/ }).click();

    // Agregar una nota la deja en el timeline
    await page.getByLabel("Agregar una nota al timeline").fill("Nota de prueba del timeline");
    await page.getByRole("button", { name: "Agregar nota" }).click();
    await expect(page.getByText("Nota de prueba del timeline")).toBeVisible();
    expect(errores).toEqual([]);
  });

  test("la supervisión reasigna con motivo, reabre y asigna varios casos a la vez", async ({ page }) => {
    const errores = vigilarErrores(page);
    await page.goto(`${BASE}/casos`);

    // Reasignar un caso en atención
    await page.getByRole("button", { name: /^En atención/ }).click();
    await fila(page, FEM(3), page.getByRole("button", { name: "Reasignar", exact: true })).getByRole("button", { name: "Reasignar", exact: true }).click();
    const reasignar = page.getByRole("dialog");
    await expect(reasignar).toBeVisible();
    await expect(reasignar.getByRole("button", { name: "Reasignar", exact: true })).toBeDisabled(); // el motivo es obligatorio
    await reasignar.getByRole("textbox").fill("Redistribución de carga entre agentes.");
    await reasignar.getByRole("button", { name: "Reasignar", exact: true }).click();
    await expect(reasignar).toBeHidden();

    // Reabrir un caso cerrado
    await page.getByRole("button", { name: /^Cerrados/ }).click();
    await fila(page, FEM(4), page.getByRole("button", { name: "Reabrir", exact: true })).getByRole("button", { name: "Reabrir", exact: true }).click();
    const reabrir = page.getByRole("dialog");
    await reabrir.getByRole("textbox").fill("La familia volvió a comunicarse y autoriza el registro.");
    await reabrir.getByRole("button", { name: "Reabrir caso" }).click();
    await expect(reabrir).toBeHidden();

    // Ambos movimientos quedan en el timeline de cada caso
    await page.goto(`${BASE}/casos/${FEM(3)}?tab=timeline`);
    await expect(page.getByText(/Caso reasignado:/).first()).toBeVisible();
    await expect(page.getByText("Redistribución de carga entre agentes.").first()).toBeVisible();
    await page.goto(`${BASE}/casos/${FEM(4)}?tab=timeline`);
    await expect(page.getByText("Caso reabierto por la supervisión").first()).toBeVisible();
    await page.goto(`${BASE}/casos`);

    // Asignación masiva
    await page.getByRole("button", { name: /^Por asignar/ }).click();
    await page.getByRole("checkbox").nth(1).check();
    await page.getByRole("checkbox").nth(2).check();
    await page.getByRole("button", { name: "Asignar seleccionados" }).click();
    const masiva = page.getByRole("dialog");
    await expect(masiva).toBeVisible();
    await captura(page, "22-asignacion-masiva");
    await masiva.getByRole("button", { name: /^Asignar 2 casos$/ }).click();
    await expect(masiva).toBeHidden();
    await expect(page.getByText(FEM(8))).toHaveCount(0); // ya no están por asignar
    await expect(page.getByText(FEM(9))).toHaveCount(0);
    expect(errores).toEqual([]);
  });

  test("los cambios sobreviven a una recarga y «Restaurar datos de ejemplo» los borra", async ({ page }) => {
    await page.goto(`${BASE}/casos`);
    await actuarComo(page, "Agente Integral");
    await page.goto(`${BASE}/reportes`);
    await page.getByRole("button", { name: "Descartar" }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Descartar reporte" }).click();
    const descartados = await page.getByText("Descartado").count();
    await page.reload();
    expect(await page.getByText("Descartado").count()).toBe(descartados);

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Restaurar datos de ejemplo" }).click();
    await expect(page.getByRole("button", { name: "Descartar" }).first()).toBeVisible();
  });
});
