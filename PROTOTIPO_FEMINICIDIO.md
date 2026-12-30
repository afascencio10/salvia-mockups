# Prototipo · Módulo Familiares de víctimas de feminicidio

Pantallas navegables del módulo completo: desde el **reporte** de un posible caso hasta el **seguimiento recurrente**
con la familia, pasando por la **apertura** del caso, su **validación** y su **asignación** a un agente de familiares.
Todo con datos ficticios y sin servidor: el estado vive en el navegador.

> **De dónde sale.** La documentación de la carpeta «6. Familiares de víctimas de feminicidio» (guion, hoja de preguntas
> del registro y hoja de preguntas del seguimiento) y las decisiones del equipo de producto (notas N-01 a N-08, en
> [`DocsMD/feminicidio/notas-del-producto.md`](DocsMD/feminicidio/notas-del-producto.md)). Donde la documentación no
> alcanza se hizo la mejor deducción: está marcada como **deducción** y reunida en [Por definir](#por-definir).
>
> **Documentos del módulo.** Esta guía (estructura del prototipo), [`PANTALLAS.md`](PANTALLAS.md) (pantallas y rutas),
> [`ACCESOS_POR_ROL.md`](ACCESOS_POR_ROL.md) (qué ve cada rol), las
> [notas del producto](DocsMD/feminicidio/notas-del-producto.md) (decisiones, análisis y preguntas abiertas), las
> [historias simuladas](DocsMD/feminicidio/historias-simuladas.md) (seis recorridos con capturas) y el
> [diseño de la base de datos](DocsMD/feminicidio/base-de-datos/README.md) (las tablas para construir el módulo con servidor).

## Cómo probarlo

```bash
npm install
npm run dev        # http://localhost:5173/feminicidio  (redirige a la tabla de casos)
```

- **Barra «Prototipo»** al inicio de cada pantalla: elige con qué rol y con qué persona se prueba. Está sincronizada con el
  filtro «Filtrar por rol» del menú lateral. No hay autenticación: los permisos se simulan con esta barra.
- **Datos de ejemplo.** La primera vez que se abre, el módulo se llena con 11 casos y 15 reportes ficticios en todos los
  estados del flujo. Las fechas son relativas a «hoy» (reloj del navegador) y los códigos llevan el año en curso
  (`REP-AAAA-NNNN`, `FEM-AAAA-NNNN`).
- **Persistencia.** Todo lo que se haga se guarda en `localStorage` (clave `salvia-feminicidio-mockup-v1`) y sobrevive a
  recargar la página. El botón **«Restaurar datos de ejemplo»** de la barra borra los cambios y vuelve al estado inicial.
  Lo guardado con la versión anterior del modelo (estados «En registro inicial» y «En seguimiento») se convierte solo a «En atención».
  El estado es por navegador: no se sincroniza entre pestañas abiertas a la vez.
- **Recorrido sugerido (≈5 min).** *Agente Integral* → «Reportar feminicidio» → «Reportes de feminicidio» → «Abrir caso» ·
  *Supervisión* → «Casos de feminicidio» → «Validar» → «Asignar» · *Agente de familiares* → «Mis casos» → «Iniciar llamada»
  → en la misma llamada, secciones del registro (0.2 primero) y «Registrar seguimiento», en el orden que se quiera → «Finalizar llamada» → pestaña «Contactos» (ver las llamadas y programar el próximo contacto) → pestaña «Timeline».

## El flujo en una mirada

```mermaid
flowchart LR
  R[Reporte<br/>posible caso] -->|Agente Integral| A[Apertura del caso<br/>datos mínimos]
  R -.->|descartar con motivo| D[Reporte descartado]
  A --> V{Validación<br/>Supervisión}
  V -->|devolver con comentario| A
  V -->|validar| S[Asignación<br/>un solo agente de familiares]
  S --> L[Llamada con la familia<br/>modo edición activado]
  L --> G[Registro del caso<br/>13 secciones, en cualquier llamada]
  L --> Q[Seguimiento repetitivo<br/>desde la primera llamada, en paralelo]
  G -->|0.2 = No| C[Cerrado sin consentimiento]
  Q -->|concluye el ciclo| F[Ciclo concluido]
```

**Estados de un caso** (`caso.estado`):

| Estado | Qué significa | Cómo se llega | Quién actúa |
|---|---|---|---|
| `pendiente_validacion` | Abierto, a la espera de que la supervisión revise los datos mínimos | Apertura o reenvío de una apertura corregida | Supervisión |
| `devuelto` | La supervisión lo devolvió con un comentario | «Devolver» en la validación | Agente Integral (corrige y reenvía) |
| `validado` | Datos mínimos aprobados; falta asignarlo | «Validar» | Supervisión (asigna) |
| `asignado` | Tiene un único agente de familiares y espera el primer contacto | «Asignar» / «Reasignar» | Agente de familiares |
| `en_atencion` | Hubo contacto efectivo. El **registro del caso** (13 secciones) y el **seguimiento** avanzan **en paralelo**: ninguno espera al otro y completar el registro no cambia el estado (N-08) | Primera llamada efectiva | Agente de familiares |
| `cerrado_sin_consentimiento` | La familia no autorizó el registro (sección 0.2 = «No») | Guardar 0.2 con «No» | Supervisión puede reabrir |
| `ciclo_concluido` | El seguimiento declaró el fin del ciclo de atención | Cerrar un seguimiento con «concluye» = «Sí» | Supervisión puede reabrir |

## Roles y personas

| Rol de la barra | Qué hace en el prototipo | Personas ficticias |
|---|---|---|
| **Agente Integral** | Reporta, descarta reportes, abre casos (datos mínimos) y corrige las aperturas que la supervisión devuelve | Laura Peña · Camilo Duarte |
| **Supervisión** (de familiares) | Valida o devuelve, asigna (uno o varios casos), reasigna con motivo, reabre casos cerrados y ve toda la tabla | Carolina Ríos |
| **Agente de familiares** | Ve **sus** casos, inicia y finaliza llamadas, diligencia el registro y los seguimientos, agrega notas | Daniela Herrera · Julián Cárdenas · Marcela Ospina |

Los demás roles del menú lateral (Supervisor, Administrador, Enlace Territorial) solo ven los ítems que se les asignaron
(ver `ACCESOS_POR_ROL.md`); el resto de la lógica de roles es la de la barra.

## Pantallas

| Pantalla | Ruta | Quién la usa | Archivo |
|---|---|---|---|
| **Reportar un posible caso** (formulario de reporte) | `/feminicidio/reportar` | Agente Integral, Supervisión, Enlace Territorial | `ReportarFeminicidio.jsx` |
| **Reportes de feminicidio** (bandeja: por registrar · registrados · descartados) | `/feminicidio/reportes` | Agente Integral, Supervisión (lectura) | `ReportesFeminicidio.jsx` |
| **Apertura del caso** (formulario de registro, datos mínimos) | `/feminicidio/apertura/:reporteId` · `/feminicidio/apertura` (sin reporte previo) · `/feminicidio/apertura/corregir/:casoId` | Agente Integral | `AperturaCaso.jsx` |
| **Casos de feminicidio** (tabla de la supervisión: validar y asignar) | `/feminicidio/casos` | Supervisión | `CasosFeminicidio.jsx`, `ModalesSupervision.jsx` |
| **Mis casos de feminicidio** (lista del agente, con agenda de seguimientos) | `/feminicidio/mis-casos` | Agente de familiares | `MisCasosFeminicidio.jsx` |
| **Detalle del caso** con **timeline** | `/feminicidio/casos/:casoId` (`?tab=resumen\|registro\|contactos\|tareas\|timeline&sec=…`; los nombres anteriores —`seguimientos`, `gestiones`, `trazabilidad`— siguen funcionando) | Todos; edita solo el agente asignado | `DetalleCasoFeminicidio.jsx`, `detalle/*` |
| **Formulario de seguimiento** (repetitivo) | `/feminicidio/casos/:casoId/seguimiento` · `…/seguimiento/:segId` | Agente de familiares (edita) · todos (lectura) | `FormSeguimientoFeminicidio.jsx` |

### Entrada del caso

1. **Reporte.** Avisa a SALVIA de un *posible* caso. Pide pocos datos: canal por el que llegó, fecha y lugar del hecho,
   qué se sabe de lo ocurrido y dos alertas (niñas, niños y adolescentes sin cuidado de su madre; riesgo inmediato). Quién
   reporta y la identidad de la víctima son opcionales, porque a veces solo se conoce lo básico. Si el documento de la
   víctima ya existe en otro caso o reporte, el formulario lo avisa (no lo impide).
2. **Reportes de feminicidio.** El Agente Integral abre el caso desde un reporte («Abrir caso»; la apertura llega precargada
   con lo del reporte) o lo descarta con un motivo. También puede abrir un caso sin reporte previo.
3. **Apertura del caso.** Origen, datos de la mujer víctima, contacto de la familia, hechos y alertas. Con ella el caso
   queda *oficialmente abierto* en `pendiente_validacion` (N-02).
4. **Validación (Supervisión).** Antes de asignar (N-07), un cuadro muestra los datos y una lista de seis criterios de
   datos mínimos, avisa si hay otro caso con el mismo documento y permite **validar** (con prioridad normal o alta y un
   comentario opcional) o **devolver** (comentario obligatorio). Si se valida se puede seguir directo a asignar.
5. **Asignación (Supervisión).** Un solo agente de familiares por caso (N-06). La ventana marca al agente con «Menor carga»
   y a quien «Cubre el departamento». Se puede asignar **varios casos a la vez** desde la vista «Por asignar». «Reasignar»
   exige un motivo y conserva todo el historial.

La tabla **Casos de feminicidio** se organiza en seis vistas con su contador: *Por validar · Por asignar · Devueltos · En
atención · Cerrados · Todos*, con búsqueda («Buscar caso, nombre o documento») y filtro por agente.

### Detalle del caso (el centro del módulo)

Encabezado con la persona, el estado, las alertas (seguimiento vencido o próximo, registro pendiente, barreras abiertas,
huérfanas/os, riesgo, intentos fallidos) y el agente asignado, más la franja **«Dos avances en paralelo»**: el registro
(n de 13 secciones, con la siguiente sugerida) y el seguimiento (realizados y fecha del próximo). Debajo, la **franja de
llamada** (N-05), con «Ir al registro» y «Registrar seguimiento» para trabajar las dos cosas en la misma llamada, y cinco pestañas:

| Pestaña | Contenido |
|---|---|
| **Resumen** | Qué sigue según el estado, datos de la apertura, familia y contacto, avance por módulo y gestiones |
| **Registro del caso** | Las **13 secciones** del registro lineal y acumulativo (N-04, N-05): lista por módulo con su estado (sin iniciar · preguardada · completa · bloqueada), modo lectura o **modo edición** por sección, historial de cada sección y **«Ver cambios»** (antes → después) |
| **Contactos** | **Próximo contacto** y, debajo, una **card por cada llamada** con la familia, en vertical y de la **más antigua a la más reciente** (resultado, canal, duración, con quién, secciones editadas, resumen y el seguimiento que se hizo en ella). El agente asignado **programa contactos a futuro** («Programar contacto»: fecha, hora opcional, canal y para qué), los **reprograma** o los **cancela con motivo**; las cards de lo programado van al final, con su estado (en N días · hoy · vencido · cancelado). Una llamada efectiva cumple el contacto programado que ya tocaba. «Registrar seguimiento» sigue en la franja de la llamada en curso |
| **Tareas** | Las gestiones del caso como tareas, con el mismo diseño de la pestaña «Tareas» del Detalle del caso: secciones **Pendientes** y **Completadas** y una card por tarea (ícono, título, estado, descripción, responsable y «Gestionar», que lleva al seguimiento cuando hay una llamada en curso; «Ver el detalle» despliega las respuestas). Son tareas cada **barrera de acceso**, cada **medida de emergencia** (con su propio ciclo) y cada **momento de la acción simbólica**; una queda completada cuando está superada, implementada o finalizada. Al final, como consulta: la **ruta de atención institucional** (no es una tarea), la **validación de la supervisión** (cada decisión con quién, cuándo y su comentario) y los **agentes de familiares asignados** (el actual y los anteriores, con el motivo de cada reasignación) |
| **Timeline** | Todo lo que pasó con el caso, con quién y en qué llamada (ver abajo) |

**Timeline.** Con el mismo diseño de la pestaña «Timeline» del Detalle del caso: una línea vertical con un punto de color e
ícono por evento y una card con la etiqueta del tipo, la fecha y la hora, la descripción y quién lo hizo (👤), de la más
antigua a la más reciente (se puede invertir). Es solo la línea de tiempo del caso, con filtros por categoría —entrada,
supervisión, llamadas, contactos, registro, seguimiento, gestiones, cierre y notas—, por llamada y por texto; las gestiones de
un mismo seguimiento se agrupan en una card. El detalle de cada llamada vive en la pestaña **Contactos**; la validación de la
supervisión y las asignaciones viven en la pestaña **Tareas**. Cada evento enlaza a la sección o al seguimiento afectado. En la línea de tiempo se pueden
dejar **notas**, que quedan con el nombre de quien las escribe. Las ediciones de una sección guardan quién, cuándo, en qué
llamada y los cambios campo a campo (N-04).

### Llamada y modo edición (N-05)

El registro y el seguimiento **solo se editan dentro de una llamada**. «Iniciar llamada» pide el resultado (contacto
establecido o intento sin éxito: no contestó, ocupado o apagado, número errado, pidió llamar después), el canal y con quién
se habla; si hubo contacto, **activa el modo edición** y la franja muestra un cronómetro. «Finalizar llamada» lo apaga y
guarda un resumen opcional. Los intentos sin éxito quedan en la trazabilidad y el caso muestra «Sin contacto · N
intento(s) fallido(s)»; desde el **tercero seguido**, la franja de llamada sugiere avisar a la supervisión (Q-05).

### Registro lineal y acumulativo: 13 secciones

Se diligencia en cualquier llamada, también mientras ya se hace seguimiento (N-08), en el orden que permitan las precedencias (análisis A-01): la única que bloquea es 0.2; hasta que diga «Sí» solo se habilitan 0.1 y 0.2.

| Módulo | Secciones |
|---|---|
| **0 · Datos previos y consentimiento** | 0.1 Datos previos al contacto y acciones institucionales · **0.2 Consentimiento informado** |
| **1 · Datos iniciales e identificación** | 1.1 Familiar vocero/a (bloque: 1 o 2) · 1.2 Identificación de la mujer víctima |
| **2 · Acceso a justicia** | 2.1 Hechos del caso · 2.2 Presunto feminicida · 2.3 Proceso judicial |
| **3 · Huérfanas y huérfanos** | 3 Registro por cada huérfana/o (bloque; el total declarado debe coincidir con los registrados) |
| **4 · Medidas de emergencia y dependientes** | 4.1 Medidas de emergencia · 4.1.1 Acción simbólica (valoración inicial) · 4.2 Personas dependientes no huérfanas (bloque) |
| **5 · Análisis y plan** | 5.1 Resumen y análisis profesional · 5.2 Plan de acción general |

- **0.2 es la única compuerta.** Mientras no esté en «Sí», las demás secciones aparecen bloqueadas. Con «No» el formulario se
  cierra y el caso pasa a `cerrado_sin_consentimiento`, previa confirmación.
- Cada sección se puede **preguardar** (con faltantes) o **guardar** (completa). Al completarse las 13, el estado **no
  cambia** (el seguimiento ya venía corriendo en paralelo, N-08) y queda el evento «Registro del caso completo» en la
  trazabilidad. Las secciones completas se pueden seguir corrigiendo.
- **El seguimiento no depende de estas secciones**, salvo una pregunta: el grupo de «huérfanas y huérfanos» del módulo 1
  del seguimiento aparece cuando la sección 3 del registro tiene al menos una/o; el formulario avisa mientras 3 no se haya
  diligenciado.
- Las respuestas abren o cierran preguntas condicionales y las listas dependientes (departamento → municipio, sector →
  barreras). El máximo de personas voceras es 1 si en 0.2 se prefiere una sola vocería, y 2 en otro caso.
- Los campos obligatorios, las condiciones, los recordatorios para el agente y las opciones salen de la hoja de preguntas.

### Seguimiento repetitivo

Formulario de **7 módulos** que se llena en cada llamada de seguimiento, con un paso a paso lateral:

| Módulo | Contenido |
|---|---|
| 1 · Preguntas orientadoras | Guía para la conversación (generales, huérfanas/os y medidas de emergencia); no son obligatorias |
| 2 · Ruta de atención | Contacto con cada sector (salud, justicia, protección, educación, Ministerio Público, entidad territorial, sociedad civil, complementarias) |
| 3 · Barreras | Compuerta + bloque repetible de barreras; las ya registradas **no se borran**, cambia su estado |
| 4 · Medidas de emergencia | Compuerta + bloque repetible; cada medida tiene su propio ciclo |
| 5 · Acción simbólica | Alistamiento y tres momentos (5.1 a 5.5), plegables |
| 6 · Equipo EAIF | Actuaciones, observaciones, profesional y **próximo seguimiento** |
| 7 · Cierre | Si concluye el ciclo de atención y por qué |

Los módulos 2 a 5 **arrancan con lo ya registrado** (precarga desde las gestiones del caso) para actualizarlo en lugar de
repetirlo. Se puede **preguardar un borrador** y retomarlo en otra llamada; **«Guardar y cerrar»** valida, pide confirmación,
actualiza las gestiones y deja todo en la trazabilidad. Un seguimiento cerrado se consulta en modo lectura.

## Reglas del prototipo

| Regla | Origen |
|---|---|
| Primero un **reporte** (posible caso) y después el **registro** (apertura oficial del caso), en dos formularios distintos | Decidido · N-02 |
| El formulario de registro lo llena el **Agente Integral**; el caso queda en la tabla de casos de feminicidio | Decidido · N-01, N-02 |
| Pantalla de **lista** de casos de los agentes y pantalla de **detalle** del caso | Decidido · N-03 |
| Cada sección de preguntas vive en el detalle del caso, con **modo edición**; el sistema registra cuándo se editó | Decidido · N-04 |
| El modo edición está ligado a la **llamada**; registro **lineal y acumulativo** + seguimiento **repetitivo** | Decidido · N-05 |
| **Un solo** agente de familiares por caso | Decidido · N-06 |
| La supervisión **valida antes de asignar** (opción B) | Decidido · N-07 |
| Los «datos mínimos iniciales» de la apertura y los seis criterios de validación | Deducción (la documentación no lista campos) |
| El **registro del caso y el seguimiento avanzan en paralelo**: desde la primera llamada efectiva se puede registrar el seguimiento, sin consentimiento previo y sin registro completo, y las secciones del registro se diligencian en cualquier llamada, también mientras se hace seguimiento. Solo el consentimiento (0.2) condiciona las demás secciones | Decidido · N-08 (precedencias de A-01) |
| Próximo seguimiento sugerido a **+15 días** (editable) | Deducción (la documentación no define la periodicidad) |
| El agente **programa contactos a futuro** en la pestaña «Contactos»; el más cercano es el «próximo seguimiento» de las alertas y de «Mis casos». Si no hay ninguno, vale la fecha propuesta al cerrar el último seguimiento. Una llamada efectiva cumple el contacto vencido o de hoy más antiguo | Decidido · ajuste del prototipo |
| Desde el tercer intento seguido sin contacto se sugiere avisar a la supervisión | Deducción (ver Q-05) |
| Prioridad «alta» cuando se reporta riesgo inmediato; la supervisión puede cambiarla | Deducción |
| Cobertura territorial y carga de trabajo como ayuda para asignar | Deducción (la cobertura de cada persona es inventada) |
| Reabrir casos cerrados lo decide la supervisión; el caso vuelve a «En atención» con el mismo agente, con el registro y el seguimiento donde habían quedado | Deducción (ver Q-07) |
| Reglas de consistencia: el total de huérfanas/os y de dependientes debe coincidir con los registrados | Hoja de preguntas |

## Por definir

La documentación no responde esto; el prototipo adoptó el comportamiento indicado y lo deja a la vista (varias pantallas
lo señalan con un aviso «La documentación no define…»). Están numeradas igual que en
[`DocsMD/feminicidio/notas-del-producto.md`](DocsMD/feminicidio/notas-del-producto.md); Q-03 quedó resuelta con la nota N-07
y por eso no aparece.

| Código | Pregunta | Qué hace el prototipo |
|---|---|---|
| Q-01 | ¿Cómo se llaman los formularios? | «Reporte» y «Apertura del caso» (el registro de datos mínimos); «Registro del caso» es el registro lineal de 13 secciones |
| Q-02 | ¿El primer contacto y los datos iniciales ocurren en la misma llamada? | Pueden ser la misma o varias; el orden lo marcan las precedencias, empezando por 0.2 |
| Q-04 | ¿Todo reporte se convierte en registro? ¿Quién descarta? | El Agente Integral puede descartar con un motivo de una lista corta |
| Q-05 | ¿Qué pasa si el primer contacto falla? | Se registra cada intento y, desde el tercero seguido, se sugiere avisar a la supervisión; no hay un número oficial de intentos ni un estado de «contacto perdido» |
| Q-06 | ¿El seguimiento espera a que el registro esté completo? | No (N-08). Desde la primera llamada efectiva se puede registrar el seguimiento; completar las 13 secciones no cambia el estado y solo deja el evento «Registro del caso completo» |
| Q-07 | ¿En qué estado queda el caso si la familia no autoriza o el ciclo concluye? ¿Se reabre? | Estados `cerrado_sin_consentimiento` y `ciclo_concluido`; la supervisión puede reabrir con un motivo |
| Q-08 | ¿Cómo se modelan las gestiones con ciclo propio (barreras, medidas de emergencia, acción simbólica)? | Se actualizan solo desde el seguimiento; no se borran, cambian de estado y cada cambio queda en la trazabilidad |

Además, estos son **valores de demostración** que no vienen de la documentación:

- Los catálogos que las hojas dejan como «[Lista de …]» (departamentos, municipios, pueblos indígenas, equipo EAIF,
  entidades) se llenaron con valores colombianos de ejemplo en `src/data/feminicidio/catalogos.js`. No reutilizan los datos
  geográficos del resto del mockup.
- Todas las personas, documentos, teléfonos y hechos de los datos de ejemplo son ficticios.
- Las hojas se tradujeron a **151 campos de registro** (142 de la hoja, 5 calculados por el sistema como la edad al momento
  del hecho y 4 campos «Especifique…» añadidos) y a **100 campos de seguimiento** más dos bloques repetibles (13 campos por
  barrera y 8 por medida de emergencia). Los campos añadidos llevan la marca «añadida» en el formulario.

## Datos de ejemplo

| Caso | Estado | Qué permite probar |
|---|---|---|
| `FEM-AAAA-0001` Martha Lucía Rincón Pardo | `en_atencion` (Daniela) | Caso completo: 6 llamadas, 4 seguimientos, barrera abierta, 2 huérfanas/os, 52 eventos de trazabilidad |
| `…-0002` | `ciclo_concluido` | Cierre del ciclo y reapertura |
| `…-0003` | `en_atencion` (Julián) | Seguimiento **vencido** hace 5 días |
| `…-0004` | `cerrado_sin_consentimiento` | Cierre por 0.2 = «No» y reapertura |
| `…-0005` | `en_atencion` (Marcela), registro 5/13 | Registro a medias **y un seguimiento ya hecho** en la misma llamada (próximo en 5 días): los dos avances en paralelo; prioridad alta, riesgo inmediato y 2 intentos fallidos previos |
| `…-0006` | `devuelto` | Corregir y reenviar la apertura |
| `…-0007` | `asignado` (Daniela) | Primer contacto pendiente con un intento fallido |
| `…-0008`, `…-0009` | `validado` | «Por asignar» (la 0009 con prioridad alta) y asignación masiva |
| `…-0010`, `…-0011` | `pendiente_validacion` | Validar o devolver; comparten documento (aviso de duplicado) |

Reportes: `REP-AAAA-0012` a `0014` están **por registrar** y `0015` descartado; el resto ya se convirtió en caso.

## Archivos

```
src/
  components/feminicidio/
    ReportarFeminicidio.jsx  ReportesFeminicidio.jsx  AperturaCaso.jsx
    CasosFeminicidio.jsx     ModalesSupervision.jsx   MisCasosFeminicidio.jsx
    DetalleCasoFeminicidio.jsx  FormSeguimientoFeminicidio.jsx
    detalle/   TabResumen · TabRegistro · TabContactos · TabTareas · TabTimeline · ControlLlamada · Cambios
    campos/    CampoFormulario · BloqueRepetible · FormularioGrupos · LecturaCampos · utilCampos
    ui.jsx  estilos.js  rolesSidebar.js
  context/     FeminicidioContext.jsx · feminicidioCtx.js     (estado + persistencia en localStorage)
  data/feminicidio/
    registroSchema.js  seguimientoSchema.js  entradaSchema.js  catalogos.js   (esquemas de los formularios)
    logica.js   (validación, estado de las secciones, diferencias, alertas; funciones puras)
    store.js    (acciones del flujo como función pura: `aplicar(estado, acción)`)
    seed.js  personas.js
playwright/feminicidio-flujo.spec.js
```

`registroSchema.js` y `seguimientoSchema.js` se generaron a partir de las hojas de preguntas; cada campo conserva su
código de la hoja (por ejemplo `5.1.1`), su tipo, si es obligatorio, sus condiciones y su ayuda.

## Pruebas

`playwright/feminicidio-flujo.spec.js` (se ejecuta con `npm run test:e2e`; cada prueba parte de los datos de ejemplo):

1. **Recorrido completo:** reporte → apertura → validación → asignación → llamada → las 13 secciones → un seguimiento de los
   7 módulos → finalizar la llamada → eventos esperados en la trazabilidad.
2. La supervisión **devuelve** una apertura (con aviso de duplicado) y el Agente Integral la **corrige y reenvía**.
3. **Tres intentos fallidos** hacen aparecer la sugerencia de avisar a la supervisión y, sin consentimiento (0.2 = «No»),
   el caso se **cierra**.
4. **Reasignar** con motivo, **reabrir** un caso cerrado y **asignar varios casos a la vez**, con su rastro en la trazabilidad.
5. Los cambios **sobreviven a una recarga** y «Restaurar datos de ejemplo» los borra.

Con `FEM_SHOTS=/ruta/a/una/carpeta` la prueba guarda una captura de cada paso.

**Qué se verificó:** `npm run build` compila; el lint no reporta nada en los archivos del módulo (el repositorio ya traía 21
errores en archivos anteriores, que siguen igual); las 5 pruebas nuevas y las 161 que ya existían pasan en Chromium
(1440×900); se revisaron las capturas de todas las pantallas. **Qué no:** móvil y pantallas estrechas, otros navegadores,
auditoría de accesibilidad y uso con muchos casos.
