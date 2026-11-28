import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import RecordatorioVencidosModal from '../components/RecordatorioVencidosModal'

const base = {
  articulo_nombre: 'Calculadora gráfica',
  fecha_prestamo: '2026-11-20T10:00:00',
  multa_calculada: 1500,
  ultima_notificacion: null,
}
const prestamos = [
  {
    ...base,
    id: 1,
    estudiante_id: 7,
    estudiante_nombre: 'Ana Rojas',
    estudiante_email: 'ana@ejemplo.cl',
  },
  {
    ...base,
    id: 2,
    estudiante_id: 7,
    estudiante_nombre: 'Ana Rojas',
    estudiante_email: 'ana@ejemplo.cl',
    articulo_nombre: 'Tijeras',
  },
  { ...base, id: 3, estudiante_id: 8, estudiante_nombre: 'Luis Soto', estudiante_email: null },
]

describe('recordatorio por correo a vencidos', () => {
  it('muestra el mensaje, pide confirmar y envía un correo por préstamo con correo', async () => {
    const onEnviar = vi.fn().mockResolvedValue(true)
    render(
      <RecordatorioVencidosModal
        prestamos={prestamos}
        preseleccion={null}
        onEnviar={onEnviar}
        onClose={() => {}}
      />
    )
    expect(screen.getByText('Sin correo')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Ver mensaje/ }))
    expect(
      screen.getByText('Préstamo vencido: Calculadora gráfica, multa acumulada · CAi UC')
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Continuar (2)' }))
    expect(onEnviar).not.toHaveBeenCalled()
    expect(screen.getByText(/No se puede deshacer/)).toBeTruthy()

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Enviar 2 correos' })))
    expect(onEnviar).toHaveBeenCalledWith([1, 2])
  })

  it('con preselección solo elige esos préstamos', () => {
    render(
      <RecordatorioVencidosModal
        prestamos={prestamos}
        preseleccion={[2]}
        onEnviar={vi.fn()}
        onClose={() => {}}
      />
    )
    expect(screen.getByRole('button', { name: 'Continuar (1)' })).toBeTruthy()
  })
})
