//boton con colores para los estados
const colores = {
    Activo: 'badge-activo',
    Inactivo: 'badge-inactivo',
    Cancelado: 'badge-cancelado',
    Vencido: 'badge-vencido',
}

export default function Badge({ estado }) {
    const clase = colores[estado] ?? 'badge-inactivo'
    return <span className={`badge ${clase}`}>{estado}</span>
}
