import { useState } from 'react'
import Button from '../../components/ui/Button'
import Tarjeta from '../../components/ui/Tarjeta'
import Aviso from '../../components/feedback/Aviso'
import EmptyState from '../../components/feedback/EmptyState'
import ModalPrestamo from '../../components/modal/ModalPrestamo'
import ModalRecibo from '../../components/modal/ModalRecibo'
import ConsultasPrestamo from '../prestamos/ConsultasPrestamo'
import useModal from '../../hooks/useModal'
import { obtenerPrestamo } from '../../services/prestamos'
import { mensajeDeError } from '../../utils/errores'

// Recibo de ingresos: parte de consultas.
export default function RecibosPage() {
    const modalPrestamo = useModal()
    const modalRecibo = useModal()
    const [seleccion, setSeleccion] = useState(null) 
    const [mensaje, setMensaje] = useState(null)

    async function elegirPrestamo(fila, pestana = 'resumen') {
        setMensaje(null)
        try {
            // fila puede venir del modal de préstamos o de un recibo (solo trae el id)
            const prestamo = await obtenerPrestamo(fila.id)
            console.log('Préstamo cargado:', prestamo) // temporal: confirma que llega completo

            if (!prestamo || !prestamo.id) {
                throw new Error('El préstamo llegó vacío')
            }

            // clave nueva en cada selección: fuerza a ConsultasPrestamo a recargar
            setSeleccion({ clave: `${prestamo.id}-${Date.now()}`, prestamo, pestana })

            // se cierran los modales para que no tapen el detalle
            modalPrestamo.cerrar()
            modalRecibo.cerrar()
        } catch (e) {
            console.error('Error al elegir préstamo:', e)
            setMensaje({ tipo: 'error', texto: mensajeDeError(e) || 'No se pudo cargar el préstamo.' })
        }
    }

    // Elegir un recibo abre su préstamo directamente en el historial de pagos
    const elegirRecibo = (recibo) => elegirPrestamo({ id: recibo.prestamo_id }, 'historial')

    return (
        <>
            <div className="pagina-cab">
                <h1>Recibo de ingresos</h1>
                <div className="acciones">
                    <Button onClick={modalPrestamo.abrir}>Seleccionar préstamo</Button>
                    <Button variante="secundario" onClick={modalRecibo.abrir}>Buscar recibo</Button>
                </div>
            </div>
            <Aviso mensaje={mensaje} />
            {seleccion ? (
                <ConsultasPrestamo
                    key={seleccion.clave}
                    prestamo={seleccion.prestamo}
                    pestanaInicial={seleccion.pestana}
                />
            ) : (
                <Tarjeta>
                    <EmptyState mensaje="Selecciona un préstamo para ver su balance, cuotas e historial de pagos." />
                </Tarjeta>
            )}
            <ModalPrestamo
                abierto={modalPrestamo.abierto}
                soloActivos
                onSeleccionar={elegirPrestamo}
                onCerrar={modalPrestamo.cerrar}
            />
            <ModalRecibo
                abierto={modalRecibo.abierto}
                onSeleccionar={elegirRecibo}
                onCerrar={modalRecibo.cerrar}
            />
        </>
    )
}
