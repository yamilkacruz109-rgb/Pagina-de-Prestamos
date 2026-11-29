// La tabla es genérica: Solo recibe las columnas y las filas, y las dibuja.
export default function Table({ columnas, filas, idSeleccionado, onClickFila, onDobleClickFila }) {
    return (
    <table className="tabla">
        <thead>
        <tr>{columnas.map((c) => <th key={c.clave}>{c.titulo}</th>)}</tr> {/*cabecera de las columnas*/}
        </thead>

        <tbody>
        {filas.map((fila) => (
            <tr
            key={fila.id}
            className={fila.id === idSeleccionado ? 'seleccionada' : ''} //personalizar la fila seleccionada
            onClick={() => onClickFila?.(fila)}
            onDoubleClick={() => onDobleClickFila?.(fila)}
            >
            {columnas.map((c) => (
                <td key={c.clave}>{c.render ? c.render(fila) : fila[c.clave]}</td>
            ))}
            </tr>
        ))}
        </tbody>
    </table>
    )
}

/*El ?.() significa "llama a la función solo si existe". Y render en una columna que permite mostrar algo calculado*/