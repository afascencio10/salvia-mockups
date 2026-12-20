// Ayudantes compartidos por las pruebas de la pantalla «Descargas».
// Los datos esperados salen del mismo módulo que usa la pantalla (src/data/descargasData.js), que se genera
// a partir de la especificación; las cifras esperadas se calculan aquí de forma independiente de la pantalla.
import { test as base, expect } from "@playwright/test";
import {
  DEPARTAMENTOS,
  DESCARGABLES,
  FILTROS,
  FORMULARIOS_PSICOSOCIALES,
  HOY_DEMO,
  MAX_EN_PROGRESO,
  UMBRAL_ARCHIVO_GRANDE,
} from "../src/data/descargasData.js";

export { expect, MAX_EN_PROGRESO, UMBRAL_ARCHIVO_GRANDE };

export const HOY = HOY_DEMO;

// `test` de estas pruebas: además de lo suyo, falla si la pantalla escribe errores o advertencias en la consola
// del navegador (por ejemplo, advertencias de React) o lanza una excepción no controlada.
//
// Avance de las descargas nuevas: por defecto «manual» (la descarga se queda quieta y solo cambia con los botones de
// demostración) para que estas pruebas no dependan del reloj. Las pruebas del polling usan
// `test.use({ modoSimulacion: "auto" })` y adelantan el reloj del navegador con `page.clock`.
export const CLAVE_MODO_SIMULACION = "salvia-descargas-simulacion";

// Historial: la pantalla arranca con un historial de ejemplo en «Mis descargas» (src/data/descargasHistorialDemo.js)
// cuando no hay nada guardado. Por defecto estas pruebas parten de una lista vacía, para que cada una controle lo que
// hay en ella; las que prueban el historial usan `test.use({ historialDemo: true })`.
// Esta clave debe ser igual a la de src/components/descargas/descargasTrabajos.js (no se importa de allí porque ese
// módulo usa rutas sin extensión, que Node no resuelve).
export const CLAVE_TRABAJOS = "salvia-descargas-mockup-v2";

export const test = base.extend({
  historialDemo: [false, { option: true }],
  fijarHistorial: [
    async ({ context, historialDemo }, use) => {
      await context.addInitScript(
        ([clave, conHistorial]) => {
          try {
            if (!conHistorial && localStorage.getItem(clave) === null) localStorage.setItem(clave, JSON.stringify({ trabajos: [] }));
          } catch {
            /* sin almacenamiento */
          }
        },
        [CLAVE_TRABAJOS, historialDemo],
      );
      await use();
    },
    { auto: true },
  ],
  modoSimulacion: ["manual", { option: true }],
  fijarModoSimulacion: [
    async ({ context, modoSimulacion }, use) => {
      await context.addInitScript(
        ([clave, modo]) => {
          try {
            if (localStorage.getItem(clave) === null) localStorage.setItem(clave, modo);
          } catch {
            /* sin almacenamiento */
          }
        },
        [CLAVE_MODO_SIMULACION, modoSimulacion],
      );
      await use();
    },
    { auto: true },
  ],
  consola: [
    async ({ page }, use) => {
      const problemas = [];
      page.on("console", (m) => {
        if (["error", "warning"].includes(m.type())) problemas.push(`${m.type()}: ${m.text()}`);
      });
      page.on("pageerror", (e) => problemas.push(`excepción: ${e.message}`));
      await use(problemas);
      expect(problemas, "errores o advertencias en la consola del navegador").toEqual([]);
    },
    { auto: true },
  ],
});

export const fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const fmtFecha = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

export const descargable = (id) => DESCARGABLES.find((d) => d.id === id);
export const filtrosDe = (id) => FILTROS[id];
export const idRango = (id) => FILTROS[id].find((f) => f.control === "rango" && f.obligatorio).id;

// Texto sin tildes y en minúsculas (misma regla de búsqueda que la pantalla).
export const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Tipo de formulario con el que se prueba el descargable 8 (el primero de la lista).
export const FORMULARIO_BASE = FORMULARIOS_PSICOSOCIALES[0];

