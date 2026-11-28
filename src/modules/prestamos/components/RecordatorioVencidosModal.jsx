import React, { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'
import { formatFechaHora } from '../utils/fechas'
import { RESPONDER_A, asuntoRecordatorio } from '../utils/recordatorio'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`
const plural = (n, palabra) => `${n} ${palabra}${n !== 1 ? 's' : ''}`
const esHoy = iso => !!iso && new Date(iso).toDateString() === new Date().toDateString()

/** Agrupa los préstamos vencidos por persona: un recordatorio para cada una. */
function agruparPorPersona(prestamos) {
  const grupos = new Map()
  for (const p of prestamos) {
    if (!grupos.has(p.estudiante_id)) {
      grupos.set(p.estudiante_id, {
        id: p.estudiante_id,
        nombre: p.estudiante_nombre,
        email: (p.estudiante_email || '').trim(),
        prestamos: [],
      })
    }
    grupos.get(p.estudiante_id).prestamos.push(p)
  }
  return [...grupos.values()]
    .map(g => ({
      ...g,
      multa: g.prestamos.reduce((t, p) => t + (p.multa_calculada || 0), 0),
      avisadoHoy: g.prestamos.some(p => esHoy(p.ultima_notificacion)),
    }))
    .sort((a, b) => Number(!!b.email) - Number(!!a.email) || a.nombre.localeCompare(b.nombre))
}

/** El correo que recibe la persona, con todos sus préstamos vencidos. */
function VistaPreviaCorreo({ persona }) {
  const unico = persona.prestamos.length === 1
  return (
    <div className="rounded-xl bg-cai-surface px-4 py-3 text-xs text-gray-700 space-y-2">
      <p className="text-gray-600">
        Para <span className="font-semibold text-cai-black">{persona.email}</span> · responde a{' '}
        {RESPONDER_A}
      </p>
      <p className="font-semibold text-cai-black">
        {asuntoRecordatorio(persona.prestamos.map(p => p.articulo_nombre))}
      </p>
      <p>
        Hola <strong>{persona.nombre}</strong>, tienes{' '}
        {unico ? 'un préstamo vencido' : `${persona.prestamos.length} préstamos vencidos`} en el
        sistema de la Pistola CAi. Por favor devuélvelos a la brevedad para evitar que la multa siga
        creciendo.
      </p>
      <ul className="space-y-0.5">
        {persona.prestamos.map(p => (
          <li key={p.id} className="flex justify-between gap-3">
            <span className="truncate">
              {p.articulo_nombre} · prestado el {formatFechaHora(p.fecha_prestamo).slice(0, 10)}
            </span>
            <span className="shrink-0">{formatPesos(p.multa_calculada)}</span>
          </li>
        ))}
        {!unico && (
          <li className="flex justify-between gap-3 pt-1 font-semibold text-cai-black">
            <span>Multa total</span>
            <span className="text-red-600">{formatPesos(persona.multa)}</span>
          </li>
        )}
      </ul>
      <p>
        Acércate a la oficina CAi para regularizar tu situación. La multa sigue creciendo $500 por
        cada 24 horas hábiles adicionales (máx. $6.000 por préstamo).
      </p>
    </div>
  )
}

/**
 * Ajuste 10: recordatorio por correo a quienes tienen préstamos vencidos, uno por
 * persona con todos sus préstamos, con vista previa y confirmación antes de enviar.
 * `preseleccion` son ids de préstamos: se eligen las personas que los tienen.
 */
export default function RecordatorioVencidosModal({ prestamos, preseleccion, onEnviar, onClose }) {
  const personas = useMemo(() => agruparPorPersona(prestamos), [prestamos])
  const [seleccion, setSeleccion] = useState(
    () =>
      new Set(
        personas
          .filter(g => g.email)
          .filter(g =>
            preseleccion ? g.prestamos.some(p => preseleccion.includes(p.id)) : !g.avisadoHoy
          )
          .map(g => g.id)
      )
  )
  const [vistaId, setVistaId] = useState(
    () => personas.find(g => seleccion.has(g.id))?.id ?? personas.find(g => g.email)?.id
  )
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEscape(onClose, !enviando)

  const elegidas = personas.filter(g => seleccion.has(g.id))
  const vista = personas.find(g => g.id === vistaId && g.email)

  const alternar = g => {
    setVistaId(g.id)
    setSeleccion(prev => {
      const next = new Set(prev)
      if (next.has(g.id)) next.delete(g.id)
      else next.add(g.id)
      return next
    })
  }

  const enviar = async () => {
    setEnviando(true)
    try {
      await onEnviar(elegidas.map(g => g.id))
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
            <p className="text-sm text-gray-600 mt-0.5">
              Un correo por persona, con todos sus vencidos.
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
          {confirmando ? (
            <p className="text-sm text-cai-black">
              Se enviarán <strong>{plural(elegidas.length, 'correo')}</strong>, uno por persona. No
              se puede deshacer.
            </p>
          ) : (
            <ul className="-mx-2">
              {personas.map(g => {
                const nota = !g.email ? 'Sin correo' : g.avisadoHoy ? 'Avisado hoy' : null
                return (
                  <li key={g.id}>
                    <label
                      onMouseEnter={() => g.email && setVistaId(g.id)}
                      className={`flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-colors duration-[120ms] ${g.email ? 'cursor-pointer' : 'text-gray-500'} ${vistaId === g.id ? 'bg-gray-100' : g.email ? 'hover:bg-gray-50' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={seleccion.has(g.id)}
                        disabled={!g.email}
                        onChange={() => alternar(g)}
                        className="accent-emerald-600"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-semibold">{g.nombre}</span>
                        <span className="text-gray-600">
                          {' · '}
                          {g.prestamos.length === 1
                            ? g.prestamos[0].articulo_nombre
                            : plural(g.prestamos.length, 'préstamo')}
                        </span>
                      </span>
                      <span className="text-xs text-gray-600 shrink-0">
                        {nota ?? formatPesos(g.multa)}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
          {vista && <VistaPreviaCorreo persona={vista} />}
        </div>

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
            disabled={!elegidas.length || enviando}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors duration-[120ms] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {enviando
              ? 'Enviando…'
              : confirmando
                ? `Enviar ${plural(elegidas.length, 'correo')}`
                : `Continuar (${elegidas.length})`}
          </button>
        </div>
      </div>
    </div>
  )
}
