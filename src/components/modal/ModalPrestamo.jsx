import ModalConsulta from './ModalConsulta'
import EstadoBadge from '../ui/EstadoBadge'
import { buscarPrestamos, buscarPrestamosActivos } from '../../services/prestamos'
import { dinero, fechaCorta } from '../../utils/format'

//modal de seleccionar prestamos
const columnas = [
    { clave: 'numero', titulo: 'Número' },
    { clave: 'cliente', titulo: 'Cliente' },
    { clave: 'tipo', titulo: 'Tipo' },
    { clave: 'monto', titulo: 'Monto', render: (f) => dinero(f.monto) },
    { clave: 'capital_pendiente', titulo: 'Capital pend.', render: (f) => dinero(f.capital_pendiente) },
    { clave: 'proximo_pago', titulo: 'Próx. pago', render: (f) => fechaCorta(f.proximo_pago) },
    { clave: 'estado', titulo: 'Estado', render: (f) => <EstadoBadge estado={f.estado} /> },
]

// Modal de consulta de préstamos. soloActivos = true para Recibos y Renovación.
export default function ModalPrestamo({ abierto, onSeleccionar, onCerrar, soloActivos = false }) {
    return (
    <ModalConsulta
        abierto={abierto}
        titulo="Buscar préstamo"
        placeholder="Número de préstamo, cliente o documento"
        columnas={columnas}
        buscar={soloActivos ? buscarPrestamosActivos : buscarPrestamos}
        onSeleccionar={onSeleccionar}
        onCerrar={onCerrar}
    />
    )
}