import { useEffect, useState } from 'react'
import Modal from './Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Table from '../ui/Table'
import Loading from '../feedback/Loading'
import EmptyState from '../feedback/EmptyState'
import ErrorMessage from '../feedback/ErrorMessage'
import { mensajeDeError } from '../../utils/errores'

//consulta reutilizable (clientes, préstamos, recibos, catálogos…).
export default function ModalConsulta({
    abierto, titulo, columnas, buscar, onSeleccionar, onCerrar, placeholder = 'Buscar…',
}) {
    const [texto, setTexto] = useState('')
    const [filas, setFilas] = useState([])
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState('')
    const [elegida, setElegida] = useState(null)

    useEffect(() => {
    if (!abierto) return
    let vigente = true // evita que una respuesta vieja pise una búsqueda más nueva
    const espera = setTimeout(async () => { //  espera 300 ms a que dejes de escribir
        setCargando(true)  // Muestra el "cargando..."
        setError('') //Borra los mensajes anteriores de error

        try {
        const datos = await buscar(texto)
        if (vigente) setFilas(datos) // Guarda los resultados (solo si esta búsqueda sigue siendo la actual)
        } catch (e) {
        if (vigente) setError(mensajeDeError(e))
        } finally {
        if (vigente) setCargando(false)
        }
    }, 300) // Los 300 ms de espera
    return () => { vigente = false; clearTimeout(espera) } // Al cambiar el texto: cancela la búsqueda anterior y la marca como vieja
    }, [abierto, texto, buscar])

    const cerrar = () => { // Función para cerrar el modal limpiamente
    setTexto('')
    setElegida(null)
    onCerrar()
    }

    const elegir = (fila) => {
    onSeleccionar(fila)
    cerrar()
    }

    return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={cerrar}>
        <Input
            etiqueta="Buscador" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={placeholder} autoFocus
        />
        <ErrorMessage mensaje={error} />
        {cargando ? <Loading /> : filas.length === 0 ? <EmptyState /> : (
        <Table
            columnas={columnas}
            filas={filas}
            idSeleccionado={elegida?.id}
            onClickFila={setElegida}
            onDobleClickFila={elegir}
        />
        )}
        <div className="modal-pie">
        <Button variante="secundario" onClick={cerrar}>Cancelar</Button>
        <Button disabled={!elegida} onClick={() => elegir(elegida)}>Seleccionar</Button>
        {/* Deshabilitado hasta que haya una fila marcada */}
        </div>
    </Modal>
    )
}