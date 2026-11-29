export default function Tarjeta({ titulo, children }) {
    return (
    <section className="tarjeta">
        {titulo && <h2 className="subtitulo">{titulo}</h2>}
        {/* El && significa: si 'titulo' tiene texto, dibuja el <h2>. si viene vacío o no definido, no se dibuja nada. */} 
        {children} {/*contenido*/}
    </section>
    )
}