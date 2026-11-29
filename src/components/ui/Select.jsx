// Se usa para los catálogos: tipo de documento, nacionalidad, tipo de préstamo.
export default function Select({ etiqueta, opciones, error, placeholder = 'Selecciona…', ...resto }) {
    return (
    <label className="campo">
        <span>{etiqueta}</span>
        <select className={error ? 'invalido' : ''} {...resto}> {/* Si hay error, se agrega la clase 'invalido' para pintar el borde de rojo */}
        <option value="">{placeholder}</option>  {/* Opción vacía: obliga al usuario a elegir algo de la lista */}
        {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.texto}</option>
        ))}
        </select>
        {error && <small className="campo-error">{error}</small>} {/*Solo se dibuja si 'error' tiene texto */}
    </label>
    )
}