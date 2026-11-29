import Input from '../ui/Input'
import Select from '../ui/Select'
import { formatearDocumento } from '../../utils/mascaras'

const ESTADOS_CIVILES = ['Soltero/a', 'Casado/a', 'Unión libre', 'Divorciado/a', 'Viudo/a'].map((e) => ({ valor: e, texto: e }))
//el .map la convierte al formato { valor, texto } que espera el Select

export default function CamposPersona({
    valor, onCambio, errores = {}, tipos, nacionalidades, documentoBloqueado = false, onDocumentoBlur /*Qué hacer al salir del campo cédula (buscar el garante)*/,
})

{
    const tipo = tipos.find((t) => t.id === Number(valor.tipo_documento_id))
    // Busca el tipo de documento elegido; Number() porque el select devuelve texto "1" y el id es número 1
    const cambiar = (campo) => (e) => onCambio({ ...valor, [campo]: e.target.value })
    // Fabrica una función de cambio para cualquier campo: cambiar('nombres') devuelve el onChange de ese campo


    return (
    <div className="grid-2">
        <Select
            etiqueta="Tipo de documento"
            opciones={tipos.map((t) => ({ valor: t.id, texto: t.nombre }))} // Convierte los tipos al formato { valor, texto }
            value={valor.tipo_documento_id}
        
            onChange={(e) => onCambio({ ...valor, tipo_documento_id: e.target.value, numero_documento: '' })} // Al cambiar de tipo, borra el número porque la máscara es distinta
            error={errores.tipo_documento_id}
            disabled={documentoBloqueado}
        />
        <Input
            etiqueta="Número de documento"
            value={valor.numero_documento}
            onChange={(e) => onCambio({ ...valor, numero_documento: formatearDocumento(tipo, e.target.value) })}
            onBlur={onDocumentoBlur}
            placeholder={tipo?.mascara || 'Letras y números'}
            error={errores.numero_documento}
            disabled={documentoBloqueado}
        />

        <Input etiqueta="Nombres" value={valor.nombres} onChange={cambiar('nombres')} error={errores.nombres} />

        <Input etiqueta="Apellidos" value={valor.apellidos} onChange={cambiar('apellidos')} error={errores.apellidos} />

        <Select
            etiqueta="Nacionalidad"
            opciones={nacionalidades.map((n) => ({ valor: n.id, texto: n.nombre }))}
            value={valor.nacionalidad_id}
            onChange={cambiar('nacionalidad_id')} // Actualiza la nacionalidad
            error={errores.nacionalidad_id}
        />

        <Input
            etiqueta="Fecha de nacimiento" type="date" value={valor.fecha_nacimiento}
            onChange={cambiar('fecha_nacimiento')} error={errores.fecha_nacimiento}
        />

        <Select
            etiqueta="Estado civil" opciones={ESTADOS_CIVILES} value={valor.estado_civil}
            onChange={cambiar('estado_civil')} error={errores.estado_civil}
        /> 

        <Input
            etiqueta="Correo electrónico" type="email" value={valor.correo}
            onChange={cambiar('correo')} error={errores.correo}
        />
    </div>
    )
}