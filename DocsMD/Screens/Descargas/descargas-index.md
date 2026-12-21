# Descargas — Index

> **Rutas del prototipo:** `/descargas` (nueva descarga) · `/descargas/mis-descargas` (historial) ·
> `/descargas/:trabajoId` (seguimiento de una descarga).
> **Quién entra:** roles Administrador (`ad`) y Supervisor (`sv`), con un permiso nuevo
> (propuesta `data_downloads`, DEF-29).
> **Estado:** el prototipo y la especificación (v1.2) están listos; el servidor y las
> conexiones reales **no existen todavía**. Este documento es la puerta de entrada para quien
> los construya.

La pantalla «Descargas» deja a una persona elegir uno de **11 descargables**, aplicar filtros,
confirmar y seguir en una dirección propia cómo avanza la generación de un archivo CSV. El
archivo se escribe **en segundo plano** en el servidor y la persona lo baja cuando está listo.
Hay un máximo de **3 descargas en progreso por persona**, y los archivos duran **5 días**.

Lo que se pide construir es **un solo mecanismo** que sirva a los 11 descargables: crear el
trabajo en la base, ponerlo en cola, escribir el archivo por lotes, medir el avance, avisar por
correo y vencerlo. Lo único que cambia entre un descargable y otro son **dos funciones**: la que
trae los datos con los filtros aplicados y la que escribe esos datos en las columnas del
archivo. Esa idea está en el flujo [E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md)
y en el [contrato de un descargable](contrato-descargable.md).

## Navegación

