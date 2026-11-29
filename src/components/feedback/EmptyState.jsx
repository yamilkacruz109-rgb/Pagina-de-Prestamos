export default function EmptyState({ mensaje = 'No hay resultados.' }) {
    return <p className="vacio">{mensaje}</p>
}