import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Tarjeta from '../../components/ui/Tarjeta'
import Aviso from '../../components/feedback/Aviso'
import Loading from '../../components/feedback/Loading'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorMessage from '../../components/feedback/ErrorMessage'
import FormularioCliente from './FormularioCliente'
import { buscarClientes, obtenerCliente } from '../../services/clientes'
import { clienteVacio } from '../../utils/modelos'
import { mensajeDeError } from '../../utils/errores'

const columnas = [
    { clave: 'documento', titulo: 'Documento' },
    { clave: 'nombres', titulo: 'Nombres' },
    { clave: 'apellidos', titulo: 'Apellidos' },
    { clave: 'estado', titulo: 'Estado', render: (fila) => <Badge estado={fila.estado} /> },
]

// saca el id sin importar cómo venga del backend
function idDe(fila) {
    return fila?.id ?? fila?.id_cliente ?? fila?.cliente_id ?? null
}

export default function ListadoClientes() {
    const location = useLocation()
    // si llegan desde "Nuevo cliente" en Inicio, el formulario se abre ya vacío
    const [formulario, setFormulario] = useState(() =>
    location.state?.nuevo ? { clave: 'nuevo-inicial', datos: clienteVacio() } : null,
    )
    const [mensaje, setMensaje] = useState(null)

    // consulta
    const [texto, setTexto] = useState('')          // lo que se escribe en el buscador
    const [filas, setFilas] = useState([])          // resultados de la búsqueda
    const [cargando, setCargando] = useState(false) // spinner mientras busca
    const [error, setError] = useState('')          // error de la búsqueda
    const [elegida, setElegida] = useState(null)    // fila marcada en la tabla

    // busca cada vez que cambia el texto (espera 300 milisegundos)
    useEffect(() => {
    let vigente = true
    const espera = setTimeout(async () => {
        setCargando(true)
        setError('')
        try {
        const datos = await buscarClientes(texto)
        if (vigente) setFilas(datos)
        } catch (e) {
        if (vigente) setError(mensajeDeError(e))
        } finally {
        if (vigente) setCargando(false)
        }
    }, 300)
    return () => { vigente = false; clearTimeout(espera) }
    }, [texto])

    // "Nuevo cliente": abre el formulario vacío y oculta el buscador
    function nuevo() {
    setMensaje(null)
    setElegida(null)
    setTexto('')  // limpia el buscador
    setFormulario({ clave: `nuevo-${Date.now()}`, datos: clienteVacio() })
    }

    // abre el detalle del cliente elegido y oculta el buscador
    async function modificar(fila) {
    setMensaje(null)
    const id = idDe(fila)
    if (!id) {
        setMensaje({ tipo: 'error', texto: 'La fila no trae id. Revisa que buscarClientes devuelva el id.' })
        return
    }
    try {
        const datos = await obtenerCliente(id)          // trae el detalle completo
        setTexto('')                                    // limpia el buscador
        setFormulario({ clave: `cliente-${id}-${Date.now()}`, datos })
    } catch (e) {
        setMensaje({ tipo: 'error', texto: mensajeDeError(e) })
    }
    }

    // "Modificar cliente": usa la fila marcada con un clic
    function modificarElegida() {
    if (elegida) modificar(elegida)
    }

    // vuelve a la lista y limpia el buscador
    function volverALista() {
    setFormulario(null)
    setElegida(null)
    setTexto('')
    }

    return (
    <>
        <div className="pagina-cab">
        <h1>Clientes</h1>
        <div className="acciones">
            <Button onClick={nuevo}>+ Nuevo cliente</Button>
            <Button variante="secundario" disabled={!elegida} onClick={modificarElegida}>
            Modificar cliente
            </Button>
        </div>
        </div>
        <Aviso mensaje={mensaje} />

        {/* BUSCADOR: solo cuando NO hay formulario abierto */}
        {!formulario && (
        <Tarjeta titulo="Buscar cliente">
            <Input
            etiqueta="Buscador"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Documento, nombre o apellido"
            />
            <ErrorMessage mensaje={error} />

            {cargando ? <Loading /> : filas.length === 0 ? (
            <EmptyState mensaje="No hay clientes que coincidan con la búsqueda." />
            ) : (
            <Table
                columnas={columnas}
                filas={filas}
                idSeleccionado={elegida?.id}
                onClickFila={setElegida}        // un clic marca la fila
                onDobleClickFila={modificar}    // doble clic abre el detalle
            />
            )}
        </Tarjeta>
        )}

        {/* DETALLE: solo del cliente elegido, con botón para volver */}
        {formulario && (
        <>
            <div className="acciones">
            <Button variante="secundario" onClick={volverALista}>← Volver a la lista</Button>
            </div>
            <FormularioCliente
            key={formulario.clave}
            inicial={formulario.datos}
            onCancelar={volverALista}
            />
        </>
        )}
    </>
    )
}
