import React, { useMemo, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { MarcaNuevo } from '../../../novedades'

const sinTildes = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

const MODOS = [
  ['cambiar', 'Se llevó otro artículo'],
  ['anular', 'No se llevó nada'],
]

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
  const [conMotivo, setConMotivo] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEscape(onClose, !enviando)

  const actual = articulos.find(a => a.id === prestamo.articulo_id)
  const opciones = useMemo(() => {
    const q = sinTildes(busqueda)
    return articulos
      .filter(a => a.id !== prestamo.articulo_id && a.stock_disponible > 0)
      .filter(a => !q || sinTildes(`${a.nombre} ${a.categoria ?? ''}`).includes(q))
      .sort(
        (a, b) =>
          // Primero los de la misma categoría (una calculadora por otra)
          Number(b.categoria === actual?.categoria) - Number(a.categoria === actual?.categoria) ||
          a.nombre.localeCompare(b.nombre)
      )
      .slice(0, 4)
  }, [articulos, busqueda, prestamo.articulo_id, actual?.categoria])

  const anular = modo === 'anular'
  const pideMotivo = anular || conMotivo

  const guardar = async () => {
    setError('')
    if (!anular && !elegido) {
      setError('Elige el artículo que se llevó.')
      return
    }
    if (anular && !motivo.trim()) {
      setError('Escribe por qué se anula.')
      return
    }
    setEnviando(true)
    try {
      if (anular) await onAnular(prestamo, motivo)
      else await onCorregir(prestamo, elegido, motivo)
    } finally {
      setEnviando(false)
    }
  }

  const campo =
    'w-full py-2.5 border border-cai-border rounded-xl text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20'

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
        className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-sm sm:mx-4 max-h-[92dvh] flex flex-col"
      >
        <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="corregir-titulo"
              className="font-bold text-base text-cai-black flex items-center gap-2"
            >
              Corregir préstamo <MarcaNuevo novedad="corregir-prestamo" />
            </h2>
            <p className="text-sm text-gray-600 mt-0.5 truncate">
              {prestamo.articulo_nombre} · {prestamo.estudiante_nombre}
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

        <div className="overflow-y-auto flex-1 px-5 pb-4 space-y-4">
          <div
            role="radiogroup"
            aria-label="Qué hay que corregir"
            className="grid grid-cols-2 p-1 rounded-xl bg-gray-100 text-sm font-semibold"
          >
            {MODOS.map(([valor, texto]) => (
              <button
                key={valor}
                type="button"
                role="radio"
                aria-checked={modo === valor}
                onClick={() => {
                  setModo(valor)
                  setError('')
                }}
                className={`py-2 rounded-lg transition-colors duration-[120ms] cursor-pointer ${modo === valor ? 'bg-white text-cai-black shadow-sm' : 'text-gray-600 hover:text-cai-black'}`}
              >
                {texto}
              </button>
            ))}
          </div>

          {!anular && (
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  aria-label="Artículo que se llevó"
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="¿Qué se llevó?"
                  className={`${campo} pl-9 pr-3`}
                />
              </div>
              <ul role="listbox" aria-label="Artículos" className="mt-1">
                {opciones.map(a => {
                  const marcado = elegido?.id === a.id
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={marcado}
                        onClick={() => setElegido(a)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-sm transition-colors duration-[120ms] cursor-pointer ${marcado ? 'bg-emerald-50 text-emerald-800 font-semibold' : 'text-cai-black hover:bg-gray-50'}`}
                      >
                        <span className="truncate">{a.nombre}</span>
                        {marcado ? (
                          <Check className="w-4 h-4 shrink-0" />
                        ) : (
                          <span className="text-xs text-gray-500 shrink-0">
                            {a.stock_disponible} libre{a.stock_disponible !== 1 ? 's' : ''}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
                {opciones.length === 0 && (
                  <li className="px-3 py-2 text-xs text-gray-500">
                    Ningún artículo disponible coincide.
                  </li>
                )}
              </ul>
            </div>
          )}

          {pideMotivo ? (
            <input
              aria-label="Motivo"
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              maxLength={200}
              autoFocus={anular || conMotivo}
              placeholder={anular ? 'Motivo (ej: se registró dos veces)' : 'Motivo (opcional)'}
              className={`${campo} px-3`}
            />
          ) : (
            <button
              type="button"
              onClick={() => setConMotivo(true)}
              className="text-xs font-semibold text-gray-600 hover:text-cai-black cursor-pointer"
            >
              + Agregar motivo
            </button>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="px-5 py-4 border-t border-cai-border flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors duration-[120ms] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={guardar}
            disabled={enviando}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-colors duration-[120ms] cursor-pointer disabled:opacity-50 ${anular ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
          >
            {anular ? 'Anular préstamo' : 'Guardar corrección'}
          </button>
        </div>
      </div>
    </div>
  )
}
