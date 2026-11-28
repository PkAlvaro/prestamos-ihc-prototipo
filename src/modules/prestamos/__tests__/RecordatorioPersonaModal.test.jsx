import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import RecordatorioPersonaModal from '../components/RecordatorioPersonaModal'

const prestamos = [
  {
    id: 1,
    estudiante_id: 7,
    estudiante_nombre: 'Tomás Pizarro',
    estudiante_email: 'tomas@ejemplo.cl',
    articulo_nombre: 'Calculadora científica',
    fecha_prestamo: '2026-11-24T11:30:00',
    multa_calculada: 1000,
  },
  {
    id: 2,
    estudiante_id: 7,
    estudiante_nombre: 'Tomás Pizarro',
    estudiante_email: 'tomas@ejemplo.cl',
    articulo_nombre: 'Compás de precisión',
    fecha_prestamo: '2026-11-20T16:33:00',
    multa_calculada: 2000,
  },
]

describe('recordatorio a una persona', () => {
  it('trae el detalle, se puede editar, se revisa y se envía con respuesta a cai@caiuc.cl', async () => {
    const onEnviar = vi.fn().mockResolvedValue(true)
    render(
      <RecordatorioPersonaModal prestamos={prestamos} onEnviar={onEnviar} onClose={() => {}} />
    )
    expect(screen.getByText('cai@caiuc.cl')).toBeTruthy()
    const mensaje = screen.getByLabelText('Mensaje')
    expect(mensaje.value).toMatch(
      /Calculadora científica, prestado el 24\/11\/2026: multa \$1\.000/
    )
    expect(mensaje.value).toMatch(/Multa total: \$3\.000/)
    expect(screen.getByLabelText('Asunto').value).toBe(
      'Tienes 2 préstamos vencidos, multa acumulada · CAi UC'
    )

    fireEvent.change(mensaje, { target: { value: 'Hola Tomás, te esperamos mañana.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Restablecer el texto original' }))
    expect(screen.getByLabelText('Mensaje').value).toMatch(/^Hola Tomás Pizarro:/)
    fireEvent.change(screen.getByLabelText('Mensaje'), {
      target: { value: 'Hola Tomás, te esperamos mañana.' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Revisar y enviar' }))
    expect(onEnviar).not.toHaveBeenCalled()
    expect(screen.getByText('Hola Tomás, te esperamos mañana.')).toBeTruthy()
    expect(screen.getByText(/No se puede deshacer/)).toBeTruthy()

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Enviar correo' })))
    expect(onEnviar).toHaveBeenCalledWith(7, {
      asunto: 'Tienes 2 préstamos vencidos, multa acumulada · CAi UC',
      mensaje: 'Hola Tomás, te esperamos mañana.',
    })
  })

  it('no deja revisar con el mensaje vacío', () => {
    render(<RecordatorioPersonaModal prestamos={prestamos} onEnviar={vi.fn()} onClose={() => {}} />)
    fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: '  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Revisar y enviar' }))
    expect(screen.getByRole('alert').textContent).toMatch(/no pueden quedar vacíos/)
  })
})
