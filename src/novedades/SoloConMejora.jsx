import { useNovedad } from './NovedadesContext'

/** Muestra `children` solo con el ajuste aplicado; si no, `original` (lo de la versión testeada). */
export default function SoloConMejora({ novedad, children, original = null }) {
  const { activa } = useNovedad(novedad)
  return activa ? children : original
}
