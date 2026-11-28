import { formatFechaHora } from './fechas'

/** Las respuestas a los recordatorios llegan al correo del CAi. */
export const RESPONDER_A = 'cai@caiuc.cl'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`

/** Asunto del recordatorio: el artículo si es uno, o cuántos son. */
export const asuntoRecordatorio = articulos =>
  articulos.length === 1
    ? `Préstamo vencido: ${articulos[0]}, multa acumulada · CAi UC`
    : `Tienes ${articulos.length} préstamos vencidos, multa acumulada · CAi UC`

/**
 * Texto base (editable) del recordatorio a una persona, con el detalle de cada
 * préstamo vencido. `prestamos` vienen con articulo_nombre, fecha_prestamo y
 * multa_calculada.
 */
export function mensajeRecordatorio(nombre, prestamos) {
  const total = prestamos.reduce((t, p) => t + (p.multa_calculada || 0), 0)
  const unico = prestamos.length === 1
  const detalle = prestamos
    .map(
      p =>
        `• ${p.articulo_nombre}, prestado el ${formatFechaHora(p.fecha_prestamo).slice(0, 10)}: multa ${formatPesos(p.multa_calculada)}`
    )
    .join('\n')
  return [
    `Hola ${nombre}:`,
    '',
    `Tienes ${unico ? 'un préstamo vencido' : `${prestamos.length} préstamos vencidos`} en el sistema de la Pistola CAi. Por favor ${unico ? 'devuélvelo' : 'devuélvelos'} a la brevedad para evitar que la multa siga creciendo.`,
    '',
    detalle,
    ...(unico ? [] : [`Multa total: ${formatPesos(total)}`]),
    '',
    'Acércate a la oficina CAi para regularizar tu situación. La multa sigue creciendo $500 por cada 24 horas hábiles adicionales (máx. $6.000 por préstamo).',
    '',
    `Si tienes dudas, responde a este correo (${RESPONDER_A}).`,
    '',
    'Centro de Alumnos de Ingeniería UC',
  ].join('\n')
}
