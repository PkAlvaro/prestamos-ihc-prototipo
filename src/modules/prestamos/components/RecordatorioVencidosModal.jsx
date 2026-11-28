import React, { useMemo, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'
import { formatFechaHora } from '../utils/fechas'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`
const tieneCorreo = p => !!(p.estudiante_email || '').trim()
const avisadoHoy = p =>
  !!p.ultima_notificacion &&
  new Date(p.ultima_notificacion).toDateString() === new Date().toDateString()
const plural = (n, palabra) => `${n} ${palabra}${n !== 1 ? 's' : ''}`

/** El mismo texto del correo real (`send_recordatorio_vencido` en el backend). */
function VistaPreviaCorreo({ p }) {
  return (
    <div className="rounded-xl bg-cai-surface px-4 py-3 text-xs text-gray-700 space-y-2">
      <p className="text-gray-600">
        Para <span className="font-semibold text-cai-black">{p.estudiante_email}</span>
      </p>
      <p className="font-semibold text-cai-black">
        Préstamo vencido: {p.articulo_nombre}, multa acumulada · CAi UC
      </p>
      <p>
        Hola <strong>{p.estudiante_nombre}</strong>, tienes un préstamo <strong>vencido</strong> en
        el sistema de la Pistola CAi. Por favor devuelve el artículo a la brevedad para evitar que
        la multa siga creciendo.
      </p>
      <p>
        {p.articulo_nombre} · prestado el {formatFechaHora(p.fecha_prestamo).slice(0, 10)} · multa{' '}
        <strong className="text-red-600">{formatPesos(p.multa_calculada)}</strong>
      </p>
      <p>
        Acércate a la oficina CAi para regularizar tu situación. La multa sigue creciendo $500 por
        cada 24 horas hábiles adicionales (máx. $6.000).
      </p>
    </div>
  )
}

/**
 * Ajuste 10: recordatorio por correo a quienes tienen préstamos vencidos, con
 * vista previa del mensaje y confirmación antes de enviar. Se envía un correo
 * por préstamo, igual que el sistema real.
 */
export default function RecordatorioVencidosModal({ prestamos, preseleccion, onEnviar, onClose }) {
  const [seleccion, setSeleccion] = useState(
    () =>
      new Set(
        prestamos
          .filter(tieneCorreo)
          .filter(p => (preseleccion ? preseleccion.includes(p.id) : !avisadoHoy(p)))
          .map(p => p.id)
      )
  )
  const [verMensaje, setVerMensaje] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEscape(onClose, !enviando)

  const ordenados = useMemo(
    () =>
      [...prestamos].sort(
        (a, b) =>
          Number(tieneCorreo(b)) - Number(tieneCorreo(a)) ||
          a.estudiante_nombre.localeCompare(b.estudiante_nombre)
      ),
    [prestamos]
  )
  const elegidos = ordenados.filter(p => seleccion.has(p.id))
  const personas = new Set(elegidos.map(p => p.estudiante_id)).size
  const ejemplo = elegidos[0] ?? ordenados.find(tieneCorreo)

  const alternar = id =>
    setSeleccion(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const enviar = async () => {
    setEnviando(true)
    try {
      await onEnviar(elegidos.map(p => p.id))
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
        aria-labelledby="recordatorio-titulo"
        className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md sm:mx-4 max-h-[92dvh] flex flex-col"
      >
        <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
          <div>
            <h2
              id="recordatorio-titulo"
              className="font-bold text-base text-cai-black flex items-center gap-2"
            >
              Recordar por correo <MarcaNuevo novedad="recordatorio-vencidos" />
            </h2>
            <p className="text-sm text-gray-600 mt-0.5">Un correo por cada préstamo vencido.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1 -m-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmando ? (
          <div className="px-5 pb-5">
            <p className="text-sm text-cai-black">
              Se enviarán <strong>{plural(elegidos.length, 'correo')}</strong> a{' '}
              <strong>{plural(personas, 'persona')}</strong>. No se puede deshacer.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3">
            <ul className="-mx-2">
              {ordenados.map(p => {
                const conCorreo = tieneCorreo(p)
                const nota = !conCorreo ? 'Sin correo' : avisadoHoy(p) ? 'Avisado hoy' : null
                return (
                  <li key={p.id}>
                    <label
                      className={`flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-colors duration-[120ms] ${conCorreo ? 'cursor-pointer hover:bg-gray-50' : 'text-gray-500'}`}
                    >
                      <input
                        type="checkbox"
                        checked={seleccion.has(p.id)}
                        disabled={!conCorreo}
                        onChange={() => alternar(p.id)}
                        className="accent-emerald-600"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-semibold">{p.estudiante_nombre}</span>
                        <span className="text-gray-600"> · {p.articulo_nombre}</span>
                      </span>
                      <span className="text-xs text-gray-600 shrink-0">
                        {nota ?? formatPesos(p.multa_calculada)}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>

            {ejemplo && (
              <div>
                <button
                  type="button"
                  onClick={() => setVerMensaje(v => !v)}
                  aria-expanded={verMensaje}
                  className="text-xs font-semibold text-gray-600 hover:text-cai-black flex items-center gap-1 cursor-pointer"
                >
                  Ver mensaje
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${verMensaje ? 'rotate-180' : ''}`}
                  />
                </button>
                {verMensaje && (
                  <div className="mt-2">
                    <VistaPreviaCorreo p={ejemplo} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="px-5 py-4 border-t border-cai-border flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={confirmando ? () => setConfirmando(false) : onClose}
            disabled={enviando}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors duration-[120ms] cursor-pointer"
          >
            {confirmando ? 'Volver' : 'Cancelar'}
          </button>
          <button
            type="button"
            onClick={confirmando ? enviar : () => setConfirmando(true)}
            disabled={!elegidos.length || enviando}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors duration-[120ms] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {enviando
              ? 'Enviando…'
              : confirmando
                ? `Enviar ${plural(elegidos.length, 'correo')}`
                : `Continuar (${elegidos.length})`}
          </button>
        </div>
      </div>
    </div>
  )
}
