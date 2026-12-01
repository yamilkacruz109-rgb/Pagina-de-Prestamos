import { useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import Select from '../../components/ui/Select'
import Tarjeta from '../../components/ui/Tarjeta'
import Pestanas from '../../components/ui/Pestanas'
import Aviso from '../../components/feedback/Aviso'
import Loading from '../../components/feedback/Loading'
import CamposPersona from '../../components/clientes/CamposPersona'
import EditorTelefonos from '../../components/clientes/EditorTelefonos'
import SeccionGarante from '../../components/clientes/SeccionGarante'
import { CamposDireccion, CamposLaborales, SeccionCredito, SeccionFamiliares, SeccionReferencias, } from '../../components/clientes/Secciones'
import { tiposDocumento, nacionalidades } from '../../services/catalogos'
import { buscarPorDocumento, guardarCliente } from '../../services/clientes'
import { completar } from '../../utils/modelos'
import { validarDocumento } from '../../utils/mascaras'
import { validarCliente, hayErrores } from '../../utils/validarCliente'
import { mensajeDeError } from '../../utils/errores'

const PESTANAS = [
    { id: 'generales', titulo: 'Datos generales' },
    { id: 'direccion', titulo: 'Dirección' },
    { id: 'telefonos', titulo: 'Teléfonos' },
    { id: 'credito', titulo: 'Crédito' },
    { id: 'garante', titulo: 'Garante' },
    { id: 'familiares', titulo: 'Familiares' },
    { id: 'laboral', titulo: 'Datos laborales' },
    { id: 'referencias', titulo: 'Referencias' },
]

const ESTADOS = [{ valor: 'Activo', texto: 'Activo' }, { valor: 'Inactivo', texto: 'Inactivo' }]

export default function FormularioCliente({ inicial, onCancelar }) {
    const [datos, setDatos] = useState(() => completar(inicial))
    const [errores, setErrores] = useState({})
    const [activa, setActiva] = useState('generales')
    const [catalogos, setCatalogos] = useState(null)
    const [mensaje, setMensaje] = useState(null)
    const [guardando, setGuardando] = useState(false)

    useEffect(() => {
    let vigente = true
    Promise.all([tiposDocumento.activos(), nacionalidades.activos()])
        .then(([tipos, nacs]) => { if (vigente) setCatalogos({ tipos, nacionalidades: nacs }) })
        .catch((e) => { if (vigente) setMensaje({ tipo: 'error', texto: mensajeDeError(e) }) })
    return () => { vigente = false }
    }, [])

    if (!catalogos) return mensaje ? <Aviso mensaje={mensaje} /> : <Loading />

    async function buscarInversa() {
    if (datos.id) return
    const tipo = catalogos.tipos.find((t) => t.id === Number(datos.tipo_documento_id))
    if (validarDocumento(tipo, datos.numero_documento)) return
    try {
        const r = await buscarPorDocumento(datos.numero_documento, 'cliente')
        if (!r.existe) return
        if (r.esCliente) {
        setErrores((e) => ({ ...e, generales: { ...e.generales, numero_documento: 'Ya existe un cliente con este documento' } }))
        return
        }
        setDatos(completar(r.persona))
        setErrores({})
        setMensaje({ tipo: 'info', texto: 'Este documento ya estaba registrado como garante de otra persona. Se cargaron sus datos.' })
    } catch (e) {
        setMensaje({ tipo: 'error', texto: mensajeDeError(e) })
    }
    }

    async function guardar() {
    const errs = validarCliente(datos, catalogos.tipos)   // valida todo el cliente
    setErrores(errs)                                       // pinta los errores en las pestañas
    if (hayErrores(errs)) {
        const primera = PESTANAS.find((p) => Object.keys(errs[p.id]).length > 0)  // primera pestaña con error
        setActiva(primera.id)                              // se mueve a esa pestaña
        setMensaje({ tipo: 'error', texto: 'Revisa las pestañas marcadas en rojo antes de guardar.' })
        return                                             // no guarda nada
    }
    setGuardando(true)                                     // desactiva el botón mientras guarda
    setMensaje(null)
    try {
        await guardarCliente(datos)                   // guarda cliente + teléfonos + garante + laboral + referencias
        setDatos(completar({}))                            // limpia todos los campos del formulario
        setErrores({})                                     // borra los errores rojos
        setActiva('generales')                             // vuelve a la primera pestaña
        setMensaje({ tipo: 'ok', texto: 'Cliente guardado correctamente.' })
        onCancelar?.()
    } catch (e) {
        const detalle = e.campos ? Object.values(e.campos).join('. ') : ''   
        setMensaje({ tipo: 'error', texto: [mensajeDeError(e), detalle].filter(Boolean).join(' - ') })
    } finally {
        setGuardando(false)                                // vuelve a activar el botón
    }
    }

    //esta funcion es para limpiar el modal y cerrarlo
    function cancelar() {
    setDatos(completar({}))      // vacía todos los campos
    setErrores({})               // quita los errores rojos
    setActiva('generales')       // vuelve a la primera pestaña
    setMensaje(null)             // borra el aviso
    onCancelar?.()               
    }

    const pestanas = PESTANAS.map((p) => ({ ...p, errores: Object.keys(errores[p.id] ?? {}).length }))
    const campo = (nombre) => (valor) => setDatos((d) => ({ ...d, [nombre]: valor }))

    return (
    <>
        <Pestanas pestanas={pestanas} activa={activa} onCambiar={setActiva} />
        <Aviso mensaje={mensaje} />
        <Tarjeta titulo={PESTANAS.find((p) => p.id === activa).titulo}>
        {activa === 'generales' && (
            <div className="seccion">
            <CamposPersona
                valor={datos} onCambio={setDatos} errores={errores.generales}
                tipos={catalogos.tipos} nacionalidades={catalogos.nacionalidades}
                documentoBloqueado={Boolean(datos.id)} onDocumentoBlur={buscarInversa}
            />
            <Select
                etiqueta="Estado" opciones={ESTADOS} placeholder="Estado" value={datos.estado}
                onChange={(e) => setDatos({ ...datos, estado: e.target.value })}
            />
            </div>
        )}
        {activa === 'direccion' && (
            <CamposDireccion valor={datos} onCambio={setDatos} errores={errores.direccion} />
        )}
        {activa === 'telefonos' && (
            <EditorTelefonos valor={datos.telefonos} onCambio={campo('telefonos')} error={errores.telefonos?.general} />
        )}
        {activa === 'credito' && (
            <SeccionCredito valor={datos} onCambio={setDatos} errores={errores.credito} />
        )}
        {activa === 'garante' && (
            <SeccionGarante
            cliente={datos} garante={datos.garante} onCambio={campo('garante')}
            errores={errores.garante} tipos={catalogos.tipos} nacionalidades={catalogos.nacionalidades}
            />
        )}
        {activa === 'familiares' && (
            <SeccionFamiliares valor={datos.familiares} onCambio={campo('familiares')} errores={errores.familiares} />
        )}
        {activa === 'laboral' && (
            <CamposLaborales valor={datos.laboral} onCambio={campo('laboral')} errores={errores.laboral} />
        )}
        {activa === 'referencias' && (
            <SeccionReferencias valor={datos.referencias} onCambio={campo('referencias')} errores={errores.referencias} />
        )}
        </Tarjeta>
        <div className="barra-guardar">
        <Button type="button" disabled={guardando} onClick={guardar}>
            {guardando ? 'Guardando…' : 'Guardar cliente'}
        </Button>
        <Button variante="secundario" type="button" onClick={cancelar}>
            Cancelar
        </Button>
        </div>
    </>
    )
}
