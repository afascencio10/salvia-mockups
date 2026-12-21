# E-06 · Cuando confirma en la ventana emergente

> La persona presiona «Confirmar y generar». Es el momento en que el front le pide al servidor
> que cree la descarga y, si lo logra, la lleva a la dirección única del trabajo.
>
> - Prototipo: `confirmar()` en `Descargas.jsx`; el trabajo se crea con `crearTrabajo(...)`
>   (`descargasTrabajos.js`), que en la plataforma se reemplaza por la llamada al servidor.
> - Servidor: [E-16 · generar un descargable](flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md).
> - Especificación: §3.1 (pasos 4 y 5), DEF-10, DEC-04, DEC-05.
> - Después: [E-07 · pantalla de progreso](flow-E07-cuando-carga-la-pantalla-de-progreso.md).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando confirma en la ventana emergente
   Tipo: User Interaction
   Función(es): confirmar()                              (prototipo: Descargas.jsx)
   Código: E-06
   Prerequisito: E-04 (ventana «Confirmar descarga» abierta con registros > 0)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: botón «Confirmar y generar» de la ventana de confirmación.

INPUT: {
  solicitud:  resumen mostrado en la ventana            → E-04
  dl, valores, casillas: estado de la pantalla          → E-02 y E-03
  enviando:   protección contra doble clic              → referencia de la pantalla
  cupo:       { enProgreso, maximo }                    → E-04
}

FRONTEND

PASO 1 — Protegerse del doble clic y del máximo
  SI cupo.enProgreso >= cupo.maximo o enviando == true:
    → No hacer nada (el botón «Confirmar y generar» ya está deshabilitado en el primer caso).
    → TERMINAR ejecución

  SI NO:
    → enviando = true     // un doble clic no debe crear dos descargas
    → Deshabilitar «Confirmar y generar» y «Cancelar»; el botón muestra «Creando la descarga…»
    → CONTINÚA FLUJO GENERAL

PASO 2 — Pedir la creación de la descarga
  POST /api/v1/descargas
  Cabeceras:
    Content-Type: application/json
    Idempotency-Key: <uuid generado al abrir la ventana>      // propuesta (ver GAPS)
  Cuerpo:
  {
    "descargable": dl,                // estado: descargable elegido (E-02)
    "todo":        solicitud.todo,    // botón con el que se abrió la ventana (E-04)
    "filtros":     valores,           // estado: solo filtros activos; en el 8 incluye D8-02 (E-03)
    "casillas":    casillas           // estado: { borradores, prueba } (E-03)
  }
  // El cuerpo NO lleva el número de registros, el nombre del archivo ni el correo: el servidor
  // los calcula. Ningún dato personal viaja en la URL.
  → Ver flujo: E-16 · Cuando recibe la solicitud de generar un descargable

PASO 3 — Según la respuesta
  SI 201 { id, estado: "en_cola", url }:
    → Sumar 1 al contador del marco («Descargas en progreso: X+1 de 3»).
    → Ir a /descargas/{id}   (navigate; el estado de la pantalla de filtros se descarta)
    → enviando se mantiene en true hasta salir de la pantalla (evita una segunda navegación).
    → Ver flujo: E-07 · Cuando carga la pantalla de progreso
    → TERMINAR ejecución

  SI 409 { codigo: "limite_alcanzado", enProgreso, maximo }:
    → Otra pestaña o dispositivo llenó el cupo: actualizar el contador del marco.
    → La ventana pasa a mostrar la alerta roja «Ya tienes 3 descargas en progreso. Espera a que
      termine alguna para confirmar esta.» con «Confirmar y generar» deshabilitado.
    → enviando = false
    → TERMINAR ejecución

  SI 422 { codigo: "sin_registros" }:
    → Los datos cambiaron entre el conteo y la confirmación y ya no hay registros.
    → La ventana pasa a la variante «No hay registros con estos filtros» con «Volver a los
      filtros».
    → enviando = false
    → TERMINAR ejecución

  SI 400 { campos }:
    → Cerrar la ventana, mostrar cada mensaje de «campos» debajo de su filtro y llevar la
      vista al primero.
    → enviando = false
    → TERMINAR ejecución

  SI 401:
    → Ir al inicio de sesión (la solicitud no se crea).
    → TERMINAR ejecución

  SI error de red, 5xx o tiempo agotado:
    → La ventana muestra «No se pudo crear la descarga. Inténtalo de nuevo.» y habilita los
      botones «Cancelar» y «Confirmar y generar».
    → enviando = false
    → Al reintentar se reutiliza la misma Idempotency-Key, de modo que si el servidor sí
      había creado el trabajo, devuelve ese mismo y no uno nuevo.
    → TERMINAR ejecución

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Idempotencia del POST: la especificación no la define. Si la respuesta se pierde después de crear el trabajo, la persona podría crear dos. Propuesta: cabecera `Idempotency-Key` que el servidor recuerda unos minutos por persona. | PASO 2 y 3 |
| Texto «Creando la descarga…» y «No se pudo crear la descarga. Inténtalo de nuevo.»: no están en el prototipo (crea el trabajo al instante). | PASO 1 y 3 |
| Con la sesión vencida (401) se pierden los filtros. Propuesta: guardar un borrador en `sessionStorage` y restaurarlo al volver (mismo pendiente de E-03). | PASO 3 |
| Contador del marco: el prototipo lo calcula en el navegador; en la plataforma se actualiza con `cupo` de cada respuesta (conteo, lista) y +1 al crear. | PASO 3 |
