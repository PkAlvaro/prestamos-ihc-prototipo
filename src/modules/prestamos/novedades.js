/**
 * Ajustes al prototipo tras el testeo del Grupo 6 (noviembre 2026). La
 * numeración es la del análisis de hallazgos; cada id se usa con
 * `useNovedad`, `SoloConMejora`, `novedadActiva` y `MarcaNuevo`.
 *
 * El ajuste 7 (una sola «Calculadora científica» en vez de #1 y #2) es de datos,
 * no de interfaz: está en `mock/seed.js` y aplica a ambas versiones.
 */
export const NOVEDADES_PRESTAMOS = [
  { id: 'corregir-prestamo', numero: 1, titulo: 'Corregir un préstamo registrado' },
  { id: 'nota-prestamo', numero: 2, titulo: 'La nota del préstamo ya no parece "editar"' },
  { id: 'identidad-persona', numero: 3, titulo: 'Distinguir a personas con el mismo nombre' },
  { id: 'confirmar-seleccion', numero: 5, titulo: 'Confirmar visiblemente lo que se agrega' },
  { id: 'contraste', numero: 6, titulo: 'Botones y textos con más contraste' },
  { id: 'hora-prestamo', numero: 8, titulo: 'Hora exacta junto a "hace…"' },
  { id: 'pasar-prestamo', numero: 9, titulo: '"Transferir" pasa a "Pasar a otra persona"' },
  {
    id: 'recordatorio-vencidos',
    numero: 10,
    titulo: 'Recordar por correo a quienes tienen vencidos, con vista previa y confirmación',
  },
  { id: 'ayuda', numero: 11, titulo: 'Ayuda al día con los cambios' },
  {
    id: 'movimientos-hoy',
    numero: 12,
    titulo: '"Movimientos del turno" pasa a "Movimientos de hoy": es lo que muestra',
  },
]