| Documento | Para qué sirve | Link |
| :--- | :--- | :--- |
| Especificación | Qué se construye y todas las decisiones tomadas (DEC, DEF), lo pendiente (PEN) y los riesgos (R). Define los 11 descargables, sus filtros y sus columnas. | [descargas-especificacion.md](descargas-especificacion.md) |
| Flujos lógicos | Un archivo por evento, de la pantalla y del servidor (E-01 a E-21). | [Flujos/](Flujos/) (lista en «Resumen de eventos») |
| **Flujo principal** | Generar un descargable: el flujo único para los 11 (E-16). | [flow-E16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) |
| Contrato de un descargable | Lo que cada descargable debe implementar (las dos funciones) y lo que el sistema le da hecho. Con ejemplo completo y 18 pruebas. | [contrato-descargable.md](contrato-descargable.md) |
| Tablas | La tabla nueva `download_job` (SQL propuesto, quién escribe y lee cada columna), la tabla de etiquetas y las tablas que lee cada descargable. | [related-tables.md](related-tables.md) |
| Prototipo | Pantallas que funcionan con datos de ejemplo. Código en `src/components/descargas/` y datos en `src/data/descargasData.js`. | [Mapa del prototipo](#del-prototipo-al-sistema-real) |

**Changelog:** [changelogDic2026.md](changelogDic2026.md)

---

## Cómo se lee esto para construir

1. **Mira el prototipo** (`npm run dev` y abre «Descargas» en el menú lateral; el prototipo no
   tiene inicio de sesión: el menú se puede filtrar por rol y «Descargas» sale para Supervisor y
   Administrador). Sirve para ver cómo se comporta cada paso.
2. **Lee el flujo [E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md)
   completo.** Es el corazón: la caja «Qué es compartido y qué es específico» del principio dice
   qué se escribe una sola vez y qué se escribe por descargable.
3. **Lee el [contrato](contrato-descargable.md)**: la interfaz `Descargable` (las funciones de
   lectura y la de escritura), las reglas F1–F15 (lectura) y B1–B12 (escritura), y el
   descargable «Reporte» resuelto de punta a punta como ejemplo.
4. **Crea la tabla** con [related-tables.md](related-tables.md) (sección 1) y sigue con los demás
   flujos del servidor (E-14, E-15, E-17 a E-21).
5. **Construye las pantallas** con los flujos E-01 a E-13, que explican cada acción, cada texto y
   cada caso de error. Los textos entre «comillas» salen del prototipo.
6. **Cuando algo no esté claro,** busca su número en la
   [especificación](descargas-especificacion.md) (DEC-xx decidido, DEF-xx definido, PEN-xx
   pendiente, R-xx riesgo).

Cada flujo termina con una tabla **GAPS**: lo que el prototipo o la especificación no resuelven y
hay que decidir al construir. Las más importantes están reunidas al final de este documento.

---

## Resumen de eventos

### A · Pantalla «Descargas» (elegir, filtrar y confirmar)

| # | Evento | Tipo | Flujo |
| :--- | :--- | :--- | :--- |
| E-01 | Cuando carga la pantalla «Descargas» | Lifecycle | [📄 Ver flujo](Flujos/flow-E01-cuando-carga-la-pantalla-descargas.md) |
| E-02 | Cuando selecciona un descargable | User Interaction | [📄 Ver flujo](Flujos/flow-E02-cuando-selecciona-un-descargable.md) |
| E-03 | Cuando cambia un filtro o una casilla | User Interaction | [📄 Ver flujo](Flujos/flow-E03-cuando-cambia-un-filtro-o-una-casilla.md) |
| E-04 | Cuando presiona «Descargar» o «Descargar todo» | User Interaction | [📄 Ver flujo](Flujos/flow-E04-cuando-presiona-descargar-o-descargar-todo.md) |
| E-05 | Cuando cierra la ventana de confirmación | User Interaction | [📄 Ver flujo](Flujos/flow-E05-cuando-cierra-la-ventana-de-confirmacion.md) |
| E-06 | Cuando confirma en la ventana emergente | User Interaction | [📄 Ver flujo](Flujos/flow-E06-cuando-confirma-en-la-ventana-emergente.md) |

### B · Pantalla de progreso de una descarga

| # | Evento | Tipo | Flujo |
| :--- | :--- | :--- | :--- |
| E-07 | Cuando carga la pantalla de progreso | Lifecycle | [📄 Ver flujo](Flujos/flow-E07-cuando-carga-la-pantalla-de-progreso.md) |
| E-08 | Cuando vence el temporizador de consulta | Lifecycle | [📄 Ver flujo](Flujos/flow-E08-cuando-vence-el-temporizador-de-consulta.md) |
| E-09 | Cuando presiona «Actualizar ahora» | User Interaction | [📄 Ver flujo](Flujos/flow-E09-cuando-presiona-actualizar-ahora.md) |
| E-10 | Cuando cambia la visibilidad de la pestaña | Lifecycle | [📄 Ver flujo](Flujos/flow-E10-cuando-cambia-la-visibilidad-de-la-pestana.md) |
| E-11 | Cuando presiona «Descargar archivo» | User Interaction | [📄 Ver flujo](Flujos/flow-E11-cuando-presiona-descargar-archivo.md) |

### C · «Mis descargas»

| # | Evento | Tipo | Flujo |
| :--- | :--- | :--- | :--- |
| E-12 | Cuando carga «Mis descargas» | Lifecycle | [📄 Ver flujo](Flujos/flow-E12-cuando-carga-mis-descargas.md) |
| E-13 | Cuando presiona «Descargar» en una fila | User Interaction | [📄 Ver flujo](Flujos/flow-E13-cuando-presiona-descargar-en-una-fila.md) |

### D · Servidor (API)

| # | Evento | Tipo | Flujo |
| :--- | :--- | :--- | :--- |
| E-14 | Cuando recibe la solicitud del catálogo | API Endpoint | [📄 Ver flujo](Flujos/flow-E14-cuando-recibe-la-solicitud-del-catalogo.md) |
| E-15 | Cuando recibe la solicitud de conteo | API Endpoint | [📄 Ver flujo](Flujos/flow-E15-cuando-recibe-la-solicitud-de-conteo.md) |
| **E-16** | **Cuando recibe la solicitud de generar un descargable** | API Endpoint + Backend/Scheduled | [📄 Ver flujo](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) |
| E-17 | Cuando recibe la consulta de estado | API Endpoint | [📄 Ver flujo](Flujos/flow-E17-cuando-recibe-la-consulta-de-estado.md) |
| E-18 | Cuando recibe la solicitud de entrega del archivo | API Endpoint | [📄 Ver flujo](Flujos/flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md) |
| E-19 | Cuando recibe la consulta de la lista | API Endpoint | [📄 Ver flujo](Flujos/flow-E19-cuando-recibe-la-consulta-de-la-lista.md) |

### E · Sistema

| # | Evento | Tipo | Flujo |
| :--- | :--- | :--- | :--- |
| E-20 | Cuando llega la hora de la tarea de vencimiento | Backend/Scheduled | [📄 Ver flujo](Flujos/flow-E20-cuando-llega-la-hora-de-la-tarea-de-vencimiento.md) |
| E-21 | Cuando arranca el servicio | Lifecycle | [📄 Ver flujo](Flujos/flow-E21-cuando-arranca-el-servicio.md) |

**Rutas del servidor (propuesta, spec §5.5):** todas bajo `/api/v1/descargas`.

| Método y ruta | Evento | Qué hace |
| :--- | :--- | :--- |
| `GET /api/v1/descargas/catalogo` | E-14 | Los 11 descargables con sus filtros, opciones, conteos y el cupo de la persona. |
| `POST /api/v1/descargas/conteo` | E-15 | Cuántos registros salen con los filtros elegidos (para la ventana de confirmación). |
| `POST /api/v1/descargas` | E-16 | Crea el trabajo (responde 201 con su `id`) y lo deja en cola. |
| `GET /api/v1/descargas/:id` | E-17 | Estado y avance de un trabajo; es lo que consulta el sondeo cada 3 s. |
| `GET /api/v1/descargas/:id/archivo` | E-18 | Entrega el archivo CSV de un trabajo «listo». |
| `GET /api/v1/descargas` | E-19 | La lista de «Mis descargas», con paginación. |

---

## Inventario de eventos

### A · Pantalla «Descargas»

📄 [Ver flujo → flow-E01-cuando-carga-la-pantalla-descargas.md](Flujos/flow-E01-cuando-carga-la-pantalla-descargas.md)

**Evento:** Cuando carga la pantalla «Descargas»
**Tipo:** Lifecycle
**Descripción:** Se entra a `/descargas`. Se pinta el marco (título, pestañas «Nueva descarga» y «Mis descargas», contador «Descargas en progreso: X de 3»), se pide el catálogo (E-14) y la pantalla queda lista para elegir un descargable.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E02-cuando-selecciona-un-descargable.md](Flujos/flow-E02-cuando-selecciona-un-descargable.md)

