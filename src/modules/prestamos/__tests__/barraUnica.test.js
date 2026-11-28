import { describe, it, expect } from 'vitest'
import { itemsDeBusqueda, pareceRut } from '../components/SugerenciasBusqueda'

describe('barra única: se parte por el RUT', () => {
  it('reconoce un RUT completo o a medias, con o sin puntos', () => {
    for (const rut of ['21631419-0', '21.631.419-0', '2163', '19415758-K']) {
      expect(pareceRut(rut)).toBe(true)
    }
    for (const texto of ['catalina', 'calcu', 'K-123', '']) expect(pareceRut(texto)).toBe(false)
  })

  it('con letras los materiales van primero; con un RUT, las personas', () => {
    const personas = [{ id: 1 }]
    const materiales = [{ id: 9 }]
    expect(itemsDeBusqueda(personas, materiales).map(i => i.tipo)).toEqual(['persona', 'material'])
    expect(itemsDeBusqueda(personas, materiales, true).map(i => i.tipo)).toEqual([
      'material',
      'persona',
    ])
  })
})
