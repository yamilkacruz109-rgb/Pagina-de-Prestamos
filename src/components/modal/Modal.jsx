import { useEffect } from 'react'

export default function Modal({ abierto, titulo, onCerrar, children }) {
    // abierto: true o false. Si es false, el modal no se ve.
    // titulo: el texto de la cabecera
    // onCerrar: la función que se ejecuta al cerrar (la que pone abierto en false).
    // children: lo que va dentro del cuerpo del modal.

    useEffect(() => {
    if (!abierto) return
    //si el modal esta cerrado, no hace nada

    const alTeclear = (e) => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', alTeclear) // Se pone a escuchar las teclas en toda la ventana.
    return () => window.removeEventListener('keydown', alTeclear)
    }, [abierto, onCerrar]) // Al cerrarse o desmontarse, deja de escuchar. Sin esto, quedaría escuchando para siempre.

    if (!abierto) return null

    return (
    <div className="modal-fondo" onClick={onCerrar}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/*El cuadro blanco. stopPropagation evita que el clic de adentro suba al fondo y cierre el modal sin querer*/}
        <header className="modal-cabecera">
            <h2>{titulo}</h2>
            <button className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>
        <div className="modal-cuerpo">{children}</div>
        </div>
    </div>
    )
}