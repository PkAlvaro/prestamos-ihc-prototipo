import React from 'react'
import { Package, User } from 'lucide-react'
import { MarcaNuevo, useNovedad } from '../../../novedades'
import { AvisoPorRevisar } from './DisponibilidadPorRevisar'

const formatPesos = n => `$${(n ?? 0).toLocaleString('es-CL')}`

/** Fila de un material sugerido: nombre, código, disponibilidad y, si aplica, por qué coincide. */
export function FilaMaterial({ art, resaltado = false, onElegir, onResaltar }) {
  const { activa: stockDirecto } = useNovedad('stock-directo')
  const sinUnidades = art.stock_disponible <= 0
  return (
    <button
      role="option"
      aria-selected={resaltado}
      onClick={() => onElegir(art)}
      onMouseEnter={onResaltar}
      className={`w-full text-left px-5 py-3 transition-colors duration-[120ms] flex items-center gap-3 outline-none border-b border-cai-border cursor-pointer ${resaltado ? 'bg-emerald-50' : 'hover:bg-[var(--surface-lt)]'}`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${sinUnidades ? 'bg-gray-100' : 'bg-emerald-100'}`}
      >
        <Package className={`w-4 h-4 ${sinUnidades ? 'text-gray-400' : 'text-emerald-600'}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold truncate text-cai-black">{art.nombre}</p>
        <p
          className={`text-[10px] font-semibold uppercase tracking-wider ${sinUnidades ? 'text-gray-400' : 'text-emerald-600'}`}
        >
          {art.codigo && <span className="text-gray-400">{art.codigo} · </span>}
          {sinUnidades
            ? 'Sin unidades libres'
            : `${art.stock_disponible} disponible${art.stock_disponible !== 1 ? 's' : ''}`}
        </p>
        {!stockDirecto && art.reporte_pendiente && (
          <div className="mt-1">
            <AvisoPorRevisar articulo={art} compacto />
          </div>
        )}
      </div>
      {art._coincidencia && (
        <span
          className="shrink-0 max-w-[45%] truncate px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-semibold"
          title={
            art._coincidencia.tipo === 'alias'
              ? 'Coincide con otro nombre registrado para este artículo'
              : 'Coincide por sinónimo'
          }
        >
          «{art._coincidencia.buscado}» ={' '}
          {art._coincidencia.tipo === 'alias' ? 'otro nombre' : art._coincidencia.es}
        </span>
      )}
    </button>
  )
}

/** Nombre de pila y primer apellido, sin tildes: "Catalina Pizarro". */
const nombreCorto = n =>
  String(n ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/\s+/)
    .slice(0, 2)
    .join(' ')

function FilaPersona({ persona, resaltado, onElegir, onResaltar, activos, homonimo, detalle }) {
  return (
    <button
      role="option"
      aria-selected={resaltado}
      onClick={() => onElegir(persona)}
      onMouseEnter={onResaltar}
      className={`w-full text-left px-5 py-3 transition-colors duration-[120ms] flex items-center gap-3 outline-none border-b border-cai-border cursor-pointer ${resaltado ? 'bg-emerald-50' : 'hover:bg-[var(--surface-lt)]'}`}
    >
      <div className="w-8 h-8 rounded-full bg-cai-surface border border-cai-border flex items-center justify-center shrink-0">
        <User className="w-4 h-4 text-gray-500" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold truncate text-cai-black">{persona.nombre}</p>
        <p className="text-[11px] font-mono text-gray-500">
          {persona.rut}
          {detalle && (
            <span className="font-sans text-gray-600">
              {' · '}
              {persona.carrera || 'Sin carrera registrada'}
            </span>
          )}
        </p>
        {detalle && (
          <p className="text-[11px] text-gray-600">
            {activos > 0
              ? `${activos} préstamo${activos !== 1 ? 's' : ''} activo${activos !== 1 ? 's' : ''}`
              : 'Sin préstamos activos'}
          </p>
        )}
        {detalle && homonimo && (
          <p className="mt-1 inline-flex px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold">
            Nombre parecido a otra persona: confirma el RUT
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        {persona.multa_acumulada > 0 && (
          <span className="px-1.5 py-0.5 rounded-md bg-red-50 text-red-600 text-[10px] font-bold">
            Multa {formatPesos(persona.multa_acumulada)}
          </span>
        )}
        {!persona.consentimiento_aceptado && (
          <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold">
            Falta consentimiento
          </span>
        )}
      </div>
    </button>
  )
}

// Ajuste 3: cada grupo con su color e ícono, para distinguirlos de un vistazo
const ESTILO_GRUPO = {
  Personas: { icono: User, clase: 'bg-blue-50 text-blue-800 border-l-4 border-l-blue-400' },
  Materiales: {
    icono: Package,
    clase: 'bg-emerald-50 text-emerald-800 border-l-4 border-l-emerald-400',
  },
}

function Grupo({ titulo, cantidad, children, marca = null, distinguir = false }) {
  const estilo = distinguir ? ESTILO_GRUPO[titulo] : null
  const Icono = estilo?.icono
  return (
    <div role="group" aria-label={titulo}>
      <p
        className={`px-5 py-1.5 border-b border-cai-border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${estilo ? estilo.clase : 'bg-cai-surface text-gray-500'}`}
      >
        {Icono && <Icono className="w-3.5 h-3.5" />}
        {titulo} ({cantidad}) {marca}
      </p>
      {children}
    </div>
  )
}

/** ¿Lo escrito parece un RUT (o parte de uno)? Entonces van primero las personas. */
export const pareceRut = texto => /^[0-9][0-9.\-\sKk]*$/.test(String(texto ?? '').trim())

/**
 * Lista plana en el orden en que se muestran, para el teclado. Por defecto
 * personas y luego materiales; con `materialesPrimero`, al revés.
 */
export const itemsDeBusqueda = (personas, materiales, materialesPrimero = false) => {
  const p = personas.map(valor => ({ tipo: 'persona', valor }))
  const m = materiales.map(valor => ({ tipo: 'material', valor }))
  return materialesPrimero ? [...m, ...p] : [...p, ...m]
}

/**
 * Resultados de la barra principal agrupados en «Personas» (RUT y nombre) y
 * «Materiales» (nombre y disponibilidad). Si lo escrito coincide con ambos, se
 * ven las dos secciones y el encargado elige el registro que corresponde.
 * ↑/↓ mueven el resaltado y Enter elige.
 */
export default function SugerenciasBusqueda({
  personas,
  activosPorPersona = {},
  materiales,
  materialesPrimero = false,
  resaltado,
  setResaltado,
  onPersona,
  onMaterial,
}) {
  // Ajuste 1: carrera, préstamos activos y aviso de nombres parecidos
  const { activa: detalle } = useNovedad('identidad-persona')
  // Ajuste 2: grupos con color propio y, si no es un RUT, materiales primero
  const { activa: distinguir } = useNovedad('grupos-barra')
  const repetidos = {}
  for (const p of personas)
    repetidos[nombreCorto(p.nombre)] = (repetidos[nombreCorto(p.nombre)] || 0) + 1
  const marcaIdentidad = <MarcaNuevo novedad="identidad-persona" />
  const marcaGrupos = <MarcaNuevo novedad="grupos-barra" />
  const alReves = distinguir && materialesPrimero
  const inicioPersonas = alReves ? materiales.length : 0
  const inicioMateriales = alReves ? 0 : personas.length

  const grupoPersonas = personas.length > 0 && (
    <Grupo
      key="personas"
      titulo="Personas"
      cantidad={personas.length}
      distinguir={distinguir}
      marca={
        <>
          {detalle && marcaIdentidad}
          {distinguir && marcaGrupos}
        </>
      }
    >
      {personas.map((p, i) => (
        <FilaPersona
          key={p.id}
          persona={p}
          detalle={detalle}
          activos={activosPorPersona[p.id] || 0}
          homonimo={(repetidos[nombreCorto(p.nombre)] || 0) > 1}
          resaltado={resaltado === inicioPersonas + i}
          onElegir={onPersona}
          onResaltar={() => setResaltado(inicioPersonas + i)}
        />
      ))}
    </Grupo>
  )
  const grupoMateriales = materiales.length > 0 && (
    <Grupo
      key="materiales"
      titulo="Materiales"
      cantidad={materiales.length}
      distinguir={distinguir}
    >
      {materiales.map((art, i) => (
        <FilaMaterial
          key={art.id}
          art={art}
          resaltado={resaltado === inicioMateriales + i}
          onElegir={onMaterial}
          onResaltar={() => setResaltado(inicioMateriales + i)}
        />
      ))}
    </Grupo>
  )

  return (
    <div
      role="listbox"
      aria-label="Resultados de búsqueda"
      className="absolute top-[100%] left-0 right-0 mt-2 rounded-xl shadow-xl overflow-hidden z-50 bg-white border border-cai-border max-h-[60vh] overflow-y-auto"
    >
      {alReves ? [grupoMateriales, grupoPersonas] : [grupoPersonas, grupoMateriales]}
    </div>
  )
}
