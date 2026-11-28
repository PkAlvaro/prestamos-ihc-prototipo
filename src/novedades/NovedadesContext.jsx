import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react'
import { actualizarEstado, obtenerEstado, suscribir } from './estado'

const NovedadesContext = createContext(null)

/**
 * Provee el catálogo de ajustes (`{ id, numero, titulo }`, ver
 * `modules/prestamos/novedades.js`) y la versión que se está viendo.
 */
export function NovedadesProvider({ catalogo, children }) {
  const estado = useSyncExternalStore(suscribir, obtenerEstado)
  // Los estilos que cambian por versión (ajuste 9, contraste) cuelgan de <html data-version>
  useEffect(() => {
    document.documentElement.dataset.version = estado.modo
  }, [estado.modo])
  const value = useMemo(
    () => ({
      catalogo,
      modo: estado.modo,
      marcas: estado.marcas,
      setModo: modo => actualizarEstado({ modo }),
      setMarcas: marcas => actualizarEstado({ marcas }),
    }),
    [catalogo, estado]
  )
  return <NovedadesContext.Provider value={value}>{children}</NovedadesContext.Provider>
}

/** "Ajuste 3": el número del ajuste en el análisis del testeo. */
export const etiquetaNovedad = n => `Ajuste ${n.numero}`

export function useNovedades() {
  return useContext(NovedadesContext)
}

/** `{ activa, novedad }` de un ajuste: `activa` es false en la versión testeada. */
export function useNovedad(id) {
  const ctx = useNovedades()
  const novedad = ctx?.catalogo.find(n => n.id === id)
  return { activa: !ctx || ctx.modo === 'ajustada', novedad }
}
