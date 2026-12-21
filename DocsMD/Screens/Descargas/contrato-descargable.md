# Contrato de un descargable

> **Para quién:** quien construye el recorrido compartido y quien agrega cada uno de los 11
> descargables de la pantalla «Descargas».
>
> **Qué dice:** qué escribe cada descargable (dos funciones y una definición), qué reglas debe
> cumplir cada pieza y qué le da ya el recorrido compartido, para que no lo reescriba.
>
> **Dónde encaja:** el recorrido paso a paso está en
> [E-16 · Generar un descargable](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md);
> las decisiones, en la [especificación](descargas-especificacion.md) (§5.6, DEC-20, y las fichas
> de cada descargable en §10); la tabla del trabajo, en [related-tables.md](related-tables.md).
>
> Los tipos están en Go porque Salvia-KL es Go (gin + gorm). Son una **propuesta**: lo
> obligatorio es el comportamiento, no los nombres. En el código de Salvia-KL los identificadores
> están en inglés; se pueden traducir sin cambiar nada de lo que sigue.

---

## 1. Qué escribe cada descargable y qué no

| Pieza | Quién la escribe | Qué hace |
| :--- | :--- | :--- |
| **Función 1 · obtener los datos** (`CountRows`, `FetchBatch` y `Resumen`) | Cada descargable | Con los filtros ya validados, cuenta los registros y lee el siguiente lote de su entidad principal; para el catálogo, informa cuántos registros hay y de qué fecha a qué fecha. |
| **Función 2 · escribir las columnas** (`BuildRows`) | Cada descargable | Convierte cada registro del lote en las celdas de sus columnas. |
| **Definición** (`Definicion()`) | Cada descargable (datos, no lógica) | Nombre, filtros con sus opciones, casillas, columnas y base del nombre del archivo. |
| Todo lo demás | **Recorrido compartido** | Permiso, validación, trabajo en la base de datos, cola, turno, archivo, CSV, avance, cierre, correo, errores, vencimiento. |

Un descargable nuevo se agrega escribiendo esas tres piezas y registrándolo. No se toca el
controlador, el servicio, el ejecutor, el escritor de CSV ni el correo.

Qué hace cada pieza del recorrido compartido está en
[E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) (cuadro «Qué es
compartido y qué es propio») y en la especificación §5.6.

---

## 2. Los tipos que comparten el recorrido y los descargables

```go
package download

import (
	"context"
	"time"

	"gorm.io/gorm"
)

// Alcance de los datos. Hoy siempre nacional (DEC-13); el rol `en` se suma pasando su departamento.
type Alcance struct {
	Tipo          string   // "nacional" | "departamento"
	Departamentos []string // vacío si Tipo == "nacional"
}

// Consulta es la solicitud ya validada y tipada: la ÚNICA entrada de las dos funciones.
// La arma el recorrido compartido (E-15 y E-16) y la reconstruye desde la fila del trabajo
// (E-16, fase 2).
type Consulta struct {
	DescargableID     int
	// FormKey: solo el 8. primer_contacto | primera_atencion | atencion_psicosocial | cierre_psicosocial
	FormKey           string
	Filtros           map[string]Valor // solo filtros ACTIVOS; clave = id del filtro («D1-02»)
	TodoElDescargable bool             // «Descargar todo»: sin rango ni filtros avanzados
	IncluirBorradores bool             // casilla del descargable 3
	IncluirPrueba     bool             // casilla del descargable 6
	Alcance           Alcance
	Corte             time.Time // fecha base <= Corte (DEF-09); en el conteo previo es «ahora»
}

// Valor es el valor tipado de un filtro: viene lleno solo el campo del control del filtro.
type Valor struct {
	Rango   *Rango   // control «rango»
	Lista   []string // controles «multi» y «busqueda»: códigos de las opciones
	Unica   string   // control «unica»
	SiNo    string   // control «sino»: "si" | "no" (con «todos» el filtro no está activo)
	Cascada *Cascada // control «cascada»
}

// Rango: días civiles de Colombia a las 00:00:00 (America/Bogota); nil = sin límite de ese lado.
type Rango struct{ Desde, Hasta *time.Time }

type Cascada struct {
	Departamento string   // código DIVIPOLA; "" = sin restricción
	Municipios   []string // vacío = todos los municipios del departamento
}

// Cursor: posición del último registro leído (paginación por llave). Solo el recorrido lo guarda.
type Cursor struct {
	FechaBase time.Time // fecha base EFECTIVA (ver regla F4)
	ID        int64
}

// Registro: lo que FetchBatch devuelve por cada fila del archivo. Cada descargable define el suyo.
type Registro interface {
	Clave() (fechaBase time.Time, id int64)
}

type Lote struct {
	Registros []Registro
	Siguiente *Cursor // clave del último registro; nil si el lote vino vacío
	Fin       bool    // true si vinieron menos registros que el máximo: no hay más lotes
}

// Fila: una celda por columna, ya convertida a texto (el escritor CSV pone las comillas).
type Fila []string

// ResumenBase: lo que el catálogo (E-14) muestra de un descargable en el paso 1 de la pantalla.
type ResumenBase struct {
	// Total: registros que hay, con alcance, borrado lógico y casillas por defecto, como «Descargar todo».
	Total int64
	// Sesiones: solo el 8. Todas las sesiones psicosociales, con o sin formulario (Total cuenta las
	// que tienen formulario).
	Sesiones int64
	Desde    *time.Time // primera fecha base (nil si no hay registros con fecha)
	Hasta    *time.Time // última fecha base
}

type Descargable interface {
	Definicion() Definicion

	// FUNCIÓN 1 · obtener los datos
	CountRows(ctx context.Context, db *gorm.DB, q Consulta) (int64, error)
	FetchBatch(ctx context.Context, db *gorm.DB, q Consulta, desde *Cursor, max int) (Lote, error)
	Resumen(ctx context.Context, db *gorm.DB, a Alcance) (ResumenBase, error) // solo para el catálogo

	// FUNCIÓN 2 · escribir las columnas
	BuildRows(ctx context.Context, db *gorm.DB, q Consulta, lote Lote) ([]Fila, error)
}
```

