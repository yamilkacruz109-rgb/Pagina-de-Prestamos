import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Aviso from '../feedback/Aviso'
import CamposPersona from './CamposPersona'
import EditorTelefonos from './EditorTelefonos'
import { CamposDireccion, CamposLaborales } from './Secciones'
import { buscarPorDocumento } from '../../services/clientes'
import { formatearDocumento, normalizarDocumento, validarDocumento } from '../../utils/mascaras'
import { completarPersona, personaVacia } from '../../utils/modelos'
import { mensajeDeError } from '../../utils/errores'


export default function SeccionGarante({ cliente, garante, onCambio, errores = {}, tipos, nacionalidades }) {
    const [busqueda, setBusqueda] = useState({ tipo_documento_id: '', numero_documento: '' }) // lo que el usuario escribe en el buscador. Es temporal, no se guarda en el cliente.
    const [buscando, setBuscando] = useState(false)//mientras espera la respuesta del servidor. Sirve para desactivar el botón y poner "Buscando…".
    const [mensaje, setMensaje] = useState(null)//el aviso verde/rojo que aparece debajo (Aviso).

    const tipoBusqueda = tipos.find((t) => t.id === Number(busqueda.tipo_documento_id))
    //Busca el tipo de documento y pone la máscara correcta en el placeholder y valida el número.

    async function buscar() {
    setMensaje(null)//borra mensajes de errores.
    const problema = validarDocumento(tipoBusqueda, busqueda.numero_documento)
    if (problema) {
        setMensaje({ tipo: 'error', texto: problema })
        return
    }
    // nadie se garantiza a sí mismo
    if (normalizarDocumento(busqueda.numero_documento) === normalizarDocumento(cliente.numero_documento)) {
        setMensaje({ tipo: 'error', texto: 'El garante no puede tener el mismo documento que el cliente.' })
        return
    }
    setBuscando(true)
    try {    //Llama al servidor y espera (await)
        const r = await buscarPorDocumento(busqueda.numero_documento, 'garante')
        if (r.existe) {
        onCambio(completarPersona(r.persona))
        setMensaje({ tipo: 'info', texto: 'Garante encontrado: se cargaron sus datos (solo lectura).' })
        } else {
        onCambio({ ...personaVacia(), ...busqueda })
        setMensaje({ tipo: 'info', texto: 'No existe en el sistema. Complétalo y se guardará como una persona nueva.' })
        }
    } catch (e) {
        setMensaje({ tipo: 'error', texto: mensajeDeError(e) })
    } finally {
        setBuscando(false) //cierra la busqueda
    }
    }

    async function actualizarDesdeRegistro() {
    setMensaje(null)
    try {
        const r = await buscarPorDocumento(garante.numero_documento, 'garante')
        if (r.existe) onCambio(completarPersona(r.persona)) // si lo encuentra, reemplaza los datos
        setMensaje({ tipo: 'ok', texto: 'Datos del garante actualizados desde su registro.' })
    } catch (e) {
        setMensaje({ tipo: 'error', texto: mensajeDeError(e) })
    }
    }

    function cambiarGarante() {
    onCambio(null) //Le dice al formulario del préstamo que ya no hay garante. y la pantalla se cambia para elegir uno nuevo
    setBusqueda({ tipo_documento_id: '', numero_documento: '' }) //Vacía el buscador local: sin tipo de documento y sin número. 
    setMensaje(null)//elimina los mensajes anteriores de "Garante encontrado: se cargaron sus datos"
    }

    if (!garante) {
    return (
        <div className="seccion">
        <small>Busca al garante por su documento. Si ya existe en el sistema, sus datos se cargan solos.</small>
        <div className="grid-2">
            <Select
            etiqueta="Tipo de documento del garante"
            opciones={tipos.map((t) => ({ valor: t.id, texto: t.nombre }))}
            value={busqueda.tipo_documento_id}
            onChange={(e) => setBusqueda({ tipo_documento_id: e.target.value, numero_documento: '' })}
            //Cuando el usuario cambia el tipo, se guarda el nuevo tipo y se borra el número que había escrito,
            /> 
            <Input
            etiqueta="Número de documento del garante"
            value={busqueda.numero_documento}
            placeholder={tipoBusqueda?.mascara || 'Letras y números'}
            onChange={(e) => setBusqueda({ ...busqueda, numero_documento: formatearDocumento(tipoBusqueda, e.target.value) })}
            onKeyDown={(e) => { if (e.key === 'Enter') buscar() }} //evento del enter
            />
        </div>

        <div><Button disabled={buscando} onClick={buscar}>{buscando ? 'Buscando…' : 'Buscar garante'}</Button></div>
        <Aviso mensaje={mensaje} />
        {errores.general && <small className="campo-error">{errores.general}</small>}
        </div>
    )
    }

    const soloLectura = Boolean(garante.id)

    return (
    <div className="seccion">
        <div className="acciones">
        {soloLectura && <Button variante="secundario" onClick={actualizarDesdeRegistro}>Actualizar desde su registro</Button>}
        <Button variante="secundario" onClick={cambiarGarante}>Cambiar garante</Button>
        </div>
        <Aviso mensaje={mensaje} />
        <fieldset className="sin-borde" disabled={soloLectura}>
        <CamposPersona
            valor={garante} onCambio={onCambio} errores={errores}
            tipos={tipos} nacionalidades={nacionalidades} documentoBloqueado
        />
        <h3 className="subtitulo">Dirección</h3>
        <CamposDireccion valor={garante} onCambio={onCambio} errores={errores} />
        
        <h3 className="subtitulo">Teléfonos</h3>
        <EditorTelefonos
            valor={garante.telefonos} grupo="tel-garante" error={errores.telefonos}
            onCambio={(telefonos) => onCambio({ ...garante, telefonos })}
        />
        
        <h3 className="subtitulo">Datos laborales</h3>
        <CamposLaborales
            valor={garante.laboral} errores={errores}
            onCambio={(laboral) => onCambio({ ...garante, laboral })}
        />
        </fieldset>
    </div>
    )
}