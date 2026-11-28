import React from 'react'
import { X } from 'lucide-react'
import useEscape from '../hooks/useEscape'
import { REGLA_MULTA } from '../constants'
import { MarcaNuevo, useNovedad } from '../../../novedades'
import { RESPONDER_A } from '../utils/recordatorio'

/** Ayuda de la versión testeada (la del sistema real). */
const SECCIONES_TESTEADA = [
  {
    titulo: 'Prestar un artículo',
    texto:
      'En "Nuevo préstamo" escanea el TUC o escribe el RUT del estudiante, busca cada artículo por nombre y aprieta "Realizar Préstamo". Si el estudiante no está registrado, usa "Nuevo ingreso": lo más cómodo es que se autorregistre escaneando el QR.',
  },
  {
    titulo: 'Devolver',
    texto:
      'En "Activos", busca el préstamo y aprieta "Devolver". Si hay multa o un arriendo pendiente, se abre una ventana para registrar el cobro. Si la persona tiene varios préstamos, "Devolver todo" los devuelve juntos. Cada fila muestra la fecha y hora en que se prestó.',
  },
  {
    titulo: 'Cómo se calcula la multa',
    texto: `${REGLA_MULTA} Si el estudiante reclama la multa, elige "Condonar multa" e indica el motivo.`,
  },
  {
    titulo: 'Me equivoqué',
    texto:
      'Si devolviste por error, o la multa se reclama después de registrarla, abre "Historial" y aprieta "Reabrir" en ese préstamo. Si ya se había cobrado multa, el sistema te avisa el monto que hay que reintegrar al estudiante para que la contabilidad cuadre. Si el préstamo quedó a nombre de otra persona, usa "Transferir" en "Activos".',
  },
  {
    titulo: 'Vencidos y recordatorios',
    texto:
      '"Vencidos" lista lo que ya pasó las 48 horas hábiles. Desde "Mailing" puedes avisar a los estudiantes por correo, de forma manual o automática.',
  },
]

/** Ajuste 13: ayuda de la versión ajustada, ordenada por tarea. */
const SECCIONES_AJUSTADA = [
  {
    titulo: 'Prestar',
    texto:
      'En "Nuevo préstamo", escribe o escanea el RUT de la persona (o busca su nombre) en la barra. Luego busca cada artículo: entiende nombres habituales ("bata" encuentra los delantales). Cada vez que eliges a alguien o agregas algo, aparece un aviso. Termina con "Realizar Préstamo".',
  },
  {
    titulo: 'Elegir a la persona correcta',
    texto:
      'Cada persona muestra su RUT, carrera y préstamos activos. Si hay otra con un nombre parecido, se avisa: confirma el RUT antes de prestar.',
  },
  {
    titulo: 'Si alguien tiene que esperar',
    texto:
      'Usa "Poner en espera" y elige el motivo. Lo que llevaba queda en la bandeja "En espera"; "Retomar" lo vuelve a poner en pantalla.',
  },
  {
    titulo: 'Devolver',
    texto:
      'En "Activos", aprieta "Devolver", revisa la persona y el artículo, y aprieta "Confirmar devolución". "Devolver todo" devuelve juntos los préstamos de una persona. Si hay multa o arriendo pendiente, se registra el cobro.',
  },
  {
    titulo: 'Me equivoqué',
    texto:
      'Si se anotó otro artículo o no se llevó nada, usa "Corregir" (lápiz) en el préstamo. Si devolviste por error, "Revertir" en "Movimientos de hoy" (se vacía a medianoche; lo anterior queda en "Historial"). Las correcciones también se deshacen ahí. Si otra persona deja su TUC y se queda con el préstamo, usa "Pasar a otra persona".',
  },
  {
    titulo: 'Notas',
    texto: '"Agregar nota" solo anota algo en el préstamo; no lo cambia.',
  },
  {
    titulo: 'Multas',
    texto: `${REGLA_MULTA} Si el estudiante reclama la multa, elige "Condonar multa" e indica el motivo.`,
  },
  {
    titulo: 'Vencidos y recordatorios',
    texto: `En "Vencidos", "Recordar" escribe un correo a esa persona con el detalle de sus préstamos: puedes editarlo y lo revisas antes de enviar. "Recordar por correo" avisa a varias a la vez. Las respuestas llegan a ${RESPONDER_A}. Los avisos automáticos se configuran en "Mailing".`,
  },
  {
    titulo: 'Inventario',
    texto:
      'Si lo que ves en el estante no coincide con el sistema, ajusta el total con − / + al elegir el material, o en "Stock". Cada cambio queda en el "Historial de stock". Los formularios de "Stock" avisan qué falta en cada campo sin borrar lo escrito.',
  },
]

export default function AyudaModal({ onClose }) {
  useEscape(onClose)
  const { activa: ayudaNueva } = useNovedad('ayuda')
  const secciones = ayudaNueva ? SECCIONES_AJUSTADA : SECCIONES_TESTEADA
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg sm:mx-4 overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cai-border">
          <h2 className="font-bold text-base text-cai-black flex items-center gap-2">
            Ayuda · Préstamos <MarcaNuevo novedad="ayuda" />
          </h2>
          <button
            onClick={onClose}
            aria-label="Cerrar ayuda"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-cai-surface border border-cai-border text-gray-400 hover:bg-gray-100 transition-colors duration-[120ms] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {secciones.map(({ titulo, texto }) => (
            <section key={titulo}>
              <h3 className="text-sm font-bold text-cai-black mb-1">{titulo}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{texto}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