---

## 3. Función 1 · obtener los datos

`CountRows` cuenta, `FetchBatch` lee un lote y `Resumen` informa el total y el rango de fechas
para el catálogo. Las tres salen de **la misma** función privada que arma la consulta base
(`base(db, q)`): así el número que vio la persona en el catálogo y en la ventana de confirmación
y las filas del archivo coinciden.

### 3.1 Reglas

| # | Regla | Por qué |
| ---: | :--- | :--- |
| F1 | **Un solo predicado.** `CountRows`, `FetchBatch` y `Resumen` parten de la misma `base(db, q)`. Nunca se repiten los filtros en dos lugares. | El conteo de [E-15](Flujos/flow-E15-cuando-recibe-la-solicitud-de-conteo.md) y las filas de E-16 deben coincidir. |
| F2 | **Una fila de salida por registro devuelto.** La entidad principal define la fila (`FilaPor`). Las tablas hijas no multiplican filas: se resumen en columnas (conteos, última fecha, listas) dentro de `BuildRows`. | Spec §5.3, paso 4. |
| F3 | **Orden y cursor por llave.** Siempre `ORDER BY <fecha base efectiva>, <id>` y, desde el segundo lote, `(fecha, id) > (cursor.fecha, cursor.id)` con comparación de fila. Nunca `OFFSET`. | DEF-08 y DEF-27: cada lote es una consulta corta e independiente y repetir un lote con el mismo cursor devuelve lo mismo. |
| F4 | **Fecha base efectiva.** Las columnas de fecha base del Reporte y del Registro son `NOT NULL`; en los descargables 4 a 11 son nulables (`created_at`, verificado el 21-dic-2026; hoy hay 1 envío de formulario sin fecha). El orden y el cursor usan `COALESCE(fecha, '1970-01-01')`; el rango obligatorio deja afuera lo que no tiene fecha y «Descargar todo» lo incluye (sale primero). | Con nulos, la comparación de fila `(fecha, id) > …` pierde o repite filas sin avisar. |
| F5 | **Lote corto.** Una sola consulta, como máximo `max` filas (1.000 por defecto), sin transacción abierta entre lotes y sin bloqueos (`FOR UPDATE`). Usa el `ctx` que trae el tiempo máximo del lote. | El grupo de conexiones es de 2 y el pooler de Supabase corta las consultas largas (Apéndice H, R-04). |
| F6 | **Combinación de filtros.** Y entre filtros distintos; O dentro de una selección múltiple; sin selección = sin restricción. «(Sin dato)» trae los registros con el campo vacío o sin fila relacionada. Lo que se compara es el **código** guardado, nunca el texto de la etiqueta. | Spec §8.1, reglas 3, 4 y 22. |
| F7 | **«Descargar todo».** Con `q.TodoElDescargable` no se aplican el rango ni los filtros avanzados. Sí se aplican alcance, borrado lógico, casillas, corte y, en el descargable 8, el tipo de formulario. | DEC-10, DEF-11. |
| F8 | **Alcance siempre.** Se aplica `AplicarAlcance(tx, q.Alcance)` aunque hoy sea «nacional» y no filtre nada. | DEC-13: sumar el rol `en` no obliga a rehacer las consultas. |
| F9 | **Borrado lógico.** Si la definición declara `ColumnaBorrado`, se exige `columna IS NULL` siempre y sin opción de incluirlos. Los descargables 4 a 11 tienen `deleted_at`; `victim_contact` y `victim_case` (1 a 3) no tienen esa columna y la definición la deja vacía. | DEF-14. Verificado en el esquema el 21-dic-2026. |
| F10 | **Casillas.** Por defecto no salen los casos en estado «Borrador» (descargable 3) ni las remisiones de prueba, equipo `seed-rme` (descargable 6). Con la casilla marcada sí salen. Las opciones de filtro ligadas a una casilla (`Requiere`) solo llegan si la casilla está marcada: lo valida [E-16, sub-flujo A](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md). | DEF-13. |
| F11 | **Corte.** Se exige `fecha base <= q.Corte` sobre la misma columna del orden. | DEF-09: los registros creados después de que empieza el trabajo no entran. |
| F12 | **Fecha según el tipo de columna.** Cada tipo se compara distinto (tabla 3.2). Se convierten los **límites**, nunca la columna. | Spec §8.1, regla 6. |
| F13 | **Solo lectura.** Nunca escribe en la base ni cambia estados. Una lectura que falla se puede repetir con el mismo cursor sin efectos. | Es lo que hace seguro el reintento de [E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) (paso L1). |
| F14 | **Errores sin datos.** El error que devuelve no incluye valores de filas ni de filtros; solo el error técnico del driver y el nombre de la consulta. El trabajo lo guarda en `error`. | DEC-17 y regla de datos personales del repositorio. |
| F15 | **Cancelable.** Respeta el `ctx`: si vence o se cancela, devuelve su error y no sigue. | Tiempo máximo del lote y del trabajo; apagado del servicio. |

### 3.2 Las comparaciones de fecha

La fecha base es de un solo tipo por descargable; los otros tipos aparecen en filtros de fecha
secundarios. En la v1 se necesitan los tres primeros; los otros dos quedan listos para los
filtros opcionales que no se publican.

