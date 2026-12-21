# E-13 · Cuando presiona «Descargar» en una fila

> En «Mis descargas», la persona presiona «Descargar» en una solicitud «Listo» y el navegador
> guarda el CSV, sin pasar por la pantalla de progreso.
>
> Es la misma entrega del archivo que [E-11](flow-E11-cuando-presiona-descargar-archivo.md); lo
> que cambia es el punto de partida: aquí no hay un sondeo activo, así que el estado se
> confirma con una consulta puntual.
>
> - Prototipo: botón «Descargar» de `MisDescargas.jsx`. **El prototipo no descarga nada**: solo
>   muestra el aviso «Descarga simulada…». Todo lo que sigue describe lo que debe hacer la
>   plataforma.
> - Servidor: [E-18 · entrega del archivo](flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md).
> - Especificación: DEC-07, DEC-08, DEC-18 (sin «Ejecutar de nuevo»), DEF-29, DEF-32.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando presiona «Descargar» en una fila
   Tipo: User Interaction
   Función(es): descargarArchivo(id)       (nueva; en el prototipo: setIdDescargado(t.id))
   Código: E-13
   Prerequisito: E-12 (fila con estado «Listo»)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: botón «Descargar» de una fila de la tabla (solo se ve si el estado es «Listo»).

INPUT: {
  id:             identificador del trabajo de la fila     → items[n].id (E-19)
  nombreArchivo:  nombre del archivo                       → items[n].nombreArchivo (E-19)
}

FRONTEND

PASO 1 — Evitar el doble clic
  SI ya hay una descarga iniciándose para esa fila:
    → No hacer nada.
    → TERMINAR ejecución
  SI NO:
    → Deshabilitar el botón de esa fila unos segundos
    → CONTINÚA FLUJO GENERAL

PASO 2 — Confirmar que el archivo sigue disponible
  GET /api/v1/descargas/{id}
  → Ver flujo: E-17 · Cuando recibe la consulta de estado
  // La lista pudo cargarse hace rato: el archivo pudo vencer o desaparecer mientras tanto.
  SEGÚN la respuesta:
    CASO 200 con estado "listo":
      → CONTINÚA en el PASO 3
    CASO 200 con otro estado (expirado o fallido):
      → Actualizar solo esa fila con el estado nuevo: desaparece «Descargar» y aparece el
        aviso «Este archivo ya no está disponible. Haz una solicitud nueva desde «Descargas».»
      → TERMINAR ejecución
    CASO 404:
      → Quitar la fila o marcarla como no disponible y pedir de nuevo la página (E-12).
      → TERMINAR ejecución
    CASO 401:
      → Ir al inicio de sesión.
      → TERMINAR ejecución
    CASO error de red o 5xx:
      → Aviso «No pudimos iniciar la descarga. Inténtalo de nuevo.» sin cambiar la fila.
      → TERMINAR ejecución

PASO 3 — Pedir el archivo al navegador
  Navegar a:
    GET /api/v1/descargas/{id}/archivo
  // Enlace de descarga (<a href download> o asignando la URL), no fetch + blob: el navegador
  // guarda el archivo en streaming. La URL solo lleva el id; la sesión viaja en la cookie.
  → Ver flujo: E-18 · Cuando recibe la solicitud de entrega del archivo
  // Resultado en el navegador: igual que E-11 (PASO 4). La tabla no cambia.

PASO 4 — Soltar el botón
  → Tras unos segundos, el botón de esa fila vuelve a habilitarse.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Si en el PASO 2 se prefiere ahorrar la consulta, se puede navegar directo y dejar que el servidor responda el error; pero entonces la persona vería una respuesta de error en vez de un mensaje dentro de «Mis descargas». Propuesta: dejar la consulta previa (una petición pequeña). | PASO 2 |
| Textos «Este archivo ya no está disponible. Haz una solicitud nueva desde «Descargas».» y «No pudimos iniciar la descarga. Inténtalo de nuevo.»: no existen en el prototipo. | PASO 2 |
| Mismo pendiente de E-11 sobre cómo avisar si el servidor falla justo al entregar el archivo. | PASO 3 |
| El aviso «Descarga simulada…» y el estado `idDescargado` son solo del prototipo y se eliminan. | Prototipo |
