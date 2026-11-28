import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { NovedadesProvider, MarcaNuevo, SoloConMejora, ControlesNovedades } from '..'
import { actualizarEstado, novedadActiva } from '../estado'
import { GRUPOS_AJUSTES, NOVEDADES_PRESTAMOS } from '../../modules/prestamos/novedades'
import { PRESTAMOS_TABS } from '../../core/routing'
import { haceCuanto } from '../../modules/prestamos/utils/fechas'
import MovimientosTurno from '../../modules/prestamos/components/MovimientosTurno'

const conVersiones = ui =>
  render(<NovedadesProvider catalogo={NOVEDADES_PRESTAMOS}>{ui}</NovedadesProvider>)

beforeEach(() => act(() => actualizarEstado({ modo: 'ajustada', marcas: true })))

describe('versiones Testeada / Ajustada', () => {
  it('el catálogo tiene ids únicos con número, título, motivo, grupo y pantalla', () => {
    const ids = NOVEDADES_PRESTAMOS.map(n => n.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const n of NOVEDADES_PRESTAMOS) {
      expect(n).toMatchObject({
        numero: expect.any(Number),
        titulo: expect.any(String),
        porque: expect.any(String),
      })
      expect(GRUPOS_AJUSTES).toContain(n.grupo)
      expect(PRESTAMOS_TABS).toContain(n.tab)
    }
  })

  it('la marca dice qué ajuste es y desaparece al apagar las marcas', () => {
    conVersiones(<MarcaNuevo novedad="corregir-prestamo" />)
    expect(screen.getByText('Ajuste 4')).toHaveProperty(
      'title',
      'Ajuste 4: Corregir un préstamo sin registrar una devolución'
    )
    act(() => actualizarEstado({ marcas: false }))
    expect(screen.queryByText('Ajuste 4')).toBeNull()
  })

  it('en la versión testeada se ve lo de antes, sin marcas, y el interruptor cambia de versión', () => {
    conVersiones(
      <>
        <ControlesNovedades />
        <SoloConMejora novedad="corregir-prestamo" original={<span>antes</span>}>
          <span>después</span>
        </SoloConMejora>
        <MarcaNuevo novedad="corregir-prestamo" />
      </>
    )
    expect(screen.getByText('después')).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: 'Testeada' }))
    expect(screen.getByText('antes')).toBeTruthy()
    expect(screen.queryByText('Ajuste 4')).toBeNull()
    expect(novedadActiva('corregir-prestamo')).toBe(false)
    expect(document.documentElement.dataset.version).toBe('testeada')
    fireEvent.click(screen.getByRole('radio', { name: 'Ajustada' }))
    expect(screen.getByText('después')).toBeTruthy()
    expect(document.documentElement.dataset.version).toBe('ajustada')
  })

  it('ajuste 10: "hace…" cuenta minutos solo en la versión ajustada', () => {
    const hace20 = new Date(Date.now() - 20 * 60000).toISOString()
    expect(haceCuanto(hace20)).toBe('hace 20 min')
    act(() => actualizarEstado({ modo: 'testeada' }))
    expect(haceCuanto(hace20)).toBe('hace un momento')
  })

  it('ajuste 7: la lista se llama "Movimientos de hoy" y en la testeada "del turno"', () => {
    conVersiones(<MovimientosTurno movimientos={[]} onRevertir={() => {}} />)
    expect(screen.getByRole('complementary', { name: 'Movimientos de hoy' })).toBeTruthy()
    act(() => actualizarEstado({ modo: 'testeada' }))
    expect(screen.getByRole('complementary', { name: 'Movimientos del turno' })).toBeTruthy()
  })
})