**Evento:** Cuando selecciona un descargable
**Tipo:** User Interaction
**Descripción:** Al elegir uno de los 11 se reinician los filtros del anterior (el rango obligatorio arranca en el último mes), se cancela el conteo que haya quedado pendiente, se pinta el paso 2 con los filtros obligatorios y recomendados del elegido (más las casillas, si las tiene) y se pide el primer conteo (E-15). En el descargable 8 el tipo de formulario es obligatorio y empieza sin elegir.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E03-cuando-cambia-un-filtro-o-una-casilla.md](Flujos/flow-E03-cuando-cambia-un-filtro-o-una-casilla.md)

**Evento:** Cuando cambia un filtro o una casilla
**Tipo:** User Interaction
**Descripción:** Cada cambio de un filtro (obligatorios y recomendados, DEC-11), de una casilla, de una etiqueta «×» de «Filtros activos» o de «Limpiar filtros» se aplica al estado de la pantalla, limpia las opciones ligadas a una casilla, recalcula las etiquetas y las validaciones y vuelve a pedir el conteo (E-15), descartando respuestas viejas.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E04-cuando-presiona-descargar-o-descargar-todo.md](Flujos/flow-E04-cuando-presiona-descargar-o-descargar-todo.md)

**Evento:** Cuando presiona «Descargar» o «Descargar todo»
**Tipo:** User Interaction
**Descripción:** Solo actúa si el botón está habilitado (hay descargable, los filtros son válidos y no se llegó al máximo de 3). Arma el resumen de la solicitud, abre la ventana «Confirmar descarga» y pide el conteo exacto (E-15). «Descargar todo» no pide el rango ni los filtros avanzados (solo el tipo de formulario en el descargable 8): baja el descargable completo.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E05-cuando-cierra-la-ventana-de-confirmacion.md](Flujos/flow-E05-cuando-cierra-la-ventana-de-confirmacion.md)

**Evento:** Cuando cierra la ventana de confirmación
**Tipo:** User Interaction
**Descripción:** «Cancelar», `Escape`, clic en el fondo o «Volver a los filtros» cierran la ventana sin crear nada y conservan los filtros. Si la creación está en curso, la ventana no se cierra.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E06-cuando-confirma-en-la-ventana-emergente.md](Flujos/flow-E06-cuando-confirma-en-la-ventana-emergente.md)

