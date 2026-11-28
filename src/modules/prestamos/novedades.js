/**
 * Ajustes al prototipo tras el testeo del Grupo 6 (noviembre 2026). La
 * numeración sigue el orden en que se muestran (por grupo); cada id se usa con
 * `useNovedad`, `SoloConMejora`, `novedadActiva` y `MarcaNuevo`.
 *
 * El ajuste 4 (una sola «Calculadora científica» en vez de #1 y #2) es de datos,
 * no de interfaz: está en `mock/seed.js`, aplica a ambas versiones y solo
 * aparece en la lista del inicio (no lleva marca).
 */
/*
 * Ejemplos en la interfaz: al abrir un ajuste desde el inicio, `preparar(ctx, ui)`
 * deja la pantalla con el caso armado (recibe el estado del panel y `ui.abrirAyuda`).
 * Devuelve false si los datos aún no cargan, para reintentar.
 */
const NOMBRE_EJEMPLO = 'Catalina Pizarro'

/** Una persona con préstamos activos (si se puede, la del ejemplo del testeo). */
function personaConPrestamos(ctx) {
  const activos = (ctx.prestamosActivos ?? []).filter(p => p.estado === 'ACTIVO')
  return activos.find(p => p.estudiante_nombre.startsWith(NOMBRE_EJEMPLO)) ?? activos[0] ?? null
}

function prepararBusquedaCatalina(ctx) {
  ctx.setSmartInput(NOMBRE_EJEMPLO)
  ctx.smartInputRef?.current?.focus()
}

async function prepararPrestamoEnCurso(ctx) {
  const p = personaConPrestamos(ctx)
  const libres = (ctx.prestamosArticulos ?? []).filter(a => a.stock_disponible > 0)
  const art = libres.find(a => a.nombre === 'Calculadora gráfica') ?? libres[0]
  if (!p || !art) return false
  await ctx.handleScan(p.estudiante_rut)
  ctx.handleAgregarArticulo(art)
}

function prepararGruposBarra(ctx) {
  // "ca" coincide con personas (por nombre) y con materiales: se ven los dos grupos
  ctx.setSmartInput('ca')
  ctx.smartInputRef?.current?.focus()
}

function prepararStockDirecto(ctx) {
  const art = (ctx.prestamosArticulos ?? []).find(a => a.stock_disponible > 0)
  if (!art) return false
  ctx.handleSuggestionClick(art)
}

function prepararStockCalculadoras(ctx) {
  ctx.setStockSearchQuery('calculadora')
}

function prepararActivosPersona(ctx) {
  const p = personaConPrestamos(ctx)
  if (!p) return false
  ctx.setPrestamosSearchQuery(p.estudiante_nombre)
}

function prepararCorregir(ctx) {
  const p = personaConPrestamos(ctx)
  if (!p) return false
  ctx.setPrestamosSearchQuery(p.estudiante_nombre)
  ctx.setCorregirModal(p)
}

function prepararRecordatorio(ctx) {
  const porPersona = {}
  for (const p of ctx.prestamosVencidos ?? []) {
    if (!(p.estudiante_email || '').trim()) continue
    ;(porPersona[p.estudiante_id] ||= []).push(p)
  }
  const grupos = Object.values(porPersona).sort((a, b) => b.length - a.length)
  if (!grupos.length) return false
  ctx.setRecordatorioPersona(grupos[0])
}

function prepararAyuda(_ctx, ui) {
  ui.abrirAyuda()
}

/** Grupos en que se muestran los ajustes en el inicio, en este orden. */
export const GRUPOS_AJUSTES = [
  'Prestar',
  'Corregir y devolver',
  'Vencidos',
  'Inventario',
  'General',
]

