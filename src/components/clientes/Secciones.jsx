import Input from '../ui/Input'
import Select from '../ui/Select'
import { formatearTelefono } from '../../utils/mascaras'


export function CamposDireccion({ valor, onCambio, errores = {} }) {
    return (
    <div className="seccion">
        <Input
            etiqueta="Dirección donde vive" value={valor.direccion}
            onChange={(e) => onCambio({ ...valor, direccion: e.target.value })} error={errores.direccion}
            //Cuando el usuario escriba algo en este campo (onChange), toma lo que escribió (e.target.value)
        />
        <Input
            etiqueta="Referencias de la dirección (punto de referencia, cómo llegar)"
            value={valor.referencia_direccion}
            onChange={(e) => onCambio({ ...valor, referencia_direccion: e.target.value })}
            //copia todos los datos del cliente y solo cambia la dirección por lo que se acaba de escribir.
            error={errores.referencia_direccion}
        />
    </div>
    )
}

export function CamposLaborales({ valor, onCambio, errores = {} }) {
    const cambiar = (campo) => (e) => onCambio({ ...valor, [campo]: e.target.value })
    return ( //se le pasa el nombre de un campo y devuelve la función lista para ese campo.

        /*contenedor de 2 columnas para mostrar los datos*/
    <div className="grid-2">
        <Input etiqueta="Empresa" value={valor.empresa} onChange={cambiar('empresa')} error={errores.empresa} />

        <Input etiqueta="Ocupación o cargo" value={valor.cargo_ocupacion} onChange={cambiar('cargo_ocupacion')} error={errores.cargo_ocupacion} />

        <Input etiqueta="Tiempo laborando (ej. 2 años)" value={valor.tiempo_laborando} onChange={cambiar('tiempo_laborando')} error={errores.tiempo_laborando} />

        <Input etiqueta="Sueldo" type="number" min="0" value={valor.sueldo} onChange={cambiar('sueldo')} error={errores.sueldo} />

        <Input etiqueta="Teléfono del trabajo" value={valor.telefono_empresa} placeholder="809-000-0000"
        onChange={(e) => onCambio({ ...valor, telefono_empresa: formatearTelefono(e.target.value) })}
        error={errores.telefono_empresa}
        />

        <Input etiqueta="Dirección del trabajo" value={valor.direccion_empresa} onChange={cambiar('direccion_empresa')} error={errores.direccion_empresa} />
    </div>
    )
}

const CLASIFICACIONES = [
    { valor: 'A', texto: 'A - Excelente' },
    { valor: 'B', texto: 'B - Bueno' },
    { valor: 'C', texto: 'C - Regular' },
]

export function SeccionCredito({ valor, onCambio, errores = {} }) {
    return (
    <div className="grid-2">
        <Input
            etiqueta="Límite de crédito" type="number" min="0" value={valor.limite_credito}
            onChange={(e) => onCambio({ ...valor, limite_credito: e.target.value })} error={errores.limite_credito}
        />
        <Select
            etiqueta="Clasificación" opciones={CLASIFICACIONES} value={valor.clasificacion}
            onChange={(e) => onCambio({ ...valor, clasificacion: e.target.value })} error={errores.clasificacion}
        />
    </div>
    )
}

const TITULOS_FAMILIAR = ['Familiar cercano', 'Familiar que no vive con el cliente']

export function SeccionFamiliares({ valor, onCambio, errores = {} }) {
    const cambiar = (i, campo, texto) => onCambio(valor.map((f, k) => (k === i ? { ...f, [campo]: texto } : f)))
    //Recorre la lista de familiares y devuelve una lista nueva donde solo el familiar número i tiene el campo cambiado por texto, y los demás quedan iguales.

    return (
    <div className="seccion">
        <small>Esta sección es opcional, pero si empiezas a llenar un familiar debe quedar completo.</small>
        {valor.map((f, i) => (
        <div className="bloque" key={i}>
            <h3 className="subtitulo">{TITULOS_FAMILIAR[i]}</h3>
            <div className="grid-2">
            <Input etiqueta="Nombre" value={f.nombre} onChange={(e) => cambiar(i, 'nombre', e.target.value)} error={errores[`f${i}_nombre`]} />
            <Input etiqueta="Parentesco" value={f.parentesco} onChange={(e) => cambiar(i, 'parentesco', e.target.value)} error={errores[`f${i}_parentesco`]} />
            <Input
                etiqueta="Teléfono" value={f.telefono} placeholder="809-000-0000"
                onChange={(e) => cambiar(i, 'telefono', formatearTelefono(e.target.value))} error={errores[`f${i}_telefono`]}
            />
            <Input etiqueta="Dirección" value={f.direccion} onChange={(e) => cambiar(i, 'direccion', e.target.value)} />
            </div>
        </div>
        ))}
    </div>
    )
}

export function SeccionReferencias({ valor, onCambio, errores = {} }) {
    const cambiar = (i, campo, texto) => onCambio(valor.map((r, k) => (k === i ? { ...r, [campo]: texto } : r)))
    //solo el elemento en la posición i cambia el campo por texto; los demás quedan intactos.
    return (

    <div className="seccion">
        <small>Se requieren las tres referencias personales.</small>
        {valor.map((r, i) => (
        <div className="grid-2" key={i}>
            <Input etiqueta={`Referencia ${i + 1} - Nombre`} value={r.nombre} onChange={(e) => cambiar(i, 'nombre', e.target.value)} error={errores[`r${i}_nombre`]} />
            <Input
            etiqueta="Teléfono" value={r.telefono} placeholder="809-000-0000"
            onChange={(e) => cambiar(i, 'telefono', formatearTelefono(e.target.value))} error={errores[`r${i}_telefono`]}
            //Cuando el usuario escriba algo en este campo (onChange), toma lo que escribió (e.target.value), pásalo por formatear Telefono para que quede bonito
            />
        </div>
        ))}
    </div>
    )
}