**Evento:** Cuando confirma en la ventana emergente
**Tipo:** User Interaction
**Descripción:** Envía `POST /api/v1/descargas` (E-16). Con 201 lleva a la persona a `/descargas/{id}`. Maneja el límite de 3 (409), el resultado vacío (422), los errores de campo (400), la sesión vencida (401) y los fallos de red.
**Requerido:** Sí

### B · Pantalla de progreso

📄 [Ver flujo → flow-E07-cuando-carga-la-pantalla-de-progreso.md](Flujos/flow-E07-cuando-carga-la-pantalla-de-progreso.md)

**Evento:** Cuando carga la pantalla de progreso
**Tipo:** Lifecycle
**Descripción:** Entra a `/descargas/:id`, consulta el estado (E-17) y empieza el sondeo cada 3 s. Cubre los tres casos pedidos —la descarga no existe, está en progreso o ya terminó— más «fallida» y «expirada», y el aviso del correo al que se enviará la notificación. Incluye dos sub-flujos reutilizados por E-08, E-09 y E-10.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E08-cuando-vence-el-temporizador-de-consulta.md](Flujos/flow-E08-cuando-vence-el-temporizador-de-consulta.md)

**Evento:** Cuando vence el temporizador de consulta
**Tipo:** Lifecycle
**Descripción:** Cada 3 s consulta de nuevo mientras el trabajo siga «en cola» o «en ejecución». Evita consultas superpuestas, se detiene al terminar y reintenta con espera creciente (3, 6, 12, 24 y 30 s) si se cae la conexión.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E09-cuando-presiona-actualizar-ahora.md](Flujos/flow-E09-cuando-presiona-actualizar-ahora.md)

**Evento:** Cuando presiona «Actualizar ahora»
**Tipo:** User Interaction
**Descripción:** Consulta de inmediato, sin esperar el temporizador. Es el mismo manejador de «Reintentar ahora» (aviso de sin conexión).
**Requerido:** Sí

---

📄 [Ver flujo → flow-E10-cuando-cambia-la-visibilidad-de-la-pestana.md](Flujos/flow-E10-cuando-cambia-la-visibilidad-de-la-pestana.md)

**Evento:** Cuando cambia la visibilidad de la pestaña
**Tipo:** Lifecycle
**Descripción:** Con la pestaña oculta se pausa el sondeo; al volver se consulta de inmediato y se retoma. Ahorra consultas al servidor sin perder el avance (el trabajo sigue en el servidor).
**Requerido:** Sí

---

📄 [Ver flujo → flow-E11-cuando-presiona-descargar-archivo.md](Flujos/flow-E11-cuando-presiona-descargar-archivo.md)

**Evento:** Cuando presiona «Descargar archivo»
**Tipo:** User Interaction
**Descripción:** Con el trabajo «listo», confirma que sigue vigente y abre la entrega del archivo (E-18) como una descarga del navegador, no como una petición con `fetch`. En el prototipo solo muestra un mensaje simulado.
**Requerido:** Sí

### C · «Mis descargas»

📄 [Ver flujo → flow-E12-cuando-carga-mis-descargas.md](Flujos/flow-E12-cuando-carga-mis-descargas.md)

**Evento:** Cuando carga «Mis descargas»
**Tipo:** Lifecycle
**Descripción:** Pide la lista de la persona (E-19), la más reciente primero y con paginación, y pinta la tabla (fecha, descargable, filtros, estado, registros y tamaño, disponible hasta, acciones). Cubre el estado vacío y el error de carga.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E13-cuando-presiona-descargar-en-una-fila.md](Flujos/flow-E13-cuando-presiona-descargar-en-una-fila.md)

**Evento:** Cuando presiona «Descargar» en una fila
**Tipo:** User Interaction
**Descripción:** Solo existe en las filas «listo» (no hay «ejecutar de nuevo»). Confirma que el archivo sigue vigente y abre la entrega (E-18).
**Requerido:** Sí

### D · Servidor

📄 [Ver flujo → flow-E14-cuando-recibe-la-solicitud-del-catalogo.md](Flujos/flow-E14-cuando-recibe-la-solicitud-del-catalogo.md)

**Evento:** Cuando recibe la solicitud del catálogo
**Tipo:** API Endpoint
**Descripción:** Verifica sesión y permiso, arma el catálogo a partir de los descargables registrados (con una copia en memoria de 5 minutos) y agrega lo propio de la persona: el cupo y la fecha de hoy.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E15-cuando-recibe-la-solicitud-de-conteo.md](Flujos/flow-E15-cuando-recibe-la-solicitud-de-conteo.md)

