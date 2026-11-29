import Badge from '../../components/ui/Badge'
import { tiposPrestamo, nacionalidades, tiposDocumento } from '../../services/catalogos'

const colEstado = { clave: 'estado', titulo: 'Estado', render: (fila) => <Badge estado={fila.estado} /> }

export const CATALOGOS = {
    tiposPrestamo: {
    titulo: 'Tipos de préstamo',
    singular: 'tipo de préstamo',
    servicio: tiposPrestamo,
    campos: [
        { clave: 'nombre', etiqueta: 'Nombre', requerido: true },
        { clave: 'descripcion', etiqueta: 'Descripción', multilinea: true },
    ],
    columnas: [
        { clave: 'nombre', titulo: 'Nombre' },
        { clave: 'descripcion', titulo: 'Descripción' },
        colEstado,
    ],
    },
    nacionalidades: {
    titulo: 'Nacionalidades',
    singular: 'nacionalidad',
    servicio: nacionalidades,
    campos: [{ clave: 'nombre', etiqueta: 'Nombre', requerido: true }],
    columnas: [{ clave: 'nombre', titulo: 'Nombre' }, colEstado],
    },
    tiposDocumento: {
    titulo: 'Tipos de documento',
    singular: 'tipo de documento',
    servicio: tiposDocumento,
    campos: [
        { clave: 'nombre', etiqueta: 'Nombre', requerido: true },
        { clave: 'mascara', etiqueta: 'Máscara (0 = dígito). Ej: 000-0000000-0' },
        { clave: 'patron', etiqueta: 'Patrón de validación (expresión regular)', requerido: true, regex: true },
    ],
    columnas: [
        { clave: 'nombre', titulo: 'Nombre' },
        { clave: 'mascara', titulo: 'Máscara' },
        colEstado,
    ],
    },
}