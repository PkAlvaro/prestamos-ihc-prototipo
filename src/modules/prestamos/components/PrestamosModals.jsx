import React, { useEffect, useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { QRCode } from 'react-qr-code'
import { CARRERAS } from '../constants'
import useSubmitGuard from '../hooks/useSubmitGuard'

// En el sistema real el QR apunta a un subdominio propio, corto y fácil de
// escribir a mano. En el prototipo apunta al autorregistro de este mismo sitio,
// así el QR se puede probar con un celular.
const AUTORREGISTRO_URL = `${window.location.origin}${window.location.pathname}#/prestamos/autorregistro`
const AUTORREGISTRO_TEXTO = `${window.location.host}${window.location.pathname}`.replace(/\/$/, '')
import CobroArriendoModal from './CobroArriendoModal'
import ComboModal from './ComboModal'
import DevolucionModal from './DevolucionModal'
import TransferirPrestamoModal from './TransferirPrestamoModal'
import DevolverLoteModal from './DevolverLoteModal'
import ConfirmDialog from './ConfirmDialog'
import ConfirmarDevolucionModal from './ConfirmarDevolucionModal'
import CorregirPrestamoModal from './CorregirPrestamoModal'
import RecordatorioVencidosModal from './RecordatorioVencidosModal'
import RecordatorioPersonaModal from './RecordatorioPersonaModal'
import { PonerEnEsperaBoton } from './AtencionesEnEspera'
import { useNovedad } from '../../../novedades'
import {
  NuevoArticuloForm,
  AgregarExistenciasForm,
  AjustarStockForm,
  NuevoInsumoForm,
  ReponerInsumoForm,
} from './FormulariosInventario'
import { ReportarDiferenciaForm, RevisarReporteModal } from './DisponibilidadPorRevisar'

const INPUT_CLS =
  'w-full bg-cai-surface border border-cai-border rounded-xl py-3 px-4 text-sm font-semibold text-cai-black outline-none transition-shadow duration-[120ms]'

const CloseBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    className="w-8 h-8 flex items-center justify-center rounded-full transition-colors cursor-pointer bg-white border border-cai-border text-[#888884] hover:bg-cai-surface"
  >
    <X className="w-4 h-4" />
  </button>
)

