# E-02 · Cuando selecciona un descargable

> Paso 1 de la pantalla. Elegir un descargable reinicia todo lo que dependa del anterior y
> habilita el paso 2 con los filtros de ese descargable.
>
> - Prototipo: `elegirDescargable(id)` en `Descargas.jsx`; `valoresIniciales`, `casillasIniciales`
>   y `validar` en `descargasLogica.js`.
> - Servidor: el conteo lo calcula [E-15](flow-E15-cuando-recibe-la-solicitud-de-conteo.md).
> - Especificación: §3.1 (pasos 1 y 2), DEF-11 (rango por defecto), regla 7 de §8.1.
> - Antes: [E-01](flow-E01-cuando-carga-la-pantalla-descargas.md). Después:
>   [E-03](flow-E03-cuando-cambia-un-filtro-o-una-casilla.md) y
>   [E-04](flow-E04-cuando-presiona-descargar-o-descargar-todo.md).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando selecciona un descargable
   Tipo: User Interaction
   Función(es): elegirDescargable(id)                (prototipo: Descargas.jsx)
   Código: E-02
   Prerequisito: E-01 (catálogo cargado)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: la persona elige una de las 11 tarjetas (radio) del paso 1 «Elige el descargable».

INPUT: {
  id:        número de 1 a 11        → tarjeta elegida en el paso 1
  catálogo:  config, cupo y descargables → guardados en E-01
}

FRONTEND

PASO 1 — Guardar el descargable elegido
  dl = id
  // Si la persona vuelve a pulsar la tarjeta ya elegida, el radio no cambia y no hay evento.

PASO 2 — Reiniciar los filtros del descargable anterior
  valores = valoresIniciales(id)     // un valor por cada filtro del descargable, según su control:

    control            valor inicial
    ─────────────────  ───────────────────────────────────────────────────────────────
    rango obligatorio  { desde: hoy − 1 mes, hasta: hoy }       (último mes; DEF-11)
    rango opcional     { desde: "", hasta: "" }                 (sin límite)
    multi, busqueda    []                                       (sin restricción)
    unica              ""                                       (sin elegir)
    sino               "todos"
    cascada            { dep: "", muns: [] }

  // «hoy» es config.hoy, la fecha de Colombia del servidor (no la del navegador).
  casillas = { borradores: false, prueba: false }

PASO 3 — Cancelar lo que quedó pendiente del descargable anterior
  SI hay un conteo en vuelo (E-03, PASO 5):
    → Cancelarlo (AbortController) y descartar su respuesta cuando llegue.
  SI NO:
    → Nada que cancelar.

PASO 4 — Pintar el paso 2 «Aplica los filtros»
  • Cabecera del descargable: nombre, «1 fila por …» (filaPor) y «N registros».
  • Chips «Filtros activos»: ninguno (además del rango de fechas).
  • Grupo «Filtros obligatorios»: el rango de fechas (con el texto «Se filtra por la
    <fecha base> (hora de Colombia). Hay registros del <rangoDatos[0]> al <rangoDatos[1]>.»).
  • Grupo «Filtros recomendados»: el resto de los filtros del descargable, cada uno con su
    control; las listas muestran el texto en español y «(N)» registros por opción, y la
    opción «(Sin dato)» donde el campo puede venir vacío.
  SI el descargable es el 8 (Formularios psicosociales):
    → El filtro obligatorio «Tipo de formulario» (D8-02, selección única, cuatro opciones) va
      entre los obligatorios y empieza sin elegir.
  SI el descargable tiene casilla (3: «Incluir borradores»; 6: «Incluir datos de prueba»):
    → Mostrar el bloque «Registros que no salen por defecto» con la casilla desmarcada y
      cuántos registros excluye.
  SI NO:
    → Sin bloque de casillas.
  • Desplazar la vista al paso 2 (scroll suave).

PASO 5 — Validar
  errores = validar(dl, valores)           // misma validación que E-03, PASO 3
  erroresTodo = validarTodo(dl, valores)   // solo exige D8-02 en el descargable 8
  SI dl == 8 y D8-02 está vacío:
    → errores["D8-02"] = «Elige el tipo de formulario: es obligatorio y define el archivo.»
    → La barra de acciones muestra ese motivo y «Descargar» y «Descargar todo» quedan
      deshabilitados hasta elegir el formulario.
    → TERMINAR ejecución (no hay conteo que pedir)
  SI NO hay errores:
    → CONTINÚA FLUJO GENERAL

PASO 6 — Pedir el conteo con los valores iniciales
  POST /api/v1/descargas/conteo
  {
    "descargable": dl,            // el id elegido
    "todo":        false,
    "filtros":     valores,       // los iniciales del PASO 2, solo los activos
    "casillas":    casillas       // { borradores: false, prueba: false }
  }
  → Ver flujo: E-15 · Cuando recibe la solicitud de conteo
  → La barra muestra «Registros esperados con estos filtros ≈ N» con el resultado, el patrón
    del archivo «<base>_AAAAMMDD_HHMMSS.csv» · «Todo el país» · «incluye datos personales».
  → El manejo de la respuesta (0 registros, error, respuesta vieja) es el de E-03, PASO 5.

→ FIN EJECUCIÓN ✓
```

## Qué se construye y qué no

| Del prototipo | En la plataforma |
| :--- | :--- |
| `estimarRegistros(...)` calcula un número aproximado en el navegador | Se reemplaza por el conteo exacto de E-15. Se conserva el «≈» porque los datos pueden cambiar entre el conteo y la generación. |
| `HOY_DEMO = "2026-12-18"` como fecha fija | `config.hoy` del catálogo, fecha de Colombia del servidor. |
| Nota «Cifra de demostración» | No se construye. |

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Qué muestra «≈ N» mientras llega el conteo (se propone «Calculando…») y qué muestra si el conteo falla (se propone «No pudimos calcular los registros esperados; se contarán al confirmar»). No están en el prototipo. | PASO 6 |
| Si hay una descarga a medio configurar y la persona elige otro descargable, se pierde sin avisar (comportamiento del prototipo). Confirmar que no hace falta un aviso. | PASO 2 |
| El texto «Hay registros del … al …» necesita el mínimo y el máximo de la fecha base de cada descargable en el catálogo (`rangoDatos`); el servidor debe calcularlos y guardarlos en caché. | PASO 4 |
