import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import { actualizarEstado, obtenerEstado, suscribir } from './estado'

const NovedadesContext = createContext(null)

/**
 * Provee el catálogo de ajustes (`{ id, numero, titulo }`, ver
 * `modules/prestamos/novedades.js`) y la versión que se está viendo.
 */
export function NovedadesProvider({ catalogo, children }) {
  const estado = useSyncExternalStore(suscribir, obtenerEstado)
  // Los estilos que cambian por versión (ajuste 11, contraste) cuelgan de <html data-version>
  useEffect(() => {
    document.documentElement.dataset.version = estado.modo
  }, [estado.modo])
  // Ajuste que se abrió desde el inicio: el panel prepara la pantalla con un
  // ejemplo y muestra qué mirar, hasta que se cierre. Solo en memoria.
  const [escenario, setEscenario] = useState(null) // { id, preparado } | null
  const value = useMemo(
    () => ({
      catalogo,
      modo: estado.modo,
      marcas: estado.marcas,
      setModo: modo => actualizarEstado({ modo }),
      setMarcas: marcas => actualizarEstado({ marcas }),
      escenario,
      iniciarEscenario: id => {
        actualizarEstado({ modo: 'ajustada' })
        setEscenario({ id, preparado: false })
      },
      marcarPreparado: () => setEscenario(e => e && { ...e, preparado: true }),
      cerrarEscenario: () => setEscenario(null),
    }),
    [catalogo, estado, escenario]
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
