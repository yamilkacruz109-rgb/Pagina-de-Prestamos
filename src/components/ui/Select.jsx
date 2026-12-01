// Se usa para los catálogos: tipo de documento, nacionalidad, tipo de préstamo.
export default function Select({ etiqueta, opciones, error, placeholder = 'Selecciona…', ...resto }) {
    return (
    <label className="campo">
        <span>{etiqueta}</span>
        <select className={error ? 'invalido' : ''} {...resto}> {/* Si hay error, se agrega la clase 'invalido' para pintar el borde de rojo */}
        <option value="" disabled>{placeholder}</option>  {/* Opción vacía y deshabilitada: solo sirve de ayuda, no se puede elegir */}
        {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.texto}</option>
        ))}
        </select>
        {error && <small className="campo-error">{error}</small>} {/*Solo se dibuja si 'error' tiene texto */}
    </label>
    )
}
