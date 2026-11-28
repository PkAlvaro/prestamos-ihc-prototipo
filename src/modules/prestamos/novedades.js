/**
 * Ajustes al prototipo tras el testeo del Grupo 6 (noviembre 2026). La
 * numeración es la del análisis de hallazgos; cada id se usa con
 * `useNovedad`, `SoloConMejora`, `novedadActiva` y `MarcaNuevo`.
 *
 * El ajuste 7 (una sola «Calculadora científica» en vez de #1 y #2) es de datos,
 * no de interfaz: está en `mock/seed.js`, aplica a ambas versiones y solo
 * aparece en la lista del inicio (no lleva marca).
 */
export const NOVEDADES_PRESTAMOS = [
  {
    id: 'corregir-prestamo',
    numero: 1,
    titulo: 'Corregir un préstamo sin registrar una devolución',
  },
  { id: 'nota-prestamo', numero: 2, titulo: 'Notas con su propio ícono, distinto de editar' },
  { id: 'identidad-persona', numero: 3, titulo: 'RUT, carrera y aviso de nombres parecidos' },
  { id: 'confirmar-seleccion', numero: 5, titulo: 'Aviso al elegir persona o agregar artículo' },
  { id: 'contraste', numero: 6, titulo: 'Más contraste en botones y textos' },
  { id: 'calculadoras', numero: 7, titulo: 'Una sola «Calculadora científica»' },
  { id: 'hora-prestamo', numero: 8, titulo: '"Hace 20 min" en vez de "hace un momento"' },
  { id: 'pasar-prestamo', numero: 9, titulo: '"Pasar a otra persona" en vez de "Transferir"' },
  { id: 'recordatorio-vencidos', numero: 10, titulo: 'Recordar por correo, con vista previa' },
  { id: 'ayuda', numero: 11, titulo: 'Ayuda actualizada' },
  { id: 'movimientos-hoy', numero: 12, titulo: '"Movimientos de hoy" en vez de "del turno"' },
]
