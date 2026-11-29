import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { telefonoVacio } from '../../utils/modelos'
import { formatearTelefono } from '../../utils/mascaras'

const TIPOS = [
    { valor: 'celular', texto: 'Celular' },
    { valor: 'casa', texto: 'Casa' },
    { valor: 'trabajo', texto: 'Trabajo' },
]

export default function EditorTelefonos({ valor, onCambio, error, grupo = 'tel' }) {
    const cambiarFila = (i, parche) => onCambio(valor.map((t, k) => (k === i ? { ...t, ...parche } : t)))
    // Cambia UNA fila sin tocar las demás. Recibe la posición (i) y los campos a cambiar (parche)
    // .map recorre la lista; si la posición k es la que queremos, mezcla el teléfono con el parche;
    // si no, devuelve el teléfono igualito. Así no se pierde nada.
    const marcarPrincipal = (i) => onCambio(valor.map((t, k) => ({ ...t, principal: k === i })))
    // k === i da true en la fila elegida y false en el resto.

    function quitar(i) {
    const resto = valor.filter((_, k) => k !== i)
    if (resto.length > 0 && !resto.some((t) => t.principal)) resto[0] = { ...resto[0], principal: true }
    onCambio(resto)
    }

    return (
    <div className="seccion">
        {valor.map((t, i) => (
        <div className="fila-tel" key={i}>
            <Select
                etiqueta="Tipo" opciones={TIPOS} value={t.tipo} placeholder="Tipo"
                onChange={(e) => cambiarFila(i, { tipo: e.target.value })}
            />
            <Input
                etiqueta="Número" value={t.numero} placeholder="809-000-0000"
                onChange={(e) => cambiarFila(i, { numero: formatearTelefono(e.target.value) })}
            />
            <label className="radio">
                <input type="radio" name={grupo} checked={t.principal} onChange={() => marcarPrincipal(i)} />
                Principal
            </label>
            <Button variante="secundario" disabled={valor.length === 1} onClick={() => quitar(i)}>Quitar</Button>
        </div>
        ))}

        {error && <small className="campo-error">{error}</small>}
        <div>
            <Button variante="secundario" onClick={() => onCambio([...valor, telefonoVacio(valor.length === 0)])}>
                + Agregar teléfono
            </Button>
        </div>
    </div>
    )
}