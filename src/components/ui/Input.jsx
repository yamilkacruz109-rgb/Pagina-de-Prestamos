//sirve para no repetir el mismo HTML en cada formulario.
export default function Input({ etiqueta, error, ...resto }) {
    return (
    <label className="campo">
        <span>{etiqueta}</span>
        <input className={error ? 'invalido' : ''} {...resto} />
        {error && <small className="campo-error">{error}</small>}
        {/*El && significa "si error tiene algo, pinta esto*/}
    </label>
    )
}