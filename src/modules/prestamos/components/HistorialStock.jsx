import React, { useEffect, useState } from 'react'
import { ChevronDown, History } from 'lucide-react'
import { prestamosApi } from '../services/prestamosApi'
import { formatFechaHora } from '../utils/fechas'

/**
 * Historial de cambios del stock total de un artículo: quién, cuándo y de cuánto a
 * cuánto. Se carga al abrirlo y se vuelve a pedir cuando cambia el total. Muestra
 * los últimos cambios; el resto, con "Ver todo".
 */
const VISIBLES = 5

export default function HistorialStock({ articuloId, total, marca = null }) {
  const [abierto, setAbierto] = useState(false)
  const [todo, setTodo] = useState(false)
  const [ajustes, setAjustes] = useState(null)

  useEffect(() => {
    if (!abierto) return
    let vigente = true
    prestamosApi
      .listarAjustesStock(articuloId)
      .then(lista => vigente && setAjustes(lista))
      .catch(() => vigente && setAjustes([]))
    return () => {
      vigente = false
    }
  }, [abierto, articuloId, total])

  return (
    <div className="mt-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAbierto(v => !v)}
          aria-expanded={abierto}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-600 hover:text-cai-dark cursor-pointer transition-colors duration-[120ms]"
        >
          <History className="w-3.5 h-3.5" /> Historial de stock
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${abierto ? 'rotate-180' : ''}`}
          />
        </button>
        {marca}
      </div>
      {abierto && (
        <ul className="mt-2 space-y-1 text-[11px] text-gray-600">
          {ajustes === null && <li>Cargando…</li>}
          {ajustes?.length === 0 && <li>Sin cambios registrados.</li>}
          {(todo ? ajustes : ajustes?.slice(0, VISIBLES))?.map(a => (
            <li key={a.id} className="flex justify-between gap-2">
              <span className="truncate">
                {formatFechaHora(a.fecha)} · {a.registrado_por}
              </span>
              <span className="shrink-0 font-semibold text-cai-black tabular-nums">
                {a.antes} → {a.despues}
              </span>
            </li>
          ))}
          {!todo && ajustes?.length > VISIBLES && (
            <li>
              <button
                type="button"
                onClick={() => setTodo(true)}
                className="font-semibold text-gray-600 hover:text-cai-dark cursor-pointer"
              >
                Ver todo ({ajustes.length})
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
