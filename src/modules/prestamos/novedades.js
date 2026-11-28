/**
 * Ajustes al prototipo tras el testeo del Grupo 6 (noviembre 2026). La
 * numeración sigue el orden en que se muestran (por grupo); cada id se usa con
 * `useNovedad`, `SoloConMejora`, `novedadActiva` y `MarcaNuevo`.
 *
 * El ajuste 3 (una sola «Calculadora científica» en vez de #1 y #2) es de datos,
 * no de interfaz: está en `mock/seed.js`, aplica a ambas versiones y solo
 * aparece en la lista del inicio (no lleva marca).
 */
/** Grupos en que se muestran los ajustes en el inicio, en este orden. */
export const GRUPOS_AJUSTES = ['Prestar', 'Corregir y devolver', 'Vencidos', 'General']

// `porque`: el hallazgo del testeo que motivó el ajuste. `tab`: pantalla donde se ve.
export const NOVEDADES_PRESTAMOS = [
  {
    id: 'identidad-persona',
    numero: 1,
    grupo: 'Prestar',
    tab: 'escaneo',
    titulo: 'RUT, carrera y aviso de nombres parecidos',
    porque: 'Con dos «Catalina Pizarro» se elegía adivinando.',
  },
  {
    id: 'confirmar-seleccion',
    numero: 2,
    grupo: 'Prestar',
    tab: 'escaneo',
    titulo: 'Aviso al elegir persona o agregar artículo',
    porque: '«¿Ya seleccioné el material?»: la pantalla cambiaba sin aviso.',
  },
  {
    id: 'calculadoras',
    numero: 3,
    grupo: 'Prestar',
    tab: 'articulos',
    titulo: 'Una sola «Calculadora científica»',
    porque: 'Había «científica #1» y «#2» por separado.',
  },
  {
    id: 'corregir-prestamo',
    numero: 4,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: 'Corregir un préstamo sin registrar una devolución',
    porque: 'Las 4 personas devolvieron y volvieron a prestar para corregir.',
  },
  {
    id: 'pasar-prestamo',
    numero: 5,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: '"Pasar a otra persona" en vez de "Transferir"',
    porque: '«¿Para qué sirve el botón de traspasar?»',
  },
  {
    id: 'nota-prestamo',
    numero: 6,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: 'Notas con su propio ícono, distinto de editar',
    porque: '«Hay un lápiz, pero el lápiz es para poner notas…»',
  },
  {
    id: 'movimientos-hoy',
    numero: 7,
    grupo: 'Corregir y devolver',
    tab: 'activos',
    titulo: '"Movimientos de hoy" en vez de "del turno"',
    porque: 'La lista muestra todo el día, no un turno.',
  },
  {
    id: 'recordatorio-vencidos',
    numero: 8,
    grupo: 'Vencidos',
    tab: 'vencidos',
    titulo: 'Recordar por correo, editable y con vista previa',
    porque: 'Antes se enviaba sin ver el mensaje ni confirmar.',
  },
  {
    id: 'contraste',
    numero: 9,
    grupo: 'General',
    tab: 'escaneo',
    titulo: 'Más contraste en botones y textos',
    porque: '«Está como apagada la interfaz.»',
  },
  {
    id: 'hora-prestamo',
    numero: 10,
    grupo: 'General',
    tab: 'activos',
    titulo: '"Hace 20 min" en vez de "hace un momento"',
    porque: 'Préstamos de horas distintas decían lo mismo.',
  },
  {
    id: 'ayuda',
    numero: 11,
    grupo: 'General',
    tab: 'escaneo',
    titulo: 'Ayuda actualizada',
    porque: 'Describía el flujo anterior.',
  },
]
