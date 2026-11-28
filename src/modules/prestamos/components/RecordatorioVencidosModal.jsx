import React, { useMemo, useState } from 'react'
import { ArrowLeft, Mail, X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'
import { formatFechaHora } from '../utils/fechas'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`
const tieneCorreo = p => !!(p.estudiante_email || '').trim()
const avisadoHoy = p =>
  !!p.ultima_notificacion &&
  new Date(p.ultima_notificacion).toDateString() === new Date().toDateString()

/** El mismo texto del correo real (`send_recordatorio_vencido` en el backend). */
function VistaPreviaCorreo({ p }) {
  return (
    <div className="rounded-xl border border-cai-border overflow-hidden text-sm">
      <dl className="px-4 py-2.5 bg-cai-surface border-b border-cai-border text-xs space-y-0.5">
        <div className="flex gap-2">
          <dt className="text-gray-600 w-12 shrink-0">Para</dt>
          <dd className="font-semibold text-cai-black truncate">{p.estudiante_email}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-gray-600 w-12 shrink-0">Asunto</dt>
          <dd className="font-semibold text-cai-black">
            Préstamo vencido: {p.articulo_nombre}, multa acumulada · CAi UC
          </dd>
        </div>
      </dl>
      <div className="px-4 py-4 space-y-3 text-cai-black">
        <p>
          Hola <strong>{p.estudiante_nombre}</strong>,
        </p>
        <p className="text-gray-700">
          Tienes un préstamo <strong>vencido</strong> en el sistema de la Pistola CAi. Por favor
          devuelve el artículo a la brevedad para evitar que la multa siga creciendo.
        </p>
        <dl className="rounded-lg border border-cai-border divide-y divide-cai-border text-xs">
          {[
            ['Artículo', p.articulo_nombre],
            ['Fecha de préstamo', formatFechaHora(p.fecha_prestamo).slice(0, 10)],
            ['Multa acumulada', `${formatPesos(p.multa_calculada)} CLP`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 px-3 py-2">
              <dt className="text-gray-600">{k}</dt>
              <dd className={`font-bold ${k === 'Multa acumulada' ? 'text-red-600' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs rounded-lg bg-orange-50 border border-orange-200 px-3 py-2">
          <strong className="text-orange-700">Acción requerida:</strong> Debes devolver el artículo
          y pagar la multa correspondiente. <strong>Acércate a la oficina CAi</strong> para
          regularizar tu situación. La multa sigue creciendo $500 por cada 24 horas hábiles
          adicionales (máx. $6.000).
        </p>
      </div>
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
          .filter(p => tieneCorreo(p))
          .filter(p => (preseleccion ? preseleccion.includes(p.id) : !avisadoHoy(p)))
          .map(p => p.id)
      )
  )
  const [vistaId, setVistaId] = useState(
    () => prestamos.find(p => seleccion.has(p.id))?.id ?? prestamos.find(tieneCorreo)?.id
  )
  const [paso, setPaso] = useState('elegir') // 'elegir' | 'confirmar'
  const [enviando, setEnviando] = useState(false)

  useEscape(onClose, !enviando)

  const elegidos = prestamos.filter(p => seleccion.has(p.id))
  const personas = new Set(elegidos.map(p => p.estudiante_id)).size
  const sinCorreo = prestamos.filter(p => !tieneCorreo(p)).length
  const vista = prestamos.find(p => p.id === vistaId)
  const ordenados = useMemo(
    () =>
      [...prestamos].sort(
        (a, b) =>
          Number(tieneCorreo(b)) - Number(tieneCorreo(a)) ||
          a.estudiante_nombre.localeCompare(b.estudiante_nombre)
      ),
    [prestamos]
  )

  const alternar = p => {
    setVistaId(p.id)
    setSeleccion(prev => {
      const next = new Set(prev)
      if (next.has(p.id)) next.delete(p.id)
      else next.add(p.id)
      return next
    })
  }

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
        className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-3xl sm:mx-4 max-h-[92dvh] flex flex-col"
      >
        <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3 border-b border-cai-border">
          <div>
            <h2
              id="recordatorio-titulo"
              className="font-bold text-base text-cai-black flex items-center gap-2"
            >
              Recordar por correo <MarcaNuevo novedad="recordatorio-vencidos" />
            </h2>
            <p className="text-sm text-gray-600 mt-0.5">
              {paso === 'elegir'
                ? 'Elige a quién y revisa el mensaje antes de enviarlo.'
                : 'Revisa antes de enviar.'}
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

        {paso === 'elegir' ? (
          <div className="flex-1 overflow-y-auto grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-5 p-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">
                  Préstamos vencidos ({prestamos.length})
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setSeleccion(
                      elegidos.length
                        ? new Set()
                        : new Set(prestamos.filter(tieneCorreo).map(p => p.id))
                    )
                  }
                  className="text-xs font-semibold text-gray-600 hover:text-cai-black cursor-pointer"
                >
                  {elegidos.length ? 'Quitar todos' : 'Elegir todos'}
                </button>
              </div>
              <ul className="space-y-0.5">
                {ordenados.map(p => {
                  const conCorreo = tieneCorreo(p)
                  const marcado = seleccion.has(p.id)
                  return (
                    <li key={p.id}>
                      <label
                        className={`flex items-start gap-3 px-3 py-2 rounded-lg transition-colors duration-[120ms] ${conCorreo ? 'cursor-pointer' : 'opacity-60'} ${vistaId === p.id ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                        onMouseEnter={() => conCorreo && setVistaId(p.id)}
                      >
                        <input
                          type="checkbox"
                          checked={marcado}
                          disabled={!conCorreo}
                          onChange={() => alternar(p)}
                          className="mt-0.5 accent-emerald-600"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-cai-black truncate">
                            {p.estudiante_nombre}
                          </span>
                          <span className="block text-xs text-gray-600 truncate">
                            {p.articulo_nombre} · {formatPesos(p.multa_calculada)}
                          </span>
                          <span className="block text-[11px] text-gray-500">
                            {!conCorreo
                              ? 'Sin correo registrado'
                              : p.ultima_notificacion
                                ? `Último aviso ${formatFechaHora(p.ultima_notificacion)}`
                                : 'Sin avisos'}
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-2">
                Vista previa
              </p>
              {vista && tieneCorreo(vista) ? (
                <VistaPreviaCorreo p={vista} />
              ) : (
                <p className="text-sm text-gray-500">Pasa el cursor sobre un préstamo.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <p className="text-base text-cai-black">
              Se enviarán <strong>{elegidos.length}</strong> correo
              {elegidos.length !== 1 ? 's' : ''} a <strong>{personas}</strong> persona
              {personas !== 1 ? 's' : ''}: uno por cada préstamo vencido.
            </p>
            <ul className="rounded-xl border border-cai-border divide-y divide-cai-border text-sm max-h-60 overflow-y-auto">
              {elegidos.map(p => (
                <li key={p.id} className="flex justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 truncate">
                    <span className="font-semibold">{p.estudiante_nombre}</span>
                    <span className="text-gray-600"> · {p.articulo_nombre}</span>
                  </span>
                  <span className="text-gray-600 shrink-0 truncate max-w-[45%]">
                    {p.estudiante_email}
                  </span>
                </li>
              ))}
            </ul>
            {sinCorreo > 0 && (
              <p className="text-xs text-gray-600">
                {sinCorreo} préstamo{sinCorreo !== 1 ? 's' : ''} sin correo registrado no se incluye
                {sinCorreo !== 1 ? 'n' : ''}.
              </p>
            )}
            <p className="text-xs text-gray-600">
              Un correo enviado no se puede deshacer. Quedará en el historial de Mailing.
            </p>
          </div>
        )}

        <div className="px-5 py-4 border-t border-cai-border flex items-center justify-between gap-2">
          {paso === 'confirmar' ? (
            <button
              type="button"
              onClick={() => setPaso('elegir')}
              disabled={enviando}
              className="px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1.5 transition-colors duration-[120ms] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Volver
            </button>
          ) : (
            <p className="text-xs text-gray-600">
              {elegidos.length} de {prestamos.length} elegidos
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={enviando}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors duration-[120ms] cursor-pointer"
            >
              Cancelar
            </button>
            {paso === 'elegir' ? (
              <button
                type="button"
                onClick={() => setPaso('confirmar')}
                disabled={!elegidos.length}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors duration-[120ms] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            ) : (
              <button
                type="button"
                onClick={enviar}
                disabled={enviando}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 transition-colors duration-[120ms] cursor-pointer disabled:opacity-50"
              >
                <Mail className="w-4 h-4" />
                {enviando
                  ? 'Enviando…'
                  : `Enviar ${elegidos.length} correo${elegidos.length !== 1 ? 's' : ''}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
