import React from 'react'
import { Navigate, Route, Routes, useNavigate, Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, Smartphone, FlaskConical } from 'lucide-react'
import { ThemeProvider } from './core/theme'
import { ROUTE_PATHS, buildPrestamosPath } from './core/routing'
import { DemoAuthProvider } from './modules/auth'
import { PrestamosProvider, PrestamosPage, PrestamosAutorregistroPage } from './modules/prestamos'
import { GRUPOS_AJUSTES, NOVEDADES_PRESTAMOS } from './modules/prestamos/novedades'
import { NovedadesProvider } from './novedades'
import { actualizarEstado } from './novedades/estado'

function AvisoPrototipo() {
  return (
    <div className="fixed bottom-[72px] lg:bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-1.5 rounded-full bg-cai-black text-white/80 text-[11px] font-medium border border-white/10 pointer-events-none">
      <FlaskConical className="w-3.5 h-3.5 text-cai-yellow" />
      Prototipo académico · datos ficticios
    </div>
  )
}

/**
 * Cambios tras el testeo, agrupados por tarea. Cada uno dice qué cambió, por qué
 * (el hallazgo del testeo) y lleva a la pantalla donde se ve, en la versión ajustada.
 */
function ListaCambios() {
  return (
    <section aria-labelledby="cambios-titulo" className="mt-10">
      <h2
        id="cambios-titulo"
        className="text-xs font-bold uppercase tracking-widest text-cai-black"
      >
        Cambios tras el testeo
      </h2>
      <p className="text-xs text-cai-gray mt-1 mb-4">
        {NOVEDADES_PRESTAMOS.length} ajustes a partir de las pruebas con 4 personas (SUS 53).
        Compáralos con el interruptor <strong>Testeada / Ajustada</strong> del panel.
      </p>
      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
        {GRUPOS_AJUSTES.map(grupo => (
          <div key={grupo}>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
              {grupo}
            </h3>
            <ul className="-mx-2">
              {NOVEDADES_PRESTAMOS.filter(n => n.grupo === grupo).map(n => (
                <li key={n.id}>
                  <Link
                    to={buildPrestamosPath(n.tab)}
                    onClick={() => actualizarEstado({ modo: 'ajustada' })}
                    className="group flex items-start gap-3 px-2 py-2 rounded-lg hover:bg-white transition-colors duration-150"
                  >
                    <span className="mt-0.5 w-6 shrink-0 text-xs font-bold text-mod-prestamos tabular-nums">
                      {n.numero}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-cai-black">{n.titulo}</span>
                      <span className="block text-xs text-cai-gray">{n.porque}</span>
                    </span>
                    <ArrowRight className="mt-0.5 w-4 h-4 shrink-0 text-gray-300 group-hover:text-mod-prestamos transition-colors duration-150" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Inicio() {
  const opciones = [
    {
      to: buildPrestamosPath(),
      icono: ClipboardList,
      titulo: 'Panel del mesón',
      texto: 'Prestar, devolver, multas e inventario.',
    },
    {
      to: ROUTE_PATHS.autorregistro,
      icono: Smartphone,
      titulo: 'Autorregistro',
      texto: 'El formulario que el estudiante abre en su celular.',
    },
  ]
  return (
    <div className="min-h-screen bg-cai-surface flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-3xl w-full">
        <p className="text-xs font-bold uppercase tracking-widest text-mod-prestamos mb-2">
          Prototipo · IHC
        </p>
        <h1 className="text-3xl font-black text-cai-black mb-3">Módulo de Préstamos</h1>
        <p className="text-sm text-cai-gray mb-8 max-w-xl">
          Funciona en tu navegador con datos ficticios. No se envía ningún correo.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {opciones.map(({ to, icono: Icono, titulo, texto }) => (
            <Link
              key={to}
              to={to}
              className="group block bg-white border border-cai-border rounded-lg p-5 cursor-pointer transition-colors duration-150 hover:border-mod-prestamos"
            >
              <Icono className="w-6 h-6 text-mod-prestamos mb-3" />
              <h2 className="font-bold text-cai-black mb-1">{titulo}</h2>
              <p className="text-xs text-cai-gray leading-relaxed">{texto}</p>
            </Link>
          ))}
        </div>
        <ListaCambios />
        <ul className="mt-8 text-xs text-cai-gray space-y-1">
          <li>· RUT de prueba: cualquiera de la pestaña Estudiantes, o uno nuevo.</li>
          <li>
            · Código de verificación: <strong>123456</strong>.
          </li>
          <li>· Rol y reinicio de datos: arriba a la derecha.</li>
        </ul>
      </div>
    </div>
  )
}

function PrestamosRoute() {
  const navigate = useNavigate()
  return (
    <PrestamosProvider>
      <PrestamosPage onBack={() => navigate(ROUTE_PATHS.home)} />
    </PrestamosProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <DemoAuthProvider>
        <NovedadesProvider catalogo={NOVEDADES_PRESTAMOS}>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/prestamos/autorregistro" element={<PrestamosAutorregistroPage />} />
            <Route path="/prestamos" element={<Navigate to={buildPrestamosPath()} replace />} />
            <Route path="/prestamos/:tab" element={<PrestamosRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AvisoPrototipo />
        </NovedadesProvider>
      </DemoAuthProvider>
    </ThemeProvider>
  )
}