| Tipo de columna | Dónde se usa | Cómo se arman los límites | Ayuda |
| :--- | :--- | :--- | :--- |
| `timestamp` sin zona (ya guarda la hora de Colombia) | Fecha base de los descargables 1, 2 y 3 | `col >= 'AAAA-MM-DD 00:00:00' AND col < '<hasta + 1 día> 00:00:00'`. Sin convertir. | `RangoSinZona` |
| `timestamptz` (instante) | Fecha base de los descargables 4 a 11 | Los mismos límites, interpretados en hora de Colombia (UTC-5) y pasados como instante. | `RangoConZona` |
| `date` | Fecha de los hechos (D2-22, D3-06) | `col >= desde AND col <= hasta`. | `RangoFecha` |
| Fecha pura a las 00:00 UTC | Fecha programada de seguimientos y sesiones (opcional, no publicado) | Se compara el día UTC. | `RangoDiaUTC` |
| Texto `AAAA-MM-DD` | Fecha de la barrera (opcional, no publicado) | `CASE WHEN col ~ '^\d{4}-\d{2}-\d{2}$' THEN col::date END` entre los límites; el `CASE` evita que falle con un texto mal formado. | `RangoTextoISO` |

El límite superior siempre es **exclusivo** del día siguiente a «Hasta»: un registro de las 23:59:59
del último día entra y uno de las 00:00:00 del día siguiente no. Con `timestamptz`, 22:00 en
Bogotá es 03:00 UTC del día siguiente: por eso se convierte el límite y no la columna.

---

## 4. Función 2 · escribir las columnas

`BuildRows` recibe el lote que acaba de leer `FetchBatch` y devuelve una fila de celdas por registro.

### 4.1 Reglas

| # | Regla | Por qué |
| ---: | :--- | :--- |
| B1 | **Forma de la salida.** `len(filas) == len(lote.Registros)` y cada fila tiene exactamente `len(Definicion().Columnas(q.FormKey))` celdas, en el orden de la definición. El recorrido lo comprueba en cada lote; si no coincide, el trabajo falla (es un error de programación). | Un desfase de columnas daña el archivo entero y no se ve hasta que alguien lo abre. |
| B2 | **Sin consultas por fila.** Cada tabla relacionada se resuelve con **una** consulta por lote: `WHERE <llave> IN (llaves del lote)`, y el resultado se indexa en un mapa. Prohibido consultar dentro del ciclo de filas (N+1). | El pool es de 2 conexiones; spec §5.3, paso 4. |
| B3 | **Llaves de enlace.** No todas las tablas enlazan por el mismo tipo de llave. En el Reporte, las extensiones 1:1 y los casos enlazan por el **id numérico** (`victim_contact_id`) y los intentos de contacto por el **código de texto** (`victim_contact_i_code`; verificado: 29 de 29 intentos coinciden por código y 0 por id). El `Registro` trae las dos llaves y cada consulta usa la que corresponde. | Un `IN` con el tipo equivocado no falla: devuelve vacío. |
| B4 | **Texto, no códigos.** Todo código se traduce con la tabla de etiquetas (`Etiquetas.Texto(catalogo, codigo)`). Un código sin texto confirmado sale como «Otro (código xx)». | §7 y DEF-16. |
| B5 | **Formato de cada tipo.** Fecha-hora `AAAA-MM-DD HH:MM:SS` en hora de Colombia; fecha `AAAA-MM-DD`; hora `HH:MM`; números con punto decimal y sin separador de miles; Sí/No como «Sí» o «No»; listas con los textos separados por «; »; texto libre tal cual (incluye saltos de línea). Se usan las ayudas de formato, no se formatea a mano. | Spec §7 y DEF-15. |
| B6 | **Vacíos.** Celda vacía (`""`): nunca «NULL», «nil» ni una fecha cero. Una columna sin fuente en la base (DEF-33) devuelve siempre `""`. | Spec §7. |
| B7 | **Bloques repetidos y preguntas dinámicas.** No se aplanan: se escribe la cantidad de entradas (DEC-15). Las respuestas de los formularios dinámicos (`answer`) se cargan por lote, `WHERE <envío> IN (envíos del lote)`, y se arman en un mapa pregunta → valor (R-07). | Descargables 4 y 8. |
| B8 | **Valores escritos de dos formas.** Se unen en un solo texto (realizado/realizada, agendada/programada, mi_salvia/misalvia, ACTIVE/abierto…). | DEF-36. |
| B9 | **Sin efectos.** No escribe en la base, no cambia el `lote` ni guarda estado entre lotes. Llamarla dos veces con el mismo lote da lo mismo. | Hace seguro el reintento y facilita probarla. |
| B10 | **No escapa CSV.** La celda es el texto tal cual; las comillas, comas y saltos de línea los resuelve el escritor compartido. | Una sola implementación del formato (PEN-13 incluida). |
| B11 | **Datos personales.** Se escriben en el archivo (DEC-17) pero no en logs ni en mensajes de error (F14). | Regla de datos personales del repositorio. |
| B12 | **Columnas que dependen del formulario.** En el descargable 8 el conjunto de columnas cambia con `q.FormKey`; el bloque común va primero. `BuildRows` siempre mira `Columnas(q.FormKey)`. | DEC-16, DEF-30. |

### 4.2 Orden de las listas

Las listas de selección múltiple se escriben ordenadas por el orden del catálogo (el de la
tabla de etiquetas), no por el orden en que la base las devuelve. Así dos descargas con los mismos
datos dan el mismo archivo. Ver los pendientes al final.

---

## 5. La definición del descargable (datos, no lógica)

La definición es la **única fuente** de lo que la pantalla muestra y de lo que el servidor
valida: el catálogo ([E-14](Flujos/flow-E14-cuando-recibe-la-solicitud-del-catalogo.md)) se arma
con ella y la validación de [E-15](Flujos/flow-E15-cuando-recibe-la-solicitud-de-conteo.md) y
[E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) (sub-flujo A)
la lee. Así la pantalla y el servidor no pueden discrepar.