// Registros sobre los que se calculan las proporciones: el total del descargable (en el 8, los del formulario).
export const baseDe = (id) => (id === 8 ? FORMULARIO_BASE.registros : descargable(id).total);

// Registros esperados al elegir opciones que suman `conteo` registros (rango completo, casillas marcadas).
export function esperadoPorConteo(id, conteo) {
  const n = baseDe(id) * Math.min(1, conteo / descargable(id).total);
  return n <= 0 ? 0 : Math.max(1, Math.round(n));
}

// Registros esperados con «Descargar todo»: todo el descargable, sin rango ni filtros; en el 8, los del tipo de
// formulario elegido; en el 3 y el 6, sin borradores / datos de prueba salvo que se haya marcado su casilla.
export function esperadoTodo(id, { casilla = false } = {}) {
  const d = descargable(id);
  if (id === 8) return FORMULARIO_BASE.registros;
  if (d.casilla && !casilla) return d.total - d.casilla.registros;
  return d.total;
}

const TOTAL_DEP = DEPARTAMENTOS.reduce((s, d) => s + d.casos, 0);
export function esperadoPorCasosGeo(id, casos) {
  const n = (baseDe(id) * casos) / TOTAL_DEP;
  return n <= 0 ? 0 : Math.max(1, Math.round(n));
}

// ── Navegación ────────────────────────────────────────────────────────────────
// Varios botones de opción (tarjetas de descargable, Sí/No/Todos, demostración) son una etiqueta con un
// <input type="radio"> oculto de 1 px solo para lectores de pantalla: se hace clic en la etiqueta visible,
// como lo haría una persona con el mouse, y se comprueba que el botón quedó marcado.
export async function marcarOpcion(page, testId) {
  await page.locator("label", { has: page.getByTestId(testId) }).click();
  await expect(page.getByTestId(testId)).toBeChecked();
}

export async function abrirDescargas(page) {
  await page.goto("/descargas");
  await expect(page.getByTestId("pantalla-descargas")).toBeVisible();
}

export async function elegirDescargable(page, id) {
  await marcarOpcion(page, `descargable-${id}`);
  await expect(page.getByTestId("bloque-filtros")).toHaveAttribute("data-descargable", String(id));
}

export async function elegirFormulario(page, formulario = FORMULARIO_BASE) {
  await page.getByTestId(`opt-D8-02-${formulario.valor}`).check();
  await expect(page.getByTestId("chip-D8-02")).toHaveCount(0); // el tipo de formulario no es un chip: es obligatorio
}

export async function fijarRango(page, idFiltro, desde, hasta) {
  await page.getByTestId(`desde-${idFiltro}`).fill(desde);
  await page.getByTestId(`hasta-${idFiltro}`).fill(hasta);
}

// Deja el descargable listo para contar: rango que cubre todos los datos, casillas marcadas y, en el 8, un formulario.
export async function prepararParaConteo(page, id) {
  const d = descargable(id);
  await fijarRango(page, idRango(id), d.rangoDatos[0], HOY);
  if (d.casilla) await page.getByTestId(`casilla-${d.casilla.clave}`).check();
  if (id === 8) await elegirFormulario(page);
}

export async function abrirYPreparar(page, id) {
  await abrirDescargas(page);
  await elegirDescargable(page, id);
  await prepararParaConteo(page, id);
}

export async function leerEstimado(page) {
  const texto = (await page.getByTestId("resumen-estimado").textContent()) || "";
  const digitos = texto.replace(/[^\d]/g, "");
  return digitos === "" ? null : Number(digitos);
}

export async function esperarEstimado(page, esperado) {
  await expect.poll(() => leerEstimado(page), { message: "registros esperados de la barra" }).toBe(esperado);
}

export async function abrirDemo(page) {
  const panel = page.getByTestId("panel-demo");
  if (!(await panel.isVisible())) await page.getByTestId("btn-opciones-demo").click();
  await expect(panel).toBeVisible();
}

export async function fijarEnProgreso(page, n) {
  await abrirDemo(page);
  await marcarOpcion(page, `demo-en-progreso-${n}`);
  await expect(page.getByTestId("contador-progreso")).toHaveAttribute("data-en-progreso", String(n));
}