export default function PrestamosModals({ ctx }) {
  const { activa: stockDirecto } = useNovedad('stock-directo')
  const { devolucionModal, setDevolucionModal, handleConfirmarDevolucion } = ctx
  const [carreraOtro, setCarreraOtro] = useState(false)
  const [busy, guard] = useSubmitGuard()
  const materiales = ctx.prestamosArticulos ?? []

  useEffect(() => {
    if (!ctx.showConsentModal) setCarreraOtro(false)
  }, [ctx.showConsentModal])

  const handleCarreraChange = e => {
    const val = e.target.value
    if (val === '__otro__') {
      setCarreraOtro(true)
      ctx.setNuevoEstudiante({ ...ctx.nuevoEstudiante, carrera: '' })
    } else {
      setCarreraOtro(false)
      ctx.setNuevoEstudiante({ ...ctx.nuevoEstudiante, carrera: val })
    }
  }

  const {
    showNuevoArticulo,
    setShowNuevoArticulo,
    ajustarStockArticulo,
    setAjustarStockArticulo,
    setAjustarStockValor,
    handleAjustarStockArticulo,
    showNuevoInsumo,
    setShowNuevoInsumo,
    showReponerInsumo,
    setShowReponerInsumo,
    handleReponerInsumo,
    showConsentModal,
    setShowConsentModal,
    terminosTexto,
    nuevoEstudiante,
    setNuevoEstudiante,
    handleSolicitarVerificacion,
    handleConfirmarVerificacion,
    handleVolverAEditarDatos,
    handleAtenderOtroMientras,
    verificacion,
    codigoVerificacion,
    setCodigoVerificacion,
    rutReadOnly,
    rutNormalizado,
    rutError,
    rutInputRef,
    nombreInputRef,
  } = ctx

  return (
    <>
      {devolucionModal && (
        <DevolucionModal
          prestamo={devolucionModal.prestamo}
          multa={devolucionModal.multa}
          onConfirm={handleConfirmarDevolucion}
          onClose={() => setDevolucionModal(null)}
        />
      )}
      {ctx.cobroArriendoModal && (
        <CobroArriendoModal
          evaluacion={ctx.cobroArriendoModal.evaluacion}
          articulos={ctx.cobroArriendoModal.articulos}
          onGuardarCarrera={ctx.handleGuardarCarreraCobro}
          onConfirm={ctx.handleConfirmarCobroArriendo}
          onClose={() => ctx.setCobroArriendoModal(null)}
        />
      )}
      {ctx.resumenDevolucion && (
        <ConfirmarDevolucionModal
          prestamo={ctx.resumenDevolucion}
          onConfirm={ctx.handleConfirmarDevolucionSimple}
          onClose={() => ctx.setResumenDevolucion(null)}
        />
      )}
      {ctx.confirmacion && (
        <ConfirmDialog confirmacion={ctx.confirmacion} onResolve={ctx.resolverConfirmacion} />
      )}
      {ctx.devolverLoteModal && (
        <DevolverLoteModal
          modal={ctx.devolverLoteModal}
          onConfirm={ctx.handleConfirmarDevolverLote}
          onClose={() => ctx.setDevolverLoteModal(null)}
        />
      )}
      {ctx.transferirModal && (
        <TransferirPrestamoModal
          modal={ctx.transferirModal}
          onConfirm={ctx.handleConfirmarTransferir}
          onClose={() => ctx.setTransferirModal(null)}
        />
      )}
      {ctx.recordatorioModal && (
        <RecordatorioVencidosModal
          prestamos={ctx.prestamosVencidos ?? []}
          preseleccion={ctx.recordatorioModal.preseleccion}
          onEnviar={ctx.handleEnviarRecordatorios}
          onClose={() => ctx.setRecordatorioModal(null)}
        />
      )}
      {ctx.recordatorioPersona && (
        <RecordatorioPersonaModal
          prestamos={ctx.recordatorioPersona}
          onEnviar={ctx.handleEnviarRecordatorioPersona}
          onClose={() => ctx.setRecordatorioPersona(null)}
        />
      )}
      {ctx.corregirModal && (
        <CorregirPrestamoModal
          prestamo={ctx.corregirModal}
          articulos={ctx.prestamosArticulos ?? []}
          onCorregir={ctx.handleCorregirArticulo}
          onAnular={ctx.handleAnularPrestamo}
          onClose={() => ctx.setCorregirModal(null)}
        />
      )}
      {ctx.editingCombo && (
        <ComboModal
          combo={ctx.editingCombo}
          articulos={ctx.prestamosArticulos}
          onSave={ctx.handleGuardarCombo}
          onDelete={ctx.handleEliminarCombo}
          onClose={() => ctx.setEditingCombo(null)}
        />
      )}
      {/* Modal Nuevo Artículo */}
      {showNuevoArticulo && (
        <NuevoArticuloForm
          materiales={materiales}
          onEnviar={ctx.handleCrearArticuloConDatos}
          onCerrar={() => setShowNuevoArticulo(false)}
          // Ajuste 10: si ya existe, se ajusta su total (queda en Stock › Cambios)
          textoExistente={stockDirecto ? 'ajusta su total' : undefined}
          onAgregarExistencias={m => {
            setShowNuevoArticulo(false)
            if (stockDirecto) setAjustarStockArticulo(m)
            else ctx.setAgregarExistenciasDe({ nombre: m.nombre })
          }}
        />
      )}
      {ctx.agregarExistenciasDe && (
        <AgregarExistenciasForm
          materiales={materiales}
          nombreInicial={ctx.agregarExistenciasDe.nombre}
          onEnviar={ctx.handleAgregarExistencias}
          onCerrar={() => ctx.setAgregarExistenciasDe(null)}
        />
      )}
      {ctx.reportarDiferenciaDe && (
        <ReportarDiferenciaForm
          articulo={ctx.reportarDiferenciaDe}
          onEnviar={ctx.handleReportarDiferencia}
          onCerrar={() => ctx.setReportarDiferenciaDe(null)}
        />
      )}
      {ctx.revisarReporteDe && (
        <RevisarReporteModal
          articulo={ctx.revisarReporteDe}
          onMarcarRevisado={ctx.handleRevisarReporte}
          onAjustarStock={articulo => {
            ctx.setRevisarReporteDe(null)
            setAjustarStockArticulo(articulo)
            setAjustarStockValor(articulo.stock_total)
          }}
          onCerrar={() => ctx.setRevisarReporteDe(null)}
        />
      )}

      {/* Modal Ajustar Stock de Artículo: control total (subir, bajar o fijar un valor) */}
      {ajustarStockArticulo && (
        <AjustarStockForm
          articulo={ajustarStockArticulo}
          onEnviar={handleAjustarStockArticulo}
          onCerrar={() => setAjustarStockArticulo(null)}
        />
      )}

      {/* Modal Nuevo Insumo */}
      {showNuevoInsumo && (
        <NuevoInsumoForm
          onEnviar={ctx.handleCrearInsumoConDatos}
          onCerrar={() => setShowNuevoInsumo(false)}
        />
      )}

      {/* Modal Reponer Insumo */}
      {showReponerInsumo && (
        <ReponerInsumoForm
          insumo={
            (ctx.insumos ?? []).find(i => i.id === showReponerInsumo) ?? {
              id: showReponerInsumo,
              nombre: '',
              stock_actual: 0,
            }
          }
          onEnviar={handleReponerInsumo}
          onCerrar={() => setShowReponerInsumo(null)}
        />
      )}

      {/* Modal Consentimiento */}
      {showConsentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col bg-white border border-cai-border"
            style={{ maxHeight: '90vh' }}
          >
            <div className="p-6 flex justify-between items-center shrink-0 bg-cai-surface border-b border-cai-border">
              <h3 className="font-bold text-lg text-cai-black">
                {verificacion ? 'Verificar correo' : 'Registro de Estudiante'}
              </h3>
              <CloseBtn
                onClick={() => {
                  handleVolverAEditarDatos()
                  setShowConsentModal(false)
                }}
              />
            </div>

            {verificacion ? (
              <>
                <div className="p-6 overflow-y-auto space-y-4">
                  <div className="p-4 rounded-xl bg-[#16A34A14] border border-[#16A34A33]">
                    <p className="text-sm font-semibold text-cai-black">
                      Enviamos un código de 6 dígitos a{' '}
                      <span className="font-bold">{verificacion.emailEnmascarado}</span>.
                    </p>
                    <p className="text-xs mt-2 font-medium text-[#888884]">
                      Pídele al estudiante que revise su correo ahora mismo y te dicte el código
                      para confirmar que le pertenece. Expira en{' '}
                      {Math.max(0, Math.round((verificacion.expiraEn - Date.now()) / 60000))}{' '}
                      minutos.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                      Código de verificación <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      autoFocus
                      value={codigoVerificacion}
                      onChange={e =>
                        setCodigoVerificacion(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      className={`${INPUT_CLS} text-center text-2xl font-black tracking-[0.5em]`}
                      placeholder="000000"
                      onFocus={e => (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')}
                      onBlur={e => (e.target.style.boxShadow = 'none')}
                    />
                  </div>

                  <div className="flex justify-between text-xs font-semibold">
                    <button
                      onClick={handleVolverAEditarDatos}
                      className="text-[#888884] hover:text-cai-black transition-colors cursor-pointer"
                    >
                      ← Volver a editar datos
                    </button>
                    <button
                      onClick={guard(handleSolicitarVerificacion)}
                      disabled={busy}
                      className="text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
                    >
                      Reenviar código
                    </button>
                  </div>

                  <button
                    onClick={handleAtenderOtroMientras}
                    className="w-full py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Dejar en espera y atender a otra persona
                  </button>
                </div>

                <div className="p-6 shrink-0 bg-cai-surface border-t border-cai-border">
                  <button
                    onClick={guard(handleConfirmarVerificacion)}
                    disabled={busy || codigoVerificacion.length !== 6}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors cursor-pointer active:scale-[0.98]"
                  >
                    Confirmar y Registrar
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="p-6 overflow-y-auto space-y-4">
                  {/* Autorregistro por QR: preferido — el propio estudiante llena sus
                      datos y confirma el código, sin que el staff lo haga por él. */}
                  <div className="p-4 rounded-xl bg-cai-surface border border-cai-border flex items-center gap-4">
                    <div className="bg-white rounded-lg p-2 shrink-0">
                      <QRCode value={AUTORREGISTRO_URL} size={72} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-cai-black uppercase mb-1">
                        Recomendado: que se autorregistre
                      </p>
                      <p className="text-[11px] text-[#888884] font-medium mb-1.5">
                        Que el estudiante escanee este código con su celular, llene sus datos y
                        confirme el código él mismo. Cuando termine, solo ingresa su RUT abajo.
                      </p>
                      <p className="text-[11px] font-bold text-cai-black">{AUTORREGISTRO_TEXTO}</p>
                    </div>
                  </div>

                  {/* Términos */}
                  <div className="p-4 rounded-xl bg-[#16A34A14] border border-[#16A34A33]">
                    <p className="text-sm font-semibold mb-2 text-cai-black">
                      Términos y Condiciones
                    </p>
                    <div className="text-xs whitespace-pre-wrap font-medium text-[#888884]">
                      {terminosTexto}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {/* Intercambio toggle */}
                    <div className="col-span-2">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={nuevoEstudiante.es_intercambio}
                          onChange={e =>
                            setNuevoEstudiante({
                              ...nuevoEstudiante,
                              es_intercambio: e.target.checked,
                              rut: '',
                            })
                          }
                          className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                        />
                        <span className="text-xs font-bold text-gray-500 uppercase">
                          Estudiante de intercambio
                        </span>
                      </label>
                    </div>

                    {/* RUT / ID */}
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                        {nuevoEstudiante.es_intercambio ? 'Identificador' : 'RUT'}{' '}
                        <span className="text-red-400">*</span>
                      </label>
                      <input
                        ref={rutInputRef}
                        type="text"
                        inputMode={nuevoEstudiante.es_intercambio ? 'text' : 'numeric'}
                        value={nuevoEstudiante.rut}
                        disabled={rutReadOnly}
                        onChange={e =>
                          setNuevoEstudiante({ ...nuevoEstudiante, rut: e.target.value })
                        }
                        className={`${INPUT_CLS} ${rutReadOnly ? 'opacity-50' : ''}`}
                        style={{
                          '--border-c': rutError
                            ? '#f87171'
                            : nuevoEstudiante.rut && !rutError
                              ? '#34d399'
                              : undefined,
                        }}
                        placeholder={
                          nuevoEstudiante.es_intercambio ? 'Ej: Pasaporte o ID' : 'Ej: 12345678-9'
                        }
                        onFocus={e => (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')}
                        onBlur={e => (e.target.style.boxShadow = 'none')}
                      />
                      {rutError && (
                        <p className="mt-2 text-xs font-semibold text-red-500 flex items-center gap-1">
                          <span>✗</span> {rutError}
                        </p>
                      )}
                      {rutNormalizado && !rutError && nuevoEstudiante.rut && (
                        <p className="mt-2 text-xs font-semibold text-emerald-500 flex items-center gap-1">
                          <span>✓</span> {nuevoEstudiante.es_intercambio ? 'ID' : 'RUT'}:{' '}
                          {rutNormalizado}
                        </p>
                      )}
                    </div>

                    {/* Nombre */}
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                        Nombre Completo <span className="text-red-400">*</span>
                      </label>
                      <input
                        ref={nombreInputRef}
                        type="text"
                        value={nuevoEstudiante.nombre}
                        onChange={e =>
                          setNuevoEstudiante({ ...nuevoEstudiante, nombre: e.target.value })
                        }
                        className={INPUT_CLS}
                        placeholder="Ej: Juan Pérez"
                        onFocus={e => (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')}
                        onBlur={e => (e.target.style.boxShadow = 'none')}
                      />
                    </div>

                    {/* Email */}
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                        Correo Electrónico (UC) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="email"
                        value={nuevoEstudiante.email}
                        onChange={e =>
                          setNuevoEstudiante({
                            ...nuevoEstudiante,
                            email: e.target.value.trim().toLowerCase(),
                          })
                        }
                        className={INPUT_CLS}
                        placeholder="Ej: juan.perez@ejemplo.cl"
                        onFocus={e => (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')}
                        onBlur={e => (e.target.style.boxShadow = 'none')}
                      />
                    </div>

                    {/* Carrera */}
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                        Carrera <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={carreraOtro ? '__otro__' : nuevoEstudiante.carrera}
                        onChange={handleCarreraChange}
                        className={`${INPUT_CLS} cursor-pointer`}
                        onFocus={e => (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')}
                        onBlur={e => (e.target.style.boxShadow = 'none')}
                      >
                        <option value="">Seleccionar carrera...</option>
                        {CARRERAS.map(c => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value="__otro__">Otra</option>
                      </select>
                      {carreraOtro && (
                        <input
                          type="text"
                          value={nuevoEstudiante.carrera}
                          onChange={e =>
                            setNuevoEstudiante({ ...nuevoEstudiante, carrera: e.target.value })
                          }
                          autoFocus
                          className={`${INPUT_CLS} mt-2`}
                          placeholder="Escribe tu carrera"
                          onFocus={e =>
                            (e.target.style.boxShadow = '0 0 0 2px rgba(22,163,74,0.3)')
                          }
                          onBlur={e => (e.target.style.boxShadow = 'none')}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 shrink-0 bg-cai-surface border-t border-cai-border flex gap-2">
                  <button
                    onClick={guard(handleSolicitarVerificacion)}
                    disabled={busy}
                    className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Aceptar Términos y Enviar Código
                  </button>
                  <div className="w-44 shrink-0">
                    <PonerEnEsperaBoton onMinimizar={ctx.handleMinimizarAtencion} disabled={busy} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
