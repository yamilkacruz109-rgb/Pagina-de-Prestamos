import { useState } from 'react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Aviso from '../../components/feedback/Aviso'
import { mensajeDeError } from '../../utils/errores'

const ESTADOS = [{ valor: 'Activo', texto: 'Activo' }, { valor: 'Inactivo', texto: 'Inactivo' }]

export default function FormularioCatalogo({ config, inicial, onGuardado }) {
    const [valores, setValores] = useState(() => ({
    id: null,
    estado: 'Activo',
    ...Object.fromEntries(config.campos.map((c) => [c.clave, ''])),
    ...inicial,
    }))
    const [errores, setErrores] = useState({})
    const [mensaje, setMensaje] = useState(null)
    const [guardando, setGuardando] = useState(false)

    function validar() {
    const e = {}
    config.campos.forEach((c) => {
        const texto = String(valores[c.clave] ?? '').trim()
        if (c.requerido && !texto) e[c.clave] = 'Campo obligatorio'
        if (c.regex && texto) {
        try { new RegExp(texto) } catch { e[c.clave] = 'Expresión regular no válida' }
        }
    })
    return e
    }

    async function guardar() {
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length > 0) return
    setGuardando(true)
    setMensaje(null)
    try {
        const guardado = await config.servicio.guardar(valores)
        setValores(guardado)
        setMensaje({ tipo: 'ok', texto: 'Guardado correctamente.' })
        onGuardado?.(guardado)
    } catch (err) {
        if (err.campos) setErrores(err.campos)
        setMensaje({ tipo: 'error', texto: mensajeDeError(err) })
    } finally {
        setGuardando(false)
    }
    }

    return (
    <div className="seccion">
        <Aviso mensaje={mensaje} />
        <div className="grid-2">
        {config.campos.map((c) => (
            <Input
            key={c.clave}
            etiqueta={c.etiqueta}
            multilinea={c.multilinea}
            ancho={c.multilinea || c.regex}
            value={valores[c.clave] ?? ''}
            onChange={(e) => setValores({ ...valores, [c.clave]: e.target.value })}
            error={errores[c.clave]}
            />
        ))}
        <Select
            etiqueta="Estado" opciones={ESTADOS} placeholder="Estado" value={valores.estado}
            onChange={(e) => setValores({ ...valores, estado: e.target.value })}
        />
        </div>
        <div className="barra-guardar">
        <Button disabled={guardando} onClick={guardar}>{guardando ? 'Guardando…' : 'Guardar'}</Button>
        </div>
    </div>
    )
}