// `porque`: el hallazgo del testeo que motivó el ajuste. `tab`: pantalla donde se ve.
export const NOVEDADES_PRESTAMOS = [
  {
    id: 'identidad-persona',
    numero: 1,
    grupo: 'Prestar',
    tab: 'escaneo',
    titulo: 'RUT, carrera y aviso de nombres parecidos',
    porque: 'Con dos «Catalina Pizarro» se elegía adivinando.',
    pista:
      'Ya está escrito «Catalina Pizarro»: hay dos, cada una con su RUT, carrera y préstamos activos, y el aviso de nombre parecido.',
    preparar: prepararBusquedaCatalina,
  },
  {
    id: 'grupos-barra',
    numero: 2,
    grupo: 'Prestar',
    tab: 'escaneo',
    titulo: 'Personas y materiales distinguibles en la barra',
    porque: '«¿Por qué aparecen materiales junto a personas?»',
    pista:
      'Cada grupo tiene su color. Con un RUT van primero las personas; con letras, los materiales.',
    preparar: prepararGruposBarra,
  },
  {
    id: 'confirmar-seleccion',
    numero: 3,
    grupo: 'Prestar',
    tab: 'escaneo',
    titulo: 'Aviso al elegir persona o agregar artículo',
    porque: '«¿Ya seleccioné el material?»: la pantalla cambiaba sin aviso.',
    pista:
      'Se eligió a una persona y se agregó una calculadora: mira los avisos y la fila resaltada del préstamo.',
    preparar: prepararPrestamoEnCurso,
  },
  {
    id: 'calculadoras',
    numero: 4,
    grupo: 'Prestar',
    tab: 'articulos',
    titulo: 'Una sola «Calculadora científica»',
    porque: 'Había «científica #1» y «#2» por separado.',
    pista: 'En Stock, la «Calculadora científica» es un solo artículo con su stock total.',
    preparar: prepararStockCalculadoras,
  },
  {
    id: 'corregir-prestamo',
    numero: 5,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: 'Corregir un préstamo sin registrar una devolución',
    porque: 'Las 4 personas devolvieron y volvieron a prestar para corregir.',
    pista:
      'Está abierto «Corregir» para un préstamo: cambia el artículo por el que se llevó, o anúlalo.',
    preparar: prepararCorregir,
  },
  {
    id: 'pasar-prestamo',
    numero: 6,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: '"Pasar a otra persona" en vez de "Transferir"',
    porque: '«¿Para qué sirve el botón de traspasar?»',
    pista: 'En cada préstamo, «Pasar a otra persona» está a la vista junto a «Corregir».',
    preparar: prepararActivosPersona,
  },
  {
    id: 'nota-prestamo',
    numero: 7,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: 'Notas con su propio ícono, distinto de editar',
    porque: '«Hay un lápiz, pero el lápiz es para poner notas…»',
    pista: 'Cada préstamo tiene «Agregar nota» con su propio ícono; el lápiz es de «Corregir».',
    preparar: prepararActivosPersona,
  },
  {
    id: 'movimientos-hoy',
    numero: 8,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: '"Movimientos de hoy" en vez de "del turno"',
    porque: 'La lista muestra todo el día, no un turno.',
    pista: '«Movimientos de hoy» muestra las devoluciones del día, cada una con «Revertir».',
  },
  {
    id: 'recordatorio-vencidos',
    numero: 9,
    grupo: 'Vencidos',
    tab: 'vencidos',
    titulo: 'Recordar por correo, editable y con vista previa',
    porque: 'Antes se enviaba sin ver el mensaje ni confirmar.',
    pista:
      'Está abierto el recordatorio a una persona con vencidos: edita el mensaje y usa «Revisar y enviar».',
    preparar: prepararRecordatorio,
  },
  {
    id: 'stock-directo',
    numero: 10,
    grupo: 'Inventario',
    tab: 'escaneo',
    titulo: 'Ajustar el total ahí mismo, con historial',
    porque: 'Reportar una diferencia que el mismo miembro puede corregir era un paso de más.',
    pista:
      'Al elegir un material, su total se ajusta con − / + sin ir a Stock. Cada cambio queda en Stock › Cambios.',
    preparar: prepararStockDirecto,
  },
  {
    id: 'contraste',
    numero: 11,
    grupo: 'General',
    tab: 'escaneo',
    titulo: 'Contraste AAA en toda la interfaz',
    porque: '«Está como apagada la interfaz.»',
    pista:
      'Todo texto llega a 7:1, en modo claro y oscuro. Compara «Realizar Préstamo» y los grises con la Testeada.',
    preparar: prepararPrestamoEnCurso,
  },
  {
    id: 'hora-prestamo',
    numero: 12,
    grupo: 'General',
    tab: 'activos',
    titulo: '"Hace 20 min" en vez de "hace un momento"',
    porque: 'Préstamos de horas distintas decían lo mismo.',
    pista: 'En la columna «Prestado», los préstamos de la última hora dicen «hace N min».',
    preparar: prepararActivosPersona,
  },
  {
    id: 'ayuda',
    numero: 13,
    grupo: 'General',
    tab: 'escaneo',
    titulo: 'Ayuda actualizada',
    porque: 'Describía el flujo anterior.',
    pista: 'La ayuda está abierta, ordenada por tarea.',
    preparar: prepararAyuda,
  },
]
