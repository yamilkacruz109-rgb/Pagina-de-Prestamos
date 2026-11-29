// si no hay mensaje no dibuja nada, y si lo hay, elige el color según el tipo y le dice al lector de pantalla si es un error o solo información.
// 
export default function Aviso({ mensaje }) {
    if (!mensaje) return null
    const clase = { error: 'alerta-error', ok: 'alerta-ok', info: 'alerta-info' }[mensaje.tipo]
    //esto es un objeto usado como tabla de búsqueda. Toma mensaje.tipo y busca su valor
    return (
    <div className={clase} role={mensaje.tipo === 'error' ? 'alert' : 'status'}>
        {mensaje.texto}
    </div>
    )
}