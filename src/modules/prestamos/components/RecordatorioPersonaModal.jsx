import React, { useState } from 'react'
import { X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'
import { RESPONDER_A, asuntoRecordatorio, mensajeRecordatorio } from '../utils/recordatorio'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`

/**
 * Ajuste 10: recordatorio a una persona con sus préstamos vencidos. El asunto y
 * el mensaje vienen escritos con el detalle de cada préstamo y se pueden editar;
 * antes de enviar se revisa el correo final. Las respuestas llegan a cai@caiuc.cl.
 */
export default function RecordatorioPersonaModal({ prestamos, onEnviar, onClose }) {
  const persona = {
    id: prestamos[0].estudiante_id,
    nombre: prestamos[0].estudiante_nombre,
    email: (prestamos[0].estudiante_email || '').trim(),
  }
  const asuntoBase = asuntoRecordatorio(prestamos.map(p => p.articulo_nombre))
  const mensajeBase = mensajeRecordatorio(persona.nombre, prestamos)
  const total = prestamos.reduce((t, p) => t + (p.multa_calculada || 0), 0)

  const [asunto, setAsunto] = useState(asuntoBase)
  const [mensaje, setMensaje] = useState(mensajeBase)
  const [revisando, setRevisando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEscape(onClose, !enviando)

  const editado = asunto !== asuntoBase || mensaje !== mensajeBase
  const campo =
    'w-full px-3 py-2.5 border border-cai-border rounded-xl text-sm text-cai-black focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20'

  const revisar = () => {
    if (!asunto.trim() || !mensaje.trim()) {
      setError('El asunto y el mensaje no pueden quedar vacíos.')
      return
    }
    setError('')
    setRevisando(true)
  }

  const enviar = async () => {
    setEnviando(true)
    try {
      await onEnviar(persona.id, { asunto, mensaje })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <button
        type="button"
        aria-label="Cerrar"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recordar-persona-titulo"
        className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg sm:mx-4 max-h-[92dvh] flex flex-col"
      >
        <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="recordar-persona-titulo"
              className="font-bold text-base text-cai-black flex items-center gap-2"
            >
              <span className="truncate">Recordar a {persona.nombre}</span>
              <MarcaNuevo novedad="recordatorio-vencidos" />
            </h2>
            <p className="text-sm text-gray-600 mt-0.5">
              {prestamos.length === 1
                ? '1 préstamo vencido'
                : `${prestamos.length} préstamos vencidos`}{' '}
              · {formatPesos(total)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1 -m-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3">
          <dl className="text-xs text-gray-600 space-y-1">
            <div className="flex gap-2">
              <dt className="w-20 shrink-0">Para</dt>
              <dd className="font-semibold text-cai-black truncate">{persona.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-20 shrink-0">Responder a</dt>
              <dd className="font-semibold text-cai-black">{RESPONDER_A}</dd>
            </div>
          </dl>

          {revisando ? (
            <div className="rounded-xl bg-cai-surface px-4 py-3 text-sm">
              <p className="font-semibold text-cai-black">{asunto.trim()}</p>
              <p className="mt-2 whitespace-pre-line text-gray-700">{mensaje.trim()}</p>
            </div>
          ) : (
            <>
              <input
                aria-label="Asunto"
                value={asunto}
                onChange={e => setAsunto(e.target.value)}
                maxLength={150}
                className={`${campo} font-semibold`}
              />
              <textarea
                aria-label="Mensaje"
                value={mensaje}
                onChange={e => setMensaje(e.target.value)}
                rows={12}
                className={`${campo} leading-relaxed resize-y`}
              />
              {editado && (
                <button
                  type="button"
                  onClick={() => {
                    setAsunto(asuntoBase)
                    setMensaje(mensajeBase)
                  }}
                  className="text-xs font-semibold text-gray-600 hover:text-cai-black cursor-pointer"
                >
                  Restablecer el texto original
                </button>
              )}
            </>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="px-5 py-4 border-t border-cai-border flex items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            {revisando ? 'Así llegará. No se puede deshacer.' : ''}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={revisando ? () => setRevisando(false) : onClose}
              disabled={enviando}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors duration-[120ms] cursor-pointer"
            >
              {revisando ? 'Editar' : 'Cancelar'}
            </button>
            <button
              type="button"
              onClick={revisando ? enviar : revisar}
              disabled={enviando}
              className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors duration-[120ms] cursor-pointer disabled:opacity-50"
            >
              {enviando ? 'Enviando…' : revisando ? 'Enviar correo' : 'Revisar y enviar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
