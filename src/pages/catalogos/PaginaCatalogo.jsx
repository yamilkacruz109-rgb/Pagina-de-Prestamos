import { useState } from 'react'
import Button from '../../components/ui/Button'
import Tarjeta from '../../components/ui/Tarjeta'
import EmptyState from '../../components/feedback/EmptyState'
import ModalConsulta from '../../components/modal/ModalConsulta'
import useModal from '../../hooks/useModal'
import FormularioCatalogo from './FormularioCatalogo'

export default function PaginaCatalogo({ config }) {
    const modal = useModal()
  const [formulario, setFormulario] = useState(null) 

    const nuevo = () => setFormulario({ clave: `nuevo-${Date.now()}`, datos: {} })
    const modificar = (fila) => setFormulario({ clave: `${fila.id}-${Date.now()}`, datos: fila })

    return (
    <>
        <div className="pagina-cab">
        <h1>{config.titulo}</h1>
        <div className="acciones">
            <Button onClick={nuevo}>+ Nuevo</Button>
            <Button variante="secundario" onClick={modal.abrir}>Modificar</Button>
        </div>
        </div>
        <Tarjeta titulo={formulario?.datos.id ? `Modificando ${config.singular}` : formulario ? `Nuevo ${config.singular}` : undefined}>
        {formulario ? (
            <FormularioCatalogo key={formulario.clave} config={config} inicial={formulario.datos} />
        ) : (
            <EmptyState mensaje={`Crea un ${config.singular} nuevo o busca uno para modificarlo.`} />
        )}
        </Tarjeta>
        <ModalConsulta
        abierto={modal.abierto}
        titulo={`Buscar ${config.singular}`}
        columnas={config.columnas}
        buscar={config.servicio.buscar}
        onSeleccionar={modificar}
        onCerrar={modal.cerrar}
        />
    </>
    )
}