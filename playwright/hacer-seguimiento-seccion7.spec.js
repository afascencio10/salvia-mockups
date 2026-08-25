import { test, expect } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCREENSHOTS_DIR = path.join(__dirname, "screenshots");

const PREGUNTA_REPORTO =
  "¿Ha puesto en conocimiento de alguna entidad/institución los hechos de violencia reportados?";
const PREGUNTA_ACUERDO_ACTIVACION =
  "¿Está usted de acuerdo con que SALVIA realice la activación de la Ruta de Atención?";

// Navega: Detalle del caso → tab Seguimientos → Iniciar → avanza hasta la sección 7.
async function irASeccion7DelFormulario(page) {
  await page.goto("/casos/SAL-001");
  await expect(page.getByRole("heading", { name: "María González" })).toBeVisible();

  await page.getByRole("button", { name: /Seguimientos/ }).click();
  await page.getByRole("button", { name: "▶ Iniciar" }).first().click();

  await expect(page.getByRole("heading", { name: "Inicio de Seguimiento" })).toBeVisible();

  // El formulario no valida al avanzar, así que "Siguiente →" x6 llega a la sección 7
  // (Inicio → Valoración del Riesgo → Seguimiento de Caso → Seguimiento a Barreras Activas
  //  → Identificación de Barreras → Seguimiento a Entidades → Identificación de Entidades).
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Siguiente →" }).click();
  }

  await expect(page.getByRole("heading", { name: "Identificación de Entidades" })).toBeVisible();
}

// Los campos boolean se renderizan como <label>{texto}</label> seguido de un grupo
// de botones "Sí"/"No" dentro del mismo div contenedor.
async function responderBooleano(page, textoPregunta, valor) {
  const campo = page.locator("label", { hasText: textoPregunta }).locator("xpath=..");
  await campo.getByRole("button", { name: valor, exact: true }).click();
}

test.describe("Formulario de seguimiento — Sección 7: Identificación de Entidades", () => {
  test("captura la sección en su estado inicial y con ambos repeaters visibles", async ({ page }) => {
    await irASeccion7DelFormulario(page);

    // 1. Estado inicial: solo las 2 preguntas booleanas + Plan de Acción SALVIA, ambos repeaters ocultos.
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "01-seccion7-inicial.png"),
      fullPage: true,
    });

    // 2. Responder "Sí" a la primera pregunta revela el repeater "Entidades a las que ya acudió".
    await responderBooleano(page, PREGUNTA_REPORTO, "Sí");
    await expect(page.getByText("Entidades a las que ya acudió")).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "02-seccion7-repeater-entidades-acudidas.png"),
      fullPage: true,
    });

    // 3. Responder "Sí" a la pregunta de activación revela el repeater "Entidades para activación de ruta".
    await responderBooleano(page, PREGUNTA_ACUERDO_ACTIVACION, "Sí");
    await expect(page.getByText("Entidades para activación de ruta")).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "03-seccion7-ambos-repeaters.png"),
      fullPage: true,
    });
  });
});
