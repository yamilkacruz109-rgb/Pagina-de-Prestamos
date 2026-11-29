// Muestra un bloque de error en rojo
export default function ErrorMessage({ mensaje }) {
    if (!mensaje) return null
    return <div className="alerta-error" role="alert">{mensaje}</div>
    // className="alerta-error": estilo rojo del error.
    // role="alert": el lector de pantalla lo lee de inmediato.
}