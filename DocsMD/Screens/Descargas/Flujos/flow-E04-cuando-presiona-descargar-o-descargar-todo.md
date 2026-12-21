# E-04 · Cuando presiona «Descargar» o «Descargar todo»

> Abre la ventana de confirmación con un conteo exacto y un resumen de lo que se va a pedir.
> Todavía no se crea nada: eso ocurre en [E-06](flow-E06-cuando-confirma-en-la-ventana-emergente.md).
>
> - Prototipo: `abrirConfirmacion(todo)` y `armarSolicitud(...)` en `Descargas.jsx` y
>   `descargasLogica.js`; la ventana es `ModalConfirmacion.jsx`.
> - Servidor: [E-15 · conteo](flow-E15-cuando-recibe-la-solicitud-de-conteo.md).
> - Especificación: §3.1 (pasos 3 y 4), DEF-10, DEF-11, DEF-12, DEF-39, DEC-10, DEC-17.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando presiona «Descargar» o «Descargar todo»
   Tipo: User Interaction
   Función(es): abrirConfirmacion(todo) → armarSolicitud()      (Descargas.jsx)
   Código: E-04
   Prerequisito: E-02 (descargable elegido); botón habilitado (sin errores y sin máximo)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: botón «Descargar» (todo = false) o botón «Descargar todo» (todo = true) de la
               barra de acciones. Los dos ejecutan el mismo manejador con distinto parámetro.

INPUT: {
  todo:       false con «Descargar», true con «Descargar todo»   → botón pulsado
  dl, valores, casillas: estado de la pantalla                   → E-02 y E-03
  cupo:       { enProgreso, maximo }                              → catálogo, conteo y lista
}

FRONTEND

PASO 1 — Comprobar que se puede continuar
  SI el botón está deshabilitado (sin descargable, con errores de validación, o con el máximo
  alcanzado):
    → No hacer nada.
    → TERMINAR ejecución
  SI NO:
    → CONTINÚA FLUJO GENERAL
  // «Descargar todo» no valida el rango ni los filtros avanzados: solo exige el tipo de
  // formulario en el descargable 8 (validarTodo).

PASO 2 — Armar la solicitud que se va a mostrar (armarSolicitud)
  solicitud = {
    dl, nombre,                      // descargable elegido
    formulario,                      // solo en el 8: nombre del formulario elegido
    todo,
    filtros:  [{ id, etiqueta, texto }],   // filtros activos, en lenguaje claro (sin D8-02)
    casillas: [etiqueta, ...],             // casillas marcadas
    patron:   "<base>_AAAAMMDD_HHMMSS.csv" // base según el descargable (en el 8, según el formulario)
  }
  SI todo:
    → filtros = [] (solo se conserva el formulario del 8) y las casillas siguen marcadas.
  SI NO:
    → filtros = los filtros activos de E-03 (resumenFiltros).

PASO 3 — Abrir la ventana y pedir el conteo exacto
  • Abrir la ventana «Confirmar descarga» ya con el resumen, con la fila «Registros» en
    «Calculando…» y el botón «Confirmar y generar» deshabilitado hasta tener el conteo.
  • Guardar el elemento que tenía el foco (el botón pulsado) para devolverlo al cerrar.
  POST /api/v1/descargas/conteo
  {
    "descargable": dl,          // estado: descargable elegido
    "todo":        todo,        // botón pulsado
    "filtros":     valores,     // estado: filtros activos (con todo = true el servidor solo
                                //   respeta D8-02)
    "casillas":    casillas     // estado
  }
  // No se reutiliza el número de la barra: siempre se pide uno nuevo para la confirmación.
  → Ver flujo: E-15 · Cuando recibe la solicitud de conteo

PASO 4 — Según la respuesta del conteo
  SI 200 con registros == 0:
    → solicitud.vacio = true
    → La ventana pasa a la variante «No hay registros con estos filtros», con un único botón
      «Volver a los filtros». No se crea ninguna descarga.
    → TERMINAR ejecución (el cierre es E-05)

  SI 200 con registros > 0:
    → solicitud.registros = registros; solicitud.grande = registros > config.umbralArchivoGrande
    → cupo = respuesta.cupo   // el máximo se vuelve a leer aquí por si cambió en otra pestaña
    → CONTINÚA FLUJO GENERAL

  SI 400:
    → Cerrar la ventana y mostrar los mensajes de «campos» debajo de cada filtro.
    → TERMINAR ejecución

  SI 401:
    → Ir al inicio de sesión.
    → TERMINAR ejecución

  SI error de red, 5xx o tiempo agotado:
    → La ventana muestra «No pudimos contar los registros. Inténtalo de nuevo.» con los botones
      «Reintentar» (repite el PASO 3) y «Cancelar».
    → «Confirmar y generar» sigue deshabilitado.
    → TERMINAR ejecución

PASO 5 — Pintar el contenido de la ventana «Confirmar descarga»
  Filas:
    • Descargable: nombre (y, en el 8, el formulario).
    • Filtros:
        SI todo: «Todos los registros del descargable» y «Sin rango de fechas ni filtros
                 avanzados»; las casillas marcadas se listan.
        SI NO y hay filtros: un renglón «<Filtro>: <texto>» por filtro activo, más las casillas.
        SI NO y no hay ninguno: «Sin filtros.»
    • Alcance: «Todo el país».
    • Registros: «≈ N registros esperados».
    • Archivo: el patrón del nombre y «Formato CSV.»
    • Vigencia: «Disponible por 5 días desde que el archivo esté listo.»
    • Descargas: «En progreso: X de 3. Con esta serán X+1 de 3.»
        SI X+1 == 3: agregar «Será tu última descarga simultánea…».
  Avisos:
    • Ámbar, siempre: «El archivo incluye datos personales y sensibles. Descárgalo solo si lo
      necesitas y guárdalo de forma segura.» (DEC-17)
    • Azul, si solicitud.grande: «Este archivo es muy grande (más de 10.000 registros) y puede
      tardar varios minutos en generarse…»
    • Rojo, si cupo.enProgreso >= cupo.maximo: «Ya tienes 3 descargas en progreso. Espera a que
      termine alguna para confirmar esta.» y «Confirmar y generar» deshabilitado.
  Botones: «Cancelar» y «Confirmar y generar».
  Accesibilidad: el foco entra en la ventana, Tab no sale de ella, Escape la cierra y al cerrar
  el foco vuelve al botón que la abrió.
  → Ver flujo: E-05 · Cuando cierra la ventana de confirmación
  → Ver flujo: E-06 · Cuando confirma en la ventana emergente

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| El prototipo abre la ventana al instante porque el número ya está estimado; con el conteo real la ventana abre en estado «Calculando…». Confirmar que producto acepta esa espera, o pedir el conteo antes de abrirla (y mostrar el botón con un indicador de carga). | PASO 3 |
| Umbral del aviso «archivo muy grande»: el prototipo avisa con **más de** 10.000 registros (`>`); DEF-39 dice «desde 10.000». Se propone seguir el prototipo y que el servidor devuelva `grande` ya calculado. | PASO 4 |
| Texto del error de conteo en la ventana: no está en el prototipo. | PASO 4 |
| El número de la ventana es del momento del conteo; entre ese instante y la generación puede cambiar (el trabajo toma su propio corte en E-16). Por eso la ventana usa «≈». | PASO 5 |
