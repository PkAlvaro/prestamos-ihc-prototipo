import React, { useMemo, useState } from 'react'
import { Ban, Package, Replace, Search, X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'
import { formatFechaHora } from '../utils/fechas'

const sinTildes = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

function Opcion({ activa, onClick, icono: Icono, titulo, texto }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      onClick={onClick}
      className={`flex-1 text-left rounded-xl border p-3 transition-colors duration-[120ms] cursor-pointer ${activa ? 'border-emerald-500 bg-emerald-50' : 'border-cai-border bg-white hover:bg-gray-50'}`}
    >
      <Icono className={`w-4 h-4 mb-1.5 ${activa ? 'text-emerald-700' : 'text-gray-500'}`} />
      <p className="text-sm font-bold text-cai-black">{titulo}</p>
      <p className="text-[11px] text-gray-600 mt-0.5">{texto}</p>
    </button>
  )
}

/**
 * Ajuste 1: corrige un préstamo mal registrado sin inventar una devolución.
 * Dos casos: se anotó otro artículo (se cambia por el correcto) o no se llevó
 * nada (se anula). Ambos quedan en Movimientos del turno y se pueden deshacer.
 */
export default function CorregirPrestamoModal({
  prestamo,
  articulos,
  onCorregir,
  onAnular,
  onClose,
}) {
  const [modo, setModo] = useState('cambiar') // 'cambiar' | 'anular'
  const [busqueda, setBusqueda] = useState('')
  const [elegido, setElegido] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEscape(onClose, !enviando)

  const actual = articulos.find(a => a.id === prestamo.articulo_id)
  const opciones = useMemo(() => {
    const q = sinTildes(busqueda)
    return articulos
      .filter(a => a.id !== prestamo.articulo_id)
      .filter(a => !q || sinTildes(`${a.nombre} ${a.categoria ?? ''}`).includes(q))
      .sort(
        (a, b) =>
          // Primero los de la misma categoría (una calculadora por otra)
          Number(b.categoria === actual?.categoria) - Number(a.categoria === actual?.categoria) ||
          a.nombre.localeCompare(b.nombre)
      )
      .slice(0, 6)
  }, [articulos, busqueda, prestamo.articulo_id, actual?.categoria])

  const guardar = async () => {
    setError('')
    if (modo === 'cambiar' && !elegido) {
      setError('Elige el artículo que realmente se llevó.')
      return
    }
    if (modo === 'anular' && !motivo.trim()) {
      setError('Escribe por qué se anula, para que quede en el registro.')
      return
    }
    setEnviando(true)
    try {
      if (modo === 'cambiar') await onCorregir(prestamo, elegido, motivo)
      else await onAnular(prestamo, motivo)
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
        aria-labelledby="corregir-titulo"
        className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md sm:mx-4 overflow-hidden max-h-[92dvh] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-cai-border">
          <div className="flex items-center gap-2">
            <h2 id="corregir-titulo" className="font-bold text-base text-cai-black">
              Corregir préstamo
            </h2>
            <MarcaNuevo novedad="corregir-prestamo" />
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-cai-surface border border-cai-border text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-1">
              Préstamo anotado
            </p>
            <p className="text-sm font-bold text-cai-black">{prestamo.articulo_nombre}</p>
            <p className="text-xs text-gray-600 mt-0.5">
              {prestamo.estudiante_nombre} · {prestamo.estudiante_rut}
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Prestado el {formatFechaHora(prestamo.fecha_prestamo)}
            </p>
          </div>

          <div role="radiogroup" aria-label="Qué hay que corregir" className="flex gap-2">
            <Opcion
              activa={modo === 'cambiar'}
              onClick={() => setModo('cambiar')}
              icono={Replace}
              titulo="Se llevó otro artículo"
              texto="Cambiar por el correcto"
            />
            <Opcion
              activa={modo === 'anular'}
              onClick={() => setModo('anular')}
              icono={Ban}
              titulo="No se llevó nada"
              texto="Anular el préstamo"
            />
          </div>

          {modo === 'cambiar' && (
            <div>
              <label
                htmlFor="corregir-busqueda"
                className="text-xs font-bold text-gray-600 uppercase tracking-wide"
              >
                ¿Qué se llevó realmente?
              </label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="corregir-busqueda"
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="Buscar artículo, ej: calculadora gráfica"
                  className="w-full pl-9 pr-3 py-2.5 border border-cai-border rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <ul role="listbox" aria-label="Artículos" className="mt-2 space-y-1.5">
                {opciones.map(a => {
                  const sinStock = a.stock_disponible <= 0
                  const marcado = elegido?.id === a.id
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={marcado}
                        disabled={sinStock}
                        onClick={() => setElegido(a)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl border text-left transition-colors duration-[120ms] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${marcado ? 'border-emerald-500 bg-emerald-50' : 'border-cai-border hover:bg-gray-50'}`}
                      >
                        <Package className="w-4 h-4 text-gray-500 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-cai-black truncate">
                            {a.nombre}
                          </span>
                          <span className="block text-[11px] text-gray-600">
                            {sinStock
                              ? 'Sin unidades libres'
                              : `${a.stock_disponible} disponible${a.stock_disponible !== 1 ? 's' : ''}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
                {opciones.length === 0 && (
                  <li className="text-xs text-gray-500 px-1">Ningún artículo coincide.</li>
                )}
              </ul>
            </div>
          )}

          <div>
            <label
              htmlFor="corregir-motivo"
              className="text-xs font-bold text-gray-600 uppercase tracking-wide"
            >
              Motivo {modo === 'cambiar' && <span className="normal-case">(opcional)</span>}
            </label>
            <input
              id="corregir-motivo"
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              maxLength={200}
              placeholder={
                modo === 'cambiar'
                  ? 'Ej: se anotó la científica, se llevó la gráfica'
                  : 'Ej: se registró dos veces'
              }
              className="mt-2 w-full px-3 py-2.5 border border-cai-border rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <p className="text-[11px] text-gray-600">
            No se registra una devolución. El cambio queda en Movimientos del turno y se puede
            deshacer.
          </p>
          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-cai-border bg-cai-surface flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-cai-border bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors duration-[120ms] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardar}
            disabled={enviando}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-colors duration-[120ms] cursor-pointer disabled:opacity-50 ${modo === 'anular' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            {modo === 'anular'
              ? 'Anular préstamo'
              : elegido
                ? `Cambiar a ${elegido.nombre}`
                : 'Guardar corrección'}
          </button>
        </div>
      </div>
    </div>
  )
}
