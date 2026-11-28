import React from 'react'
import { Navigate, Route, Routes, useNavigate, Link } from 'react-router-dom'
import { ClipboardList, Smartphone, FlaskConical } from 'lucide-react'
import { ThemeProvider } from './core/theme'
import { ROUTE_PATHS, buildPrestamosPath } from './core/routing'
import { DemoAuthProvider } from './modules/auth'
import { PrestamosProvider, PrestamosPage, PrestamosAutorregistroPage } from './modules/prestamos'
import { NOVEDADES_PRESTAMOS } from './modules/prestamos/novedades'
import { NovedadesProvider } from './novedades'

function AvisoPrototipo() {
  return (
    <div className="fixed bottom-[72px] lg:bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-1.5 rounded-full bg-cai-black text-white/80 text-[11px] font-medium border border-white/10 pointer-events-none">
      <FlaskConical className="w-3.5 h-3.5 text-cai-yellow" />
      Prototipo académico · datos ficticios
    </div>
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
        <section aria-labelledby="cambios-titulo" className="mt-10">
          <h2
            id="cambios-titulo"
            className="text-xs font-bold uppercase tracking-widest text-cai-black"
          >
            Cambios tras el testeo
          </h2>
          <p className="text-xs text-cai-gray mt-1 mb-3">
            Compáralos en el panel con el interruptor <strong>Testeada / Ajustada</strong>.
          </p>
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-cai-black">
            {NOVEDADES_PRESTAMOS.map(n => (
              <li key={n.id} className="flex gap-2">
                <span className="w-5 shrink-0 text-right font-bold text-mod-prestamos tabular-nums">
                  {n.numero}
                </span>
                <span>{n.titulo}</span>
              </li>
            ))}
          </ol>
        </section>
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