**Evento:** Cuando recibe la solicitud de conteo
**Tipo:** API Endpoint
**Descripción:** Normaliza los filtros con las mismas reglas de E-16 y cuenta los registros con `CountRows` (tiempo máximo de 30 s). Devuelve la cantidad, si el archivo será «grande» (más de 10.000 registros, como en el prototipo) y el cupo.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md)

**Evento:** Cuando recibe la solicitud de generar un descargable
**Tipo:** API Endpoint (fase 1) + Backend/Scheduled (fase 2, en segundo plano)
**Descripción:** **Flujo principal.** Fase 1: valida y normaliza el pedido, crea el trabajo en la base bajo bloqueo (máximo 3 en progreso) y responde 201. Fase 2, en segundo plano: toma turno, fija el corte de los datos, escribe el CSV por lotes (función 1: obtener datos; función 2: escribir columnas), actualiza el avance, cierra el archivo, calcula el vencimiento y envía el correo. Si algo falla, marca el trabajo como fallido y borra los restos. Es el mismo pipeline para los 11 descargables.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E17-cuando-recibe-la-consulta-de-estado.md](Flujos/flow-E17-cuando-recibe-la-consulta-de-estado.md)

**Evento:** Cuando recibe la consulta de estado
**Tipo:** API Endpoint
**Descripción:** Devuelve el estado, el avance y el detalle de un trabajo **solo a quien lo pidió**; una dirección ajena responde igual que una inexistente (404). Calcula «expirado» al consultar, sin escribir en la base.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md](Flujos/flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md)

**Evento:** Cuando recibe la solicitud de entrega del archivo
**Tipo:** API Endpoint
**Descripción:** Revisa sesión, permiso y dueño; responde 409 si no está listo, 410 si venció o si el archivo ya no existe (y lo marca «expirado»); si todo está bien, cuenta la descarga y entrega el CSV con las cabeceras de descarga y sin caché.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E19-cuando-recibe-la-consulta-de-la-lista.md](Flujos/flow-E19-cuando-recibe-la-consulta-de-la-lista.md)

**Evento:** Cuando recibe la consulta de la lista
**Tipo:** API Endpoint
**Descripción:** Lista los trabajos de la persona, del más reciente al más antiguo, con paginación (20 por página, máximo 100), el estado efectivo de cada uno y el cupo.
**Requerido:** Sí

### E · Sistema

📄 [Ver flujo → flow-E20-cuando-llega-la-hora-de-la-tarea-de-vencimiento.md](Flujos/flow-E20-cuando-llega-la-hora-de-la-tarea-de-vencimiento.md)

**Evento:** Cuando llega la hora de la tarea de vencimiento
**Tipo:** Backend/Scheduled
**Descripción:** Tarea del planificador de Salvia-KL (cada hora): vence los trabajos pasados de fecha y borra su archivo, cierra los que quedaron colgados y limpia archivos huérfanos del directorio.
**Requerido:** Sí

---

📄 [Ver flujo → flow-E21-cuando-arranca-el-servicio.md](Flujos/flow-E21-cuando-arranca-el-servicio.md)

**Evento:** Cuando arranca el servicio
**Tipo:** Lifecycle
**Descripción:** Valida la configuración y el directorio de archivos, verifica la tabla, registra los 11 descargables, cierra como «fallidos» los trabajos que el reinicio dejó a medias, arranca el despachador, registra las rutas y la tarea de vencimiento, y define el orden del apagado ordenado.
**Requerido:** Sí

---

## Del prototipo al sistema real

El prototipo simula al servidor en el navegador. Esto es lo que cada pieza del prototipo debe pasar
a ser:

| En el prototipo | En el sistema real | Flujo |
| :--- | :--- | :--- |
| `Descargas.jsx`, `FiltroControles.jsx`, `descargasLogica.js` | Pantalla con el catálogo que entrega el servidor (hoy es un archivo local). Los conteos «estimados» pasan a ser reales. | E-01 a E-04 |
| `src/data/descargasData.js` | Lo reemplaza `GET /api/v1/descargas/catalogo`, armado con los descargables registrados (`Definicion` y `Resumen`). | E-14 |
| `ModalConfirmacion.jsx` | Misma ventana; el conteo viene de `POST /conteo`. | E-05, E-06, E-15 |
| `descargasTrabajos.js` (trabajos guardados en el navegador) | La tabla `salvia.download_job` en la base de datos. | E-16, [related-tables](related-tables.md) |
| `descargasApi.js` (`consultarDescarga` simulada) | `GET /api/v1/descargas/:id`. | E-17 |
| `descargasSimulacion.js` (línea de tiempo y avance simulado) | El trabajo real del segundo plano: escribe el archivo y actualiza `rows_written`. | E-16, fase 2 |
| `sondeoDescarga.js` | Se conserva casi igual: es el sondeo real del navegador. | E-07 a E-10 |
| `DescargaProgreso.jsx`, `BadgeEstado.jsx`, `PasosDescarga.jsx` | Misma pantalla; los textos salen del prototipo. | E-07 |
| `MisDescargas.jsx`, `descargasHistorialDemo.js` | Misma tabla con la lista real y paginación. | E-12, E-19 |
| «Descargar archivo» y «Descargar» (mensaje simulado) | Descarga real del CSV. | E-11, E-13, E-18 |

### Lo que existe solo en el prototipo (no se construye)

| Elemento | Dónde | Por qué se quita |
| :--- | :--- | :--- |
| Barra «Mockup para aprobación…» y panel «Opciones de demostración» | `DescargasLayout.jsx` | Explican que es una maqueta y dejan vaciar o restaurar el historial de ejemplo. |
| Nota «Cifra de demostración…» de la ventana de confirmación | `ModalConfirmacion.jsx` | El conteo real lo da el servidor (E-15). |
| Nota «Datos de demostración…» y aviso «Descarga simulada…» | `MisDescargas.jsx`, `DescargaProgreso.jsx` | Existen para que la demo se entienda. |
| «Atajos de rango» («Último mes», «Últimos 3 meses», «Últimos 6 meses», «Este año») | `FiltroControles.jsx` | No están en la especificación; se construyen solo si producto lo decide (GAPS de E-03). |
| Historial de ejemplo con el que arranca «Mis descargas» | `src/data/descargasHistorialDemo.js` | El historial real viene de la base (E-19). |
| `PanelDemoSeguimiento` (cambia el estado de la descarga, simula una caída de conexión, abre una dirección que no existe y muestra cada consulta del sondeo) | `PanelDemoSeguimiento.jsx` | Ayuda a revisar los casos sin servidor. |
| Conteos y tamaños «estimados» | `descargasLogica.js` | Se calculan con datos reales (E-14 y E-15). |
| Correo de notificación `lopez@salvia.gov` | `descargasSimulacion.js` | Es un dato inventado; el real es el de la cuenta de quien descarga (E-16, sub-flujo C). |
| Fecha fija de demostración (18-dic-2026) | `descargasData.js` | El servidor entrega «hoy» (E-14). |

---

## Decisiones de construcción que ya están tomadas

| Tema | Decisión | Referencia |
| :--- | :--- | :--- |
| Formato | Solo CSV, escrito por lotes (en flujo) en un archivo del servidor, en el mismo lugar donde hoy se crean los archivos de descarga. | DEC-03, DEC-07, DEC-09 |
| Trabajo en la base | Una sola tabla es el trabajo, el bloqueo y el registro. | DEC-04, DEC-06, [related-tables](related-tables.md) |
| Dirección del trabajo | Única, solo la abre quien lo pidió; sobrevive a cambios de pestaña y de sesión. | DEC-05 |
| Máximo en progreso | 3 por persona (cuentan «en cola» y «en ejecución»). | DEF-10 |
| Vigencia del archivo | 5 días desde que queda listo. | DEC-08 |
| Quién puede | Administrador y Supervisor. | DEC-13 |
| Historial | Pestaña «Mis descargas»: más reciente primero, con paginación; solo se puede ver el progreso y descargar, no volver a ejecutar. | DEC-12, DEC-18, §3.3 |
| Aviso por correo | Al quedar listo, al correo de la cuenta de quien descarga. | DEC-19, DEF-37 |
| Un solo pipeline | Un mecanismo común y dos funciones por descargable. | DEC-20, §5.6 |

---

## Configuración del servidor (nombres propuestos)

Variables de entorno que lee el arranque ([E-21](Flujos/flow-E21-cuando-arranca-el-servicio.md),
paso 1). Si falta `DOWNLOAD_DIR` o algún valor es inválido, el resto de Salvia sigue funcionando y
los endpoints de descargas responden 503.

| Variable | Qué controla | Valor por defecto |
| :--- | :--- | :--- |
| `DOWNLOAD_DIR` | Directorio de los archivos (DEC-07). | Sin valor: es obligatoria |
| `DOWNLOAD_MAX_PER_USER` | Trabajos en progreso por persona (DEF-10). | 3 |
| `DOWNLOAD_MAX_CONCURRENT` | Trabajos que se ejecutan a la vez en el servidor; los demás esperan «en cola». Se propone 1 porque el pool de la base es de 2 conexiones. | 1 |
| `DOWNLOAD_BATCH_SIZE` | Filas por lote (entre 100 y 5.000). | 1000 |
| `DOWNLOAD_BATCH_TIMEOUT_SEC` | Tiempo máximo de la lectura y de la escritura de un lote. | 60 |
| `DOWNLOAD_MAX_RUNTIME_MIN` | Tiempo máximo de un trabajo (DEF-10). | 120 |
| `DOWNLOAD_RETENTION_DAYS` | Vigencia del archivo (DEC-08). | 5 |
| `DOWNLOAD_LARGE_FILE_ROWS` | Umbral del aviso «archivo muy grande». | 10000 |
| `DOWNLOAD_BATCH_PAUSE_MS` | Pausa entre lotes para no ahogar el pool. | 0 |

---

## ⚠️ GAPS — Información pendiente (los más importantes)

Cada flujo tiene su propia tabla; estos son los que más condicionan la construcción.

| Variable / decisión | Flujo |
| :--- | :--- |
| **Un solo servidor.** El archivo local, la cola en memoria y la recuperación del arranque suponen una sola instancia. Con más de una hace falta un identificador de quien ejecuta cada trabajo (R-03, PEN-07). | E-16, E-21, [related-tables](related-tables.md) |
| **Disco.** Directorio de los archivos y si el disco es persistente en el despliegue (si es efímero, los archivos desaparecen al recrear el contenedor, R-02). | E-16, E-21 |
| **Correo.** Las credenciales del servidor de correo están escritas en el código de Salvia-KL y el certificado TLS no se verifica: pasarlas a variables de entorno antes de enviar avisos reales (R-08, PEN-15). Además: destinatario si la cuenta tiene varios correos o ninguno, texto del mensaje y reintentos. | E-16 (sub-flujo C) |
| **Arranque de la tarea de vencimiento.** `utils.Load(taskFuncs)` se llama antes de crear la conexión a la base en `main.go`; hay que mover la llamada o armar el mapa después. Agregar la tarea exige reconstruir el servicio (`tasks.json` va incrustado). | E-20, E-21 |
| **Rendimiento.** Tamaño del lote (1.000), tiempo máximo por lote y por trabajo, y cuántos trabajos a la vez (1 por el pool de 2 conexiones): medir con la base real y con los formularios más grandes (Registro F2, 153 columnas; Seguimiento V.4). | E-16 |
| **Idempotencia del POST.** Si la red se corta después de crear el trabajo, reenviar podría crear dos. Se propone una cabecera `Idempotency-Key`. | E-06, E-16 |
| **Códigos sin texto.** Cerca de 20 códigos no tienen etiqueta confirmada (PEN-04): salen como «Otro (código xx)» hasta que el cliente los confirme. | [related-tables](related-tables.md) |
| **Fechas base nulas.** Un envío de formulario no tiene fecha de creación y las fechas base de Reporte y Registro no llevan zona horaria: ver reglas F4 y F12 del contrato. | [contrato](contrato-descargable.md) |
| **Mostrar «Disponible hasta».** La especificación dice fecha y hora; el prototipo muestra solo la fecha. | E-12 |
| **Umbral de «archivo grande».** El prototipo usa «más de 10.000» y la especificación «desde 10.000» (DEF-39). | E-15 |
| **Paginación y actualización de «Mis descargas».** Tamaño de página, control y si la lista se refresca sola. | E-12, E-19 |
| **Error al bajar un archivo.** Con una descarga por navegación, un error del servidor no se puede mostrar dentro de la pantalla; definir la experiencia. | E-11, E-13 |
| **401 o 403.** Salvia-KL responde 401 cuando falta el permiso; confirmar si se mantiene. | E-14 a E-19 |
