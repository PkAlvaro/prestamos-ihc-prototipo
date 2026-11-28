/**
 * Versión de la interfaz que se está viendo, accesible también fuera de React
 * (la API simulada la consulta para saber si aplica un ajuste).
 *
 * - modo: 'ajustada' (con los ajustes del testeo) | 'testeada' (la que probó el Grupo 6)
 * - marcas: si se muestran las etiquetas "Ajuste N" sobre lo cambiado
 */
const KEY = 'prestamos-demo-version'
const INICIAL = { modo: 'ajustada', marcas: true }

function leer() {
  try {
    return { ...INICIAL, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return INICIAL
  }
}

let estado = leer()
const suscriptores = new Set()

export const obtenerEstado = () => estado

export function actualizarEstado(cambios) {
  estado = { ...estado, ...cambios }
  try {
    localStorage.setItem(KEY, JSON.stringify(estado))
  } catch {
    // sin persistencia
  }
  suscriptores.forEach(fn => fn(estado))
}

export function suscribir(fn) {
  suscriptores.add(fn)
  return () => suscriptores.delete(fn)
}

/** ¿Está aplicado el ajuste `id`? En la versión testeada, ninguno lo está. */
export const novedadActiva = _id => estado.modo === 'ajustada'
