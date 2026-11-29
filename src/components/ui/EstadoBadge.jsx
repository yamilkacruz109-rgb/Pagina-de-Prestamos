import './estados.css'

// Insignia de color para estados de cuota, préstamo y recibo
export default function EstadoBadge({ estado }) {
    return <span className={`badge estado-${String(estado).toLowerCase()}`}>{estado}</span>
}                                                         //.toLowerCase(): pasa todo a minúsculas