```go
type Definicion struct {
	ID                      int
	Nombre                  string   // «Reporte»
	Descripcion             string   // una línea, para el paso 1 de la pantalla
	FilaPor                 string   // «1 fila por reporte»
	FechaBase               FechaBase
	ColumnaBorrado          string   // «deleted_at»; vacío si la tabla no tiene borrado lógico (1 a 3)
	Casilla                 *Casilla // nil salvo en el 3 (borradores) y el 6 (datos de prueba)
	Filtros                 []Filtro
	FormKeys                []Opcion // solo el 8: los cuatro tipos de formulario
	ContieneDatosPersonales bool     // true en los 11 (DEC-17)
	ArchivoBase             func(formKey string) string // «reporte» | «formulario_primer_contacto»
	Columnas                func(formKey string) []Columna
}

type FechaBase struct {
	Etiqueta string   // «Fecha de creación del reporte»: la pantalla la usa en el texto de ayuda del rango
	Columna string    // «vc.victim_contact_creation_date»
	ID      string    // columna de desempate: «vc.victim_contact_id»
	Tipo    TipoFecha // TimestampSinZona | TimestampConZona | Fecha | DiaUTC | TextoISO
}

type Casilla struct {
	Clave     string // "borradores" | "prueba"
	Etiqueta  string // «Incluir borradores»
	Registros int    // cuántos registros se excluyen por defecto (lo muestra la pantalla)
	Aplicar   func(tx *gorm.DB, incluir bool) *gorm.DB
}

type Filtro struct {
	ID           string // «D1-02»
	Etiqueta     string
	Obligatorio  bool
	Control      string // rango | multi | busqueda | unica | sino | cascada
	Familia      string // para agrupar en la pantalla («Estado», «Fecha de creación»…)
	Sensibilidad string // «General» en los 69 filtros de la v1
	Regla        string // texto que explica cómo se aplica; lo muestra la pantalla
	Columna      string // filtro simple: columna que se compara con el código
	Aplicar      func(tx *gorm.DB, v Valor, q Consulta) *gorm.DB // filtro no simple (EXISTS, puente, COALESCE)
	Opciones     func(ctx context.Context, db *gorm.DB, a Alcance) ([]Opcion, error)
}

type Opcion struct {
	Valor     string // código que se compara
	Etiqueta  string // texto en español
	Registros int    // cuántos registros tiene la opción
	SinDato   bool   // es la opción «(Sin dato)»
	Requiere  string // casilla que la habilita («borradores», «prueba») o ""
}

type Columna struct {
	Encabezado   string
	Prioridad    string // Esencial | Recomendada | Opcional
	Tipo         string // texto | numero | fecha | fecha-hora | hora | si-no | lista | lista-multiple | conteo
	DatoPersonal string // "" | Identificable | Sensible
}
```

Cómo se corresponden los controles de la pantalla con el valor que llega a las funciones:

| Control (`Filtro.Control`) | Lo que manda el front en `filtros[id]` | `Valor` | Filtro activo cuando… |
| :--- | :--- | :--- | :--- |
| `rango` | `{ "desde": "AAAA-MM-DD", "hasta": "AAAA-MM-DD" }` (`""` = sin límite) | `Rango` | tiene `desde` o `hasta`; el obligatorio siempre está activo |
| `multi`, `busqueda` | `["valor", …]` | `Lista` | la lista no está vacía |
| `unica` | `"valor"` | `Unica` | no es `""` |
| `sino` | `"todos"` \| `"si"` \| `"no"` | `SiNo` | es `"si"` o `"no"` |
| `cascada` | `{ "dep": "05", "muns": ["05001"] }` | `Cascada` | `dep` no es `""` |

Los filtros inactivos no se guardan en el trabajo ni llegan a las funciones. El tipo de
formulario del descargable 8 (filtro `D8-02`, `unica` obligatoria) viaja dentro de `filtros`,
pero el servidor lo pasa a `Consulta.FormKey` y lo saca de `Consulta.Filtros`.

---

## 6. Lo que ya da el recorrido compartido

Todo esto se escribe **una sola vez** y lo usan los 11 descargables.

| Ayuda | Qué hace | La usan |
| :--- | :--- | :--- |
| `Registry.Register(d)` / `Get(id)` / `Listar(rol)` | Catálogo de descargables registrados al arrancar. | E-14, E-15, E-16 |
| `Validar(def, req)` | Validaciones de la solicitud en el servidor (DEF-38). | E-15, E-16 |
| `NormalizarFiltros(def, req)` | Descarta filtros inactivos, aplica «Descargar todo» y separa el tipo de formulario. | E-15, E-16 |
| `ResumirFiltros(def, q)` | Arma `filters_summary` (etiqueta y texto de cada filtro activo). | E-16 |
| `AplicarAlcance`, `AplicarCorte`, `AplicarBorrado` | Predicados comunes de la función 1. | Función 1 |
| `AplicarCursor`, `FechaBaseEfectiva`, `ArmarLote` | Paginación por llave y armado del `Lote`. | Función 1 |
| `RangoSinZona`, `RangoConZona`, `RangoFecha`, `RangoDiaUTC`, `RangoTextoISO` | Las cinco comparaciones de fecha (tabla 3.2). | Función 1 |
| `ListaEn`, `ListaConSinDato`, `SiNoExiste` | Filtros de lista, con «(Sin dato)», y de existencia. | Función 1 |
| `CargarPorLlave[T]` | Una consulta por tabla y por lote, devuelta como `map[llave][]T`. | Función 2 |
| `Etiquetas.Texto`, `SiNo`, `Fecha`, `FechaHora`, `Hora`, `Numero`, `Lista`, `Primero` | Formato de celdas (reglas B4 a B6). | Función 2 |
| `csvwriter` | BOM, comillas, comas, CRLF, celdas vacías y, si se decide, protección contra fórmulas (PEN-13). | Pipeline |
| `Pipeline.Execute` | El ciclo de lotes: lee, convierte, escribe, avanza. | Runner |
| `Runner` | Cola en el proceso, turno global, reclamo, estados, cierre y fallo. | E-16, E-21 |
| `Mailer.AvisoListo(job)` | Aviso por correo con el envío que ya existe (`utils.EMail`). | Runner |
| `Expirador`, `Recuperador` | Tarea de vencimiento ([E-20](Flujos/flow-E20-cuando-llega-la-hora-de-la-tarea-de-vencimiento.md)) y recuperación al arrancar ([E-21](Flujos/flow-E21-cuando-arranca-el-servicio.md)). | Servicio |
| `JobRepository` | Acceso a la tabla de trabajos (`salvia.download_job`). | Todos los endpoints |

