import React, { useEffect, useRef } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useNovedades, etiquetaNovedad } from '../../../novedades'

/**
 * Ejemplo de un ajuste abierto desde el inicio: prepara la pantalla con el caso
 * (ver `preparar` en `novedades.js`) cuando cargan los datos y muestra qué mirar.
 */
export default function EjemploAjuste({ ctx, abrirAyuda }) {
  const novedades = useNovedades()
  const escenario = novedades?.escenario
  const entrada = escenario && novedades.catalogo.find(n => n.id === escenario.id)
  const preparando = useRef(false)

  const datosListos =
    !ctx.isLoading && (ctx.prestamosArticulos?.length ?? 0) > 0 && !!ctx.prestamosActivos

  useEffect(() => {
    if (!entrada || escenario.preparado || !datosListos || preparando.current) return
    if (!entrada.preparar) {
      novedades.marcarPreparado()
      return
    }
    preparando.current = true
    Promise.resolve(entrada.preparar(ctx, { abrirAyuda }))
      .then(resultado => {
        if (resultado !== false) novedades.marcarPreparado()
      })
      .finally(() => {
        preparando.current = false
      })
  }, [entrada, escenario, datosListos, ctx, abrirAyuda, novedades])

  if (!entrada) return null
  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-xl border-l-4 border-cai-yellow bg-white px-4 py-3 shadow-sm"
    >
      <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-cai-black" />
      <p className="flex-1 text-sm text-cai-black">
        <span className="font-bold">
          Ejemplo · {etiquetaNovedad(entrada)}: {entrada.titulo}.
        </span>{' '}
        {entrada.pista}
      </p>
      <button
        onClick={novedades.cerrarEscenario}
        aria-label="Cerrar ejemplo"
        className="p-1 -m-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
