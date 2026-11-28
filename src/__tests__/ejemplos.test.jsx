import React from 'react'
import { describe, it, expect, beforeAll } from 'vitest'
import { render, screen, within, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { NOVEDADES_PRESTAMOS } from '../modules/prestamos/novedades'
// Almacenamiento en memoria: en algunos entornos de Node `localStorage` llega indefinido
beforeAll(() => {
  const mem = {}
  const ls = {
    getItem: k => (k in mem ? mem[k] : null),
    setItem: (k, v) => {
      mem[k] = String(v)
    },
    removeItem: k => {
      delete mem[k]
    },
    clear: () => {},
  }
  Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true })
  Object.defineProperty(window, 'localStorage', { value: ls, configurable: true })
  window.matchMedia = () => ({
    matches: false,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  })
})
const ESPERA = {
  'identidad-persona': () =>
    screen.getAllByText(/Nombre parecido a otra persona/).length > 0 &&
    screen.getAllByText(/\d préstamos? activos?/).length > 0,
  'grupos-barra': () => {
    const grupos = screen.getAllByRole('group').map(g => g.getAttribute('aria-label'))
    return grupos[0] === 'Materiales' && grupos.includes('Personas')
  },
  'confirmar-seleccion': () =>
    screen.getByText(/agregado al préstamo/) &&
    screen.getByRole('button', { name: /Realizar Préstamo/ }),
  calculadoras: () => screen.getAllByText('Calculadora científica').length > 0,
  'corregir-prestamo': () => screen.getByText('Corregir préstamo'),
  'pasar-prestamo': () =>
    screen.getAllByRole('button', { name: /Pasar a otra persona/ }).length > 0,
  'nota-prestamo': () =>
    screen.getAllByText(/Agregar nota|Editar nota/).length > 0 ||
    screen.getAllByLabelText(/nota/).length > 0,
  'movimientos-hoy': () =>
    screen.getByRole('button', { name: /Movimientos de hoy/ }).getAttribute('aria-expanded') ===
    'true',
  'recordatorio-vencidos': () => screen.getByText(/^Recordar a /),
  'stock-directo': () => screen.getByText('Total en inventario'),
  contraste: () => screen.getByRole('button', { name: /Realizar Préstamo/ }),
  'hora-prestamo': () => screen.getAllByText(/hace \d+ (min|h)|hace \d+ días?/).length > 0,
  ayuda: () => screen.getByText('Si alguien tiene que esperar'),
}
/** Cada ajuste del inicio abre el panel con su ejemplo armado. */
describe('ejemplos en la interfaz', () => {
  for (const n of NOVEDADES_PRESTAMOS) {
    it(`ajuste ${n.numero} ${n.id}`, async () => {
      cleanup()
      render(
        <MemoryRouter>
          <App />
        </MemoryRouter>
      )
      const sec = screen.getByRole('region', { name: 'Cambios tras el testeo' })
      fireEvent.click(
        within(sec).getByRole('link', {
          name: new RegExp(n.titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
        })
      )
      await waitFor(
        () => expect(screen.getByText(new RegExp(`Ejemplo · Ajuste ${n.numero}:`))).toBeTruthy(),
        { timeout: 4000 }
      )
      await waitFor(() => expect(ESPERA[n.id]()).toBeTruthy(), { timeout: 5000 })
    }, 20000)
  }

  describe('Stock en la versión ajustada', () => {
    it('no muestra «Agregar existencias»: se ajusta el total directamente', async () => {
      cleanup()
      render(
        <MemoryRouter>
          <App />
        </MemoryRouter>
      )
      const sec = screen.getByRole('region', { name: 'Cambios tras el testeo' })
      fireEvent.click(within(sec).getByRole('link', { name: /Una sola «Calculadora científica»/ }))
      await screen.findByRole('button', { name: /Nuevo artículo/ }, { timeout: 4000 })
      expect(screen.queryByRole('button', { name: /Agregar existencias/ })).toBeNull()
    }, 20000)
  })
})