### 6.1 El ciclo compartido (esqueleto)

Es lo único que llama a las dos funciones. Ningún descargable lo reimplementa.

```go
func (p *Pipeline) Execute(ctx context.Context, job Job) (Resultado, error) {
	d, ok := p.Registry.Get(job.DownloadKey)
	if !ok {
		return Resultado{}, errDescargableDesconocido
	}
	q := job.Consulta()                       // reconstruida desde la fila del trabajo, con su corte
	cols := d.Definicion().Columnas(job.FormKey)

	w, err := p.Archivos.Crear()              // nombre aleatorio .csv.part, 0600, O_EXCL
	if err != nil {
		return Resultado{}, err
	}
	defer w.Abortar()                         // borra el archivo parcial si no se llegó a Cerrar()
	w.EscribirBOM()
	w.EscribirFila(Encabezados(cols))

	var cur *Cursor
	var escritas int64
	for {
		lote, err := p.conReintento(ctx, func(ctx context.Context) (Lote, error) {
			return d.FetchBatch(ctx, p.DB, q, cur, p.Config.BatchSize) // FUNCIÓN 1
		})
		if err != nil {
			return Resultado{}, err
		}
		if len(lote.Registros) == 0 {
			break
		}
		filas, err := d.BuildRows(ctx, p.DB, q, lote) // FUNCIÓN 2
		if err != nil {
			return Resultado{}, err
		}
		if err := validarForma(filas, len(lote.Registros), len(cols)); err != nil { // regla B1
			return Resultado{}, err
		}
		if err := w.EscribirFilas(filas); err != nil {
			return Resultado{}, err
		}
		escritas += int64(len(filas))
		cur = lote.Siguiente
		_ = p.Repo.ActualizarAvance(ctx, job.ID, escritas)
		if err := ctx.Err(); err != nil {      // tiempo máximo del trabajo o apagado
			return Resultado{}, err
		}
		if lote.Fin {
			break
		}
	}
	ruta, tam, err := w.Cerrar()              // flush, fsync, cerrar y renombrar .part → .csv
	return Resultado{Filas: escritas, Ruta: ruta, Tamano: tam}, err
}
```

Lo que rodea a este ciclo (reclamar el trabajo, pasar a «listo», liberar el turno, el correo, el
fallo) está en [E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md),
fase 2, y también es compartido.

---

## 7. Los once descargables

La ficha completa de cada uno (filtros, opciones, las columnas y sus fuentes) está en la
[especificación](descargas-especificacion.md), §10. Esta tabla resume lo que importa para las dos
funciones. Todas las tablas están en el esquema `salvia`.

| N.º | Descargable | Entidad principal | Fecha base (tipo) | Borrado lógico | Casilla | Base del archivo | Columnas · filtros | Qué hay que cuidar en las dos funciones |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Reporte | `victim_contact` | `victim_contact_creation_date` (sin zona, `NOT NULL`) | No tiene | — | `reporte` | 39 · 4 | Extensiones 1:1 (`victim_contact_form1`, `_form2`, `_form2_v2`) por id; puente de «Ajuste razonable»; intentos de contacto por **código**; casos hijos por id; varios `COALESCE` entre formulario v1 y v2. |
| 2 | Registro · Formulario 1 | `victim_case` | `victim_case_creation_date` (sin zona, `NOT NULL`) | No tiene | — | `registro_formulario1` | 79 · 11 | Solo los casos con Formulario 1; códigos cortos del catálogo (`ra`, `cd`, `f`…) a texto con la tabla de etiquetas; la edad se calcula desde la fecha de nacimiento. |
| 3 | Registro · Formulario 2 | `victim_case` | igual que el 2 | No tiene | «Incluir borradores» (206 casos en «Borrador») | `registro_formulario2` | 153 (160) · 12 | Solo los casos con Formulario 2; cada columna de selección apunta a `victim_case_form2_enums` (937 filas, 77 categorías); es el archivo más ancho: medir el tamaño del lote. |
| 4 | Seguimiento V.4 | `follow_up_v2` | `form_submission.created_at` (con zona, nulable) | `deleted_at` | — | `seguimiento_v4` | 69 (99) · 8 | La fecha base está en el envío del formulario (unión con `form_submission`); solo el formulario V.4; respuestas en `answer`, una pregunta por columna; bloques repetidos como conteo; R-07. |
| 5 | Remisiones a Psicosocial | `psychosocial_support` | `created_at` (con zona, nulable) | `deleted_at` | — | `remisiones_psicosocial` | 43 · 5 | Una fila por remisión (DEF-34); tipo y estado mezclados, se normalizan (DEF-36); 1 remisión con año 0001 no sale en ningún rango. |
| 6 | Remisiones a Medidas de emergencia | `emergency_measure_referral` | `created_at` (con zona, nulable) | `deleted_at` | «Incluir datos de prueba» (17, equipo `seed-rme`) | `remisiones_medidas_emergencia` | 38 · 5 | 18 estados agrupados por etapa (DEF-21); las medidas se resumen en conteos; el detalle sale en el 9. |
| 7 | Notificaciones | `entity_letter` | `created_at` (con zona, nulable) | `deleted_at` | — | `notificaciones` | 43 · 5 | 38 % de los oficios sin entidad: unión externa; la fecha de radicación solo se infiere del historial (PC-35). |
| 8 | Formularios psicosociales | `team_contact` | `created_at` (con zona, nulable) | `deleted_at` | — | `formulario_<tipo>` (4 archivos) | 85 · 84 · 77 · 77 · 5 | Un `form_key` por trabajo: `Columnas(formKey)`; solo las sesiones con formulario (232 de 298); respuestas en `answer`; bloques repetidos como conteo. |
| 9 | Medidas de emergencia concretas | `emergency_measure` | `created_at` (con zona, nulable) | `deleted_at` | — | `medidas_emergencia` | 34 · 5 | Una fila por medida, con el contexto del caso (DEF-31). |
| 10 | Barreras | `barrier_v2` | `created_at` (con zona, nulable) | `deleted_at` | — | `barreras` | 49 · 4 | Listas de códigos separados por coma, a texto con la tabla de etiquetas; el filtro territorial usa la ubicación del caso; el estado se normaliza. |
| 11 | Entidades en la ruta | `entity_case` | `created_at` (con zona, nulable) | `deleted_at` | — | `entidades_ruta` | 42 · 5 | Una fila por entidad (sede); las obligaciones (324) van en conteos; 11 vínculos apuntan a una sede que ya no existe: unión externa. |

---

## 8. Ejemplo trabajado · descargable 1 (Reporte)

**Es ilustrativo.** Los nombres de tablas y columnas salen de la ficha §10.1 de la especificación y
del esquema verificado el 21-dic-2026; la sintaxis de Go es una propuesta. Muestra los patrones
difíciles de los 11: columna simple, columna sin fuente, texto de catálogo, selección múltiple por
puente, `COALESCE` entre dos tablas 1:1, resumen de una tabla hija por otro tipo de llave y marca
de existencia. Las 39 columnas siguen el mismo patrón, en el orden y con los encabezados de §10.1.

### 8.1 Función 1

```go
type reporte struct{}

type reporteRegistro struct {
	ID       int64     // victim_contact_id (llave numérica)
	Codigo   string    // victim_contact_i_code (llave de texto: la usan los intentos de contacto)
	Creacion time.Time // victim_contact_creation_date (hora de Colombia, sin zona)
	Estado   string    // victim_contact_status: v | i
	DescEst  string    // victim_contact_status_description
	Nombres  string    // victim_contact_names
	Apellidos string   // victim_contact_last_names
}

func (r reporteRegistro) Clave() (time.Time, int64) { return r.Creacion, r.ID }

// base: el predicado que comparten el conteo y los lotes (regla F1).
func (reporte) base(db *gorm.DB, q Consulta) *gorm.DB {
	tx := db.Table("salvia.victim_contact AS vc")
	tx = AplicarAlcance(tx, q.Alcance)                                       // F8: hoy no filtra
	tx = AplicarCorte(tx, "vc.victim_contact_creation_date", q.Corte)         // F11
	// F9: victim_contact no tiene borrado lógico; no hay nada que excluir
	if q.TodoElDescargable {                                                 // F7
		return tx
	}
	f := q.Filtros
	tx = RangoSinZona(tx, "vc.victim_contact_creation_date", f["D1-01"].Rango) // D1-01 obligatorio (F12)
	tx = ListaEn(tx, "vc.victim_contact_status", f["D1-02"].Lista)             // D1-02 estado (O entre opciones)
	tx = SiNoExiste(tx, f["D1-03"].SiNo, // D1-03 ¿generó un caso?: existencia, no es una columna
		"SELECT 1 FROM salvia.victim_case c WHERE c.victim_case_victim_contact = vc.victim_contact_id")
	tx = aplicarTipoDeReporte(tx, f["D1-04"].Lista)                            // D1-04, con «(Sin dato)»
	return tx
}

func (r reporte) CountRows(ctx context.Context, db *gorm.DB, q Consulta) (int64, error) {
	var n int64
	err := r.base(db.WithContext(ctx), q).Count(&n).Error
	return n, err
}

// Resumen: para el catálogo. Misma base que el conteo, con «Descargar todo» (sin rango ni filtros).
func (r reporte) Resumen(ctx context.Context, db *gorm.DB, a Alcance) (ResumenBase, error) {
	var res ResumenBase
	q := Consulta{DescargableID: 1, Alcance: a, TodoElDescargable: true}
	err := r.base(db.WithContext(ctx), q).
		Select("COUNT(*) AS total, "+
			"MIN(vc.victim_contact_creation_date) AS desde, "+
			"MAX(vc.victim_contact_creation_date) AS hasta").
		Scan(&res).Error
	return res, err
}

func (r reporte) FetchBatch(ctx context.Context, db *gorm.DB, q Consulta, desde *Cursor, max int) (Lote, error) {
	var regs []reporteRegistro
	tx := r.base(db.WithContext(ctx), q)
	tx = AplicarCursor(tx, "vc.victim_contact_creation_date", "vc.victim_contact_id", desde) // F3
	err := tx.Select(`vc.victim_contact_id AS id, vc.victim_contact_i_code AS codigo,
	                  vc.victim_contact_creation_date AS creacion, vc.victim_contact_status AS estado,
	                  vc.victim_contact_status_description AS desc_est,
	                  vc.victim_contact_names AS nombres, vc.victim_contact_last_names AS apellidos`).
		Order("vc.victim_contact_creation_date, vc.victim_contact_id").
		Limit(max).Scan(&regs).Error // F5: una consulta corta
	if err != nil {
		return Lote{}, err
	}
	return ArmarLote(regs, max), nil // Siguiente = clave del último; Fin = len(regs) < max
}
```

### 8.2 Función 2

```go
func (r reporte) BuildRows(ctx context.Context, db *gorm.DB, q Consulta, lote Lote) ([]Fila, error) {
	regs := comoReportes(lote.Registros)
	ids, codigos := llavesDe(regs) // B3: los ids numéricos y los códigos de texto del lote

	// B2: UNA consulta por tabla relacionada y por lote, indexada en un mapa.
	f1, err := CargarPorLlave[reporteF1](ctx, db, "salvia.victim_contact_form1",
		"victim_contact_form1_victim_contact", ids) // 1:1 por id
	if err != nil { return nil, err }
	f2, err := CargarPorLlave[reporteF2](ctx, db, "salvia.victim_contact_form2",
		"victim_contact_form2_victim_contact", ids) // 1:1 por id
	if err != nil { return nil, err }
	v2, err := cargarAmpliacionV2(ctx, db, idsDeF2(f2))              // 1:1 con la fila de f2
	if err != nil { return nil, err }
	ajustes, err := cargarAjustesRazonables(ctx, db, idsDeF2(f2))    // puente N:M → textos del catálogo
	if err != nil { return nil, err }
	intentos, err := cargarIntentos(ctx, db, codigos)                // por CÓDIGO: último intento y cantidad
	if err != nil { return nil, err }
	casos, err := cargarCasos(ctx, db, ids)                          // por id: casos generados
	if err != nil { return nil, err }

	filas := make([]Fila, 0, len(regs))
	for _, x := range regs {
		a, b, c := f1[x.ID], f2[x.ID], v2[x.ID]
		filas = append(filas, Fila{
			x.Codigo,                                           // #1 Código de reporte
			FechaHora(x.Creacion),                              // #2 Fecha de creación
			"",                                                 // #3 Canal de reporte: sin fuente en la base (DEF-33)
			Etiquetas.Texto("yes_no", c.Autorizacion),          // #4 Autorización de datos personales
			Lista(ajustes[b.ID]),                               // #5 Ajuste razonable: textos separados por «; »
			Etiquetas.Texto("report_type", b.TipoReporte),      // #6 Tipo de reporte
			// … #7 a #14 siguen el mismo patrón …
			Primero(b.TelefonoVictima, a.Telefono),             // #15 COALESCE: formulario v2, si no, v1
			// … #16 y #17 …
			Fecha(intentos[x.Codigo].Ultimo),                   // #18 Fecha de gestión (AAAA-MM-DD, PEN-12)
			// … #19 a #24 …
			SiNo(len(casos[x.ID]) > 0),                         // #25 ¿El reporte generó un caso?
			// … #26 a #39 …
		})
	}
	return filas, nil
}
```

Lo que **no** aparece en el ejemplo, porque lo hace el recorrido: abrir y cerrar el archivo, el
BOM y el encabezado, las comillas y los saltos de línea, el avance, los reintentos, el tiempo
máximo, el cursor entre lotes, el estado del trabajo, el correo y la limpieza si algo falla.

---

## 9. Variantes que el contrato ya cubre

| Variante | Dónde aparece | Cómo la cubre el contrato |
| :--- | :--- | :--- |
| Casilla que incluye lo excluido por defecto | Descargables 3 y 6 | `Definicion.Casilla` y la regla F10; las opciones ligadas llevan `Opcion.Requiere`. |
| Un archivo distinto por tipo de formulario | Descargable 8 | `Consulta.FormKey`, `Definicion.FormKeys`, `Columnas(formKey)` y `ArchivoBase(formKey)`; un trabajo genera un solo archivo (DEC-09). |
| Fecha base en otra tabla | Descargable 4 | `FechaBase.Columna` apunta a `form_submission.created_at`; `base()` hace la unión. |
| Respuestas de formularios dinámicos | Descargables 4 y 8 | Regla B7: se cargan por lote desde `answer` y se indexan por pregunta. |
| Bloques repetidos | Descargables 4 y 8 | Columna de conteo; el detalle sale en los descargables 10 y 11 (DEC-15). |
| Una fila por entidad hija, no por caso | Descargables 5, 6, 9, 10 y 11 | La entidad principal define la fila (F2); el contexto del caso se trae por lote (DEF-31). |
| Listas de códigos separados por coma | Descargable 10 | Se separan y se traducen con `Etiquetas` dentro de `BuildRows` (B4). |
| Uniones externas (sin entidad o con sede inexistente) | Descargables 7 y 11 | `LEFT JOIN` en la carga por lote; la celda queda vacía (B6). |
| Datos de prueba del equipo `seed-rme` | Descargable 6 | `Definicion.Casilla.Aplicar` (F10). |

---

## 10. Pruebas de conformidad (cada descargable debe pasarlas)

Se escriben una vez como una prueba genérica que recorre el registro, y cada descargable aporta
sus datos de prueba.

| # | Prueba | Cómo se comprueba |
| ---: | :--- | :--- |
| 1 | **Conteo = filas.** | Para un conjunto de filtros, `CountRows` es igual a la suma de `len(lote.Registros)` al recorrer `FetchBatch` hasta `Fin`. |
| 2 | **Sin duplicados ni omisiones.** | Con `max` = 1, 2, 7 y 1.000 el conjunto de claves es el mismo y no hay repetidas. Incluye dos registros con la misma fecha base y, en los descargables 4 a 11, uno sin fecha base (F4). |
| 3 | **Orden estable.** | Las claves salen en orden creciente de `(fecha base efectiva, id)`. |
| 4 | **Forma.** | `len(filas) == len(lote.Registros)` y cada fila tiene `len(Columnas(formKey))` celdas, para cada `formKey` (cuatro en el descargable 8). |
| 5 | **Encabezados.** | `Columnas()` coincide en cantidad y orden con la ficha de §10 de la especificación; en 1, 2 y 3, con el diccionario del cliente. |
| 6 | **Cada filtro y cada opción.** | Para cada filtro de la v1 y cada opción, el conteo con esa opción es igual a un conteo directo en SQL; «(Sin dato)»; combinaciones Y/O. |
| 7 | **Bordes del rango.** | Un registro de las 23:59:59 del último día entra y uno de las 00:00:00 del día siguiente no. Con `timestamptz`, un registro de las 22:00 de Bogotá (03:00 UTC del día siguiente) entra en su día de Colombia. |
| 8 | **«Descargar todo».** | Ignora el rango y los filtros avanzados, pero respeta casillas, borrado lógico, alcance, corte y, en el 8, el formulario. |
| 9 | **Borrado lógico.** | Un registro con `deleted_at` no sale (descargables 4 a 11). |
| 10 | **Casillas.** | Borradores y datos de prueba no salen por defecto y sí con la casilla. |
| 11 | **Corte.** | Un registro con fecha base posterior a `Corte` no entra. |
| 12 | **Textos, no códigos.** | Ninguna celda de lista trae un código crudo; los códigos sin texto salen como «Otro (código xx)». |
| 13 | **Vacíos.** | Ninguna celda trae «NULL», «nil» ni «0001-01-01». |
| 14 | **Sin N+1.** | Un gancho de gorm cuenta las consultas de `BuildRows`: no más de una por tabla relacionada y lote. |
| 15 | **Cancelación.** | Con el `ctx` cancelado, las funciones de lectura devuelven error sin seguir leyendo. |
| 16 | **CSV de ida y vuelta.** | La salida, leída con un lector CSV estándar, da las mismas celdas (comas, comillas y saltos de línea dentro de la celda). |
| 17 | **Sin datos personales en errores.** | Los errores que devuelven las funciones no contienen valores de celdas ni de filtros. |
| 18 | **Resumen = «Descargar todo».** | `Resumen.Total` es igual a `CountRows` con «Descargar todo» (en el 8, a la suma de los cuatro formularios), y `Desde` y `Hasta` son la primera y la última fecha base del conjunto. |

---

## 11. Organización del código (propuesta)

```text
src/salvia/download/
  types.go          Consulta, Valor, Cursor, Lote, Fila, Definicion, Filtro, Opcion, Columna
  registry.go       Registry: Register(), Get(), Listar(rol)
  validate.go       Validar(def, req)            sub-flujo A de E-16
  normalize.go      NormalizarFiltros, ResumirFiltros
  query.go          AplicarAlcance/Corte/Borrado/Cursor, Rango*, ListaEn, SiNoExiste, ArmarLote
  format.go         SiNo, Fecha, FechaHora, Hora, Numero, Lista, Primero
  labels.go         Etiquetas (tabla de etiquetas, DEF-16)
  csvwriter.go      BOM, comillas, CRLF, celdas vacías, PEN-13
  pipeline.go       Pipeline.Execute
  runner.go         Runner: cola, turnos, reclamo, estados, cierre, fallo
  mailer.go         aviso por correo (usa utils.EMail)
  expire.go         tarea de vencimiento (E-20)
  recover.go        recuperación al arrancar (E-21)
  items/
    d01_reporte.go          d02_registro_f1.go     d03_registro_f2.go    d04_seguimiento_v4.go
    d05_remision_psicosocial.go   d06_remision_medidas.go   d07_notificaciones.go
    d08_formularios_psicosociales.go   d09_medidas_emergencia.go
    d10_barreras.go         d11_entidades_ruta.go
src/internal/repository/download_job_repository.go     acceso a salvia.download_job
src/salvia/service/download_service.go                  Request(), List(), Get(), Deliver()
src/salvia/controller/download_controller.go            los endpoints de la sección 5.5 de la especificación
migrationsProd/AAAAMMDD_download_job.sql                ver related-tables.md
```

El paquete `items` se registra en `src/main.go` junto con las demás dependencias; el controlador
sigue la forma de `report_async_controller.go` (`RegisterRoutes(rg)`).

---

## 12. Cómo agregar un descargable

1. Escribir `items/dNN_nombre.go` con su `Definicion()`, `CountRows`, `FetchBatch`, `Resumen` y
   `BuildRows`.
2. Registrarlo: `Registry.Register(nuevo{})` en el arranque.
3. Agregar sus filtros y columnas a la especificación (ficha de §10) y su fila a las tablas de
   [descargas-index.md](descargas-index.md).
4. Pasar las 18 pruebas de conformidad de la sección 10 con datos de prueba propios.
5. Nada más: el catálogo, la validación, el conteo, el trabajo, el archivo, el correo, «Mis
   descargas» y la tarea de vencimiento lo recogen solos del registro.

---

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Afecta |
| :--- | :--- |
| Nombres y ubicación definitivos del paquete (`src/salvia/download/`) y de los tipos: son una propuesta; en el código de Salvia-KL los identificadores van en inglés. | Secciones 2, 5 y 11 |
| Fecha base nula en los descargables 4 a 11 (`created_at` sin `NOT NULL` ni valor por defecto; hoy 1 envío de formulario sin fecha). Se propone `COALESCE` en el orden y el cursor; la alternativa es corregir el dato y agregar `NOT NULL`. Con `COALESCE` un índice normal por la fecha base no se usa (PEN-10). | Regla F4 |
| `victim_contact` y `victim_case` no tienen columna de borrado lógico: confirmar con Kreivo si «eliminar» un reporte o un caso se hace hoy por otro mecanismo (por ejemplo un estado) que también deba excluirse. | Regla F9, descargables 1 a 3 |
| La corrección por zona horaria del corte para columnas sin zona (hora local) y con zona (instante) se asume correcta; falta una prueba con datos reales cerca de la medianoche. | Reglas F11 y F12 |
| Tabla de etiquetas (DEF-16): forma (catálogo, código, texto), quién la llena y cuándo, y el texto de los cerca de 20 códigos sin confirmar (PEN-04). Hasta entonces salen como «Otro (código xx)». | Regla B4 |
| Orden de las listas de selección múltiple: se propone el orden del catálogo; la especificación fija el separador («; », DEF-15) pero no el orden. | Sección 4.2 |
| Criterio cuando un reporte generó más de un caso (columnas «Código de caso generado» y «Fecha de creación del caso»): la ficha de columnas no lo dice. | Descargable 1, #26 y #27 |
| Tamaño de lote y tiempos máximos por descargable: medir con la base real, sobre todo el Registro F2 (153 columnas) y el Seguimiento V.4 (respuestas dinámicas). | Reglas F5 y B2 |
| Generación de `Registro` por descargable: se propone una estructura propia con las dos llaves (id y código); si la base cambia el tipo de la llave de enlace, solo cambia `CargarPorLlave`. | Regla B3 |
