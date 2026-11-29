//Sirve para partir un formulario largo en secciones, como "Datos personales", "Dirección" y "Datos laborales", sin recargar la página.
export default function Pestanas({ pestanas, activa, onCambiar }) {
    return (
    <div className="pestanas" role="tablist">
        {pestanas.map((p) => (
        <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === activa}
            className={`pestana ${p.id === activa ? 'activa' : ''} ${p.errores > 0 ? 'con-error' : ''}`}
            onClick={() => onCambiar(p.id)}
        >
            {p.titulo}{p.errores > 0 && ` (${p.errores})`}
        </button>
        ))}
    </div>
    )
}