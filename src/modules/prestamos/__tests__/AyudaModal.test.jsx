import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import AyudaModal from '../components/AyudaModal'
import { NovedadesProvider } from '../../../novedades'
import { actualizarEstado } from '../../../novedades/estado'
import { NOVEDADES_PRESTAMOS } from '../novedades'

const conVersiones = () =>
  render(
    <NovedadesProvider catalogo={NOVEDADES_PRESTAMOS}>
      <AyudaModal onClose={() => {}} />
    </NovedadesProvider>
  )

beforeEach(() => act(() => actualizarEstado({ modo: 'ajustada', marcas: true })))

describe('ayuda', () => {
  it('en la versión ajustada explica corregir, recordar y la espera', () => {
    conVersiones()
    expect(screen.getByText('Me equivoqué').nextSibling.textContent).toMatch(/"Corregir" \(lápiz\)/)
    expect(screen.getByText('Vencidos y recordatorios').nextSibling.textContent).toMatch(
      /cai@caiuc\.cl/
    )
    expect(screen.getByText('Si alguien tiene que esperar')).toBeTruthy()
    expect(screen.getByText('Ajuste 12')).toBeTruthy()
  })

  it('en la versión testeada mantiene la ayuda original', () => {
    act(() => actualizarEstado({ modo: 'testeada' }))
    conVersiones()
    expect(screen.getByText('Me equivoqué').nextSibling.textContent).toMatch(/"Transferir"/)
    expect(screen.queryByText('Si alguien tiene que esperar')).toBeNull()
  })
})
