//Este boton sirve para que todos los botones del sistema se vean iguales
export default function Button({ variante = 'primario', children, ...resto }) {
//                                                      contenido
    return (
        <button className={`btn btn-${variante}`} {...resto}>
            {/*className={btn btn-${variante}}: arma la clase CSS. Con variante = 'primario' el resultado es "btn btn-primario"*/}
            {children}
        </button>
    )
}