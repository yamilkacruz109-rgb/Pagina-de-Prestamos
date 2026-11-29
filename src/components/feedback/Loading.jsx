// Muestra "Cargando…" mientras el sistema espera datos del servidor.
//cuando se entra a una pantalla y los datos todavía vienen del servidor. En vez de mostrar una lista vacía (que confundiría al usuario, parecería que no hay nada), muestras Loading. Cuando llegan los datos, lo cambia por la lista.

export default function Loading() {
    return <p className="vacio">Cargando…</p>
}