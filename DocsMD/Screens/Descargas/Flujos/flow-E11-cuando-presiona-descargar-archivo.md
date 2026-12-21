# E-11 · Cuando presiona «Descargar archivo»

> En la pantalla de progreso, con la descarga «Listo», la persona presiona «Descargar archivo» y
> el navegador guarda el CSV en su computador. Puede repetirlo mientras el archivo exista.
>
> - Prototipo: botón de `BloqueListo` (`DescargaProgreso.jsx`). **El prototipo no descarga
>   nada**: solo muestra el mensaje «Descarga simulada…». Todo lo que sigue describe lo que debe
>   hacer la plataforma.
> - Servidor: [E-18 · entrega del archivo](flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md).
> - La misma acción en «Mis descargas» es [E-13](flow-E13-cuando-presiona-descargar-en-una-fila.md).
> - Especificación: DEC-07 (ubicación del archivo), DEC-08 (vigencia 5 días), DEF-32 (acceso por
>   dirección), DEF-29 (permiso).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando presiona «Descargar archivo»
   Tipo: User Interaction
   Función(es): descargarArchivo(id)           (nueva; en el prototipo: setIniciada(true))
   Código: E-11
   Prerequisito: E-07 (estado «listo» publicado)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: botón «Descargar archivo» del bloque «Tu archivo está listo».

INPUT: {
  id:       identificador del trabajo               → URL (E-07)
  estado:   estado mostrado                         → sondeo (E-07)
  archivo:  nombre del archivo                      → descarga.archivo (E-17)
}

FRONTEND

PASO 1 — Evitar el doble clic
  SI ya hay una descarga iniciándose (descargando == true):
    → No hacer nada.
    → TERMINAR ejecución
  SI NO:
    → descargando = true; deshabilitar el botón unos segundos
    → CONTINÚA FLUJO GENERAL

PASO 2 — Confirmar que el archivo sigue disponible
  → Consultar el estado ahora (consultarYa(), E-09; sub-flujo A de E-07).
  // El estado que se ve puede tener unos segundos; así no se navega a un archivo que ya
  // expiró o que no se pudo generar.
  SEGÚN el estado que llegue:
    CASO "listo":
      → CONTINÚA en el PASO 3
    CASO "expirado" o "fallido":
      → La pantalla se repinta con ese estado (E-07, sub-flujo B). No se pide el archivo.
      → descargando = false
      → TERMINAR ejecución
    CASO 404 o error de red:
      → La pantalla muestra lo que corresponda (E-07). No se pide el archivo.
      → descargando = false
      → TERMINAR ejecución

PASO 3 — Pedir el archivo al navegador
  Navegar a:
    GET /api/v1/descargas/{id}/archivo
  // Se hace como enlace de descarga (<a href download> o asignando la URL), NO con fetch + blob:
  // así el navegador guarda el archivo en streaming, sin cargarlo en memoria, y un archivo
  // grande no bloquea la pestaña.
  // La URL no lleva datos personales: solo el id. La sesión viaja en la cookie.
  → Ver flujo: E-18 · Cuando recibe la solicitud de entrega del archivo

PASO 4 — Qué ve la persona
  SEGÚN la respuesta del servidor:
    CASO 200 (text/csv, Content-Disposition: attachment; filename="{archivo}"):
      → El navegador abre su cuadro de descarga o guarda el archivo en su carpeta de descargas.
      → La pantalla no cambia (sigue «Tu archivo está listo»). El bloque sigue disponible
        para otra descarga («Puedes descargarlo varias veces mientras el archivo exista»).
    CASO 409, 410, 404, 401 o 5xx (el servidor no entrega el archivo):
      → El navegador recibe una respuesta de error en vez del archivo. Ver GAPS: cómo se le
        avisa a la persona.

PASO 5 — Soltar el botón
  → Tras unos segundos: descargando = false.
  // La pantalla no depende de que el archivo haya terminado de bajar.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Si el servidor responde error al pedir el archivo (por ejemplo, expiró justo entre la consulta y el clic), el navegador recibe una respuesta que no es un CSV y la persona no ve un mensaje dentro de la pantalla. Opciones: (a) aceptar el caso raro, porque el PASO 2 lo cubre casi siempre; (b) hacer una petición HEAD o `fetch` previa para validar y recién entonces navegar; (c) abrir el enlace en una pestaña nueva con una página de error. Propuesta: (a), más la pantalla del servidor con un texto claro y un enlace a «Mis descargas». | PASO 3 y 4 |
| Archivos grandes: la descarga ocurre en el navegador y no en la pantalla; no hay barra de avance propia (la muestra el navegador). | PASO 4 |
| El mensaje «Descarga simulada…» y el `useState(iniciada)` son solo del prototipo y se eliminan. | Prototipo |
| Cada clic cuenta como una descarga (`download_count`, `first_downloaded_at`, `last_downloaded_at`), aunque la persona cancele en el navegador: el servidor cuenta cuando empieza a enviar, no cuando termina. | E-18 |
