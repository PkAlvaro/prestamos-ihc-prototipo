import React, { useEffect, useState } from 'react'
import { History, Search } from 'lucide-react'
import { prestamosApi } from '../services/prestamosApi'
import { formatFechaHora } from '../utils/fechas'
import { useSearchDebounce } from '../hooks/useSearchDebounce'

const DIAS_POR_DEFECTO = 30

/**
 * Stock › Cambios: todos los ajustes del stock total, el más reciente primero.
 * Muestra los últimos 30 días (con "Ver anteriores") y se filtra por artículo,
 * para que las tarjetas de Stock queden limpias y el registro no estorbe.
 */
export default function CambiosStock({ recarga }) {
  const {
    searchTerm: busqueda,
    setSearchTerm: setBusqueda,
    debouncedValue: q,
  } = useSearchDebounce('', 250)
  const [todo, setTodo] = useState(false)
  const [ajustes, setAjustes] = useState(null)

  useEffect(() => {
    let vigente = true
    setAjustes(null)
    prestamosApi
      .listarAjustesStock({ q, dias: todo ? null : DIAS_POR_DEFECTO })
      .then(lista => vigente && setAjustes(lista))
      .catch(() => vigente && setAjustes([]))
    return () => {
      vigente = false
    }
  }, [q, todo, recarga])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          aria-label="Buscar por artículo"
          placeholder="Buscar por artículo…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white/70 border border-gray-100 rounded-xl text-sm font-medium text-cai-dark focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/20 transition-all"
        />
      </div>
      <div className="bg-white/80 border border-gray-100 rounded-2xl overflow-hidden">
        {ajustes === null ? (
          <p className="px-5 py-6 text-sm text-gray-500">Cargando…</p>
        ) : ajustes.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <History className="w-5 h-5 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">
              {q
                ? 'Sin cambios para ese artículo.'
                : todo
                  ? 'Todavía no hay cambios de stock.'
                  : `Sin cambios de stock en los últimos ${DIAS_POR_DEFECTO} días.`}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {ajustes.map(a => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-cai-dark truncate">
                    {a.articulo_nombre}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {formatFechaHora(a.fecha)} · {a.registrado_por}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-cai-black tabular-nums">
                  {a.antes} → {a.despues}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!todo && (
        <button
          type="button"
          onClick={() => setTodo(true)}
          className="text-xs font-semibold text-gray-600 hover:text-cai-dark cursor-pointer"
        >
          Ver anteriores
        </button>
      )}
    </div>
  )
}
