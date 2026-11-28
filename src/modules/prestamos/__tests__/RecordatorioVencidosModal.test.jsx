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
  it('agrupa por persona, muestra su correo y pide confirmar antes de enviar', async () => {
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
    expect(screen.getByText('· 2 préstamos')).toBeTruthy()
    expect(screen.getByText('Tienes 2 préstamos vencidos, multa acumulada · CAi UC')).toBeTruthy()
    expect(screen.getAllByText('$3.000')).toHaveLength(2) // fila y total del correo

    fireEvent.click(screen.getByRole('button', { name: 'Continuar (1)' }))
    expect(onEnviar).not.toHaveBeenCalled()
    expect(screen.getByText(/uno por persona/)).toBeTruthy()

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Enviar 1 correo' })))
    expect(onEnviar).toHaveBeenCalledWith([7])
  })

  it('con preselección elige a las personas de esos préstamos', () => {
    render(
      <RecordatorioVencidosModal
        prestamos={prestamos}
        preseleccion={[2]}
        onEnviar={vi.fn()}
        onClose={() => {}}
      />
    )
    expect(screen.getByRole('button', { name: 'Continuar (1)' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { checked: true })).toBeTruthy()
  })
})
