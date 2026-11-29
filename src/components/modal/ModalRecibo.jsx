import ModalConsulta from './ModalConsulta'
import EstadoBadge from '../ui/EstadoBadge'
import { buscarRecibos } from '../../services/recibos'
import { dinero, fechaCorta } from '../../utils/format'

const columnas = [
    { clave: 'numero', titulo: 'Recibo' },
    { clave: 'fecha', titulo: 'Fecha', render: (f) => fechaCorta(f.fecha) },
    { clave: 'prestamo', titulo: 'Préstamo' },
    { clave: 'cliente', titulo: 'Cliente' },
    { clave: 'monto_recibido', titulo: 'Monto', render: (f) => dinero(f.monto_recibido) },
    { clave: 'estado', titulo: 'Estado', render: (f) => <EstadoBadge estado={f.estado} /> },
]

export default function ModalRecibo({ abierto, onSeleccionar, onCerrar }) {
    return (
    <ModalConsulta
        abierto={abierto}
        titulo="Buscar recibo"
        placeholder="Número de recibo, préstamo o cliente"
        columnas={columnas}
        buscar={buscarRecibos}
        onSeleccionar={onSeleccionar}
        onCerrar={onCerrar}
    />
    )
}