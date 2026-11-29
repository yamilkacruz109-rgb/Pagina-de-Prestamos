import { useEffect, useState } from 'react'
import Pestanas from '../../components/ui/Pestanas'              // sube 2 carpetas: pages/prestamos → src
import Tarjeta from '../../components/ui/Tarjeta'
import Table from '../../components/ui/Table'
import EstadoBadge from '../../components/ui/EstadoBadge'
import Loading from '../../components/feedback/Loading'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorMessage from '../../components/feedback/ErrorMessage'
import { resumenDePrestamo, cuotasDePrestamo, historialPagos } from '../../services/prestamos'
import { dinero, fechaCorta } from '../../utils/format'
import { mensajeDeError } from '../../utils/errores'
import './consultasPrestamo.css'

const PESTANAS = [
    { id: 'resumen', titulo: 'Resumen y balance' },
    { id: 'cuotas', titulo: 'Detalle de cuotas' },
    { id: 'historial', titulo: 'Historial de pagos' },
]

const columnasCuotas = [
    { clave: 'numero_cuota', titulo: '#' },
    { clave: 'fecha_pago', titulo: 'Fecha', render: (f) => fechaCorta(f.fecha_pago) },
    { clave: 'capital', titulo: 'Capital', render: (f) => dinero(f.capital) },
    { clave: 'interes', titulo: 'Interés', render: (f) => dinero(f.interes) },
    { clave: 'seguro', titulo: 'Seguro', render: (f) => dinero(f.seguro) },
    { clave: 'valor_cuota', titulo: 'Cuota', render: (f) => dinero(f.valor_cuota) },
    { clave: 'mora_pendiente', titulo: 'Mora pend.', render: (f) => dinero(f.mora_pendiente) },
    { clave: 'pendiente_total', titulo: 'Pendiente', render: (f) => dinero(f.pendiente_total) },
    { clave: 'dias_atraso', titulo: 'Atraso', render: (f) => (f.dias_atraso ? `${f.dias_atraso} d` : '—') },
    { clave: 'estado_calculado', titulo: 'Estado', render: (f) => <EstadoBadge estado={f.estado_calculado} /> },
]

const columnasPagos = [
    { clave: 'numero', titulo: 'Recibo' },
    { clave: 'fecha', titulo: 'Fecha', render: (f) => fechaCorta(f.fecha) },
    { clave: 'tipo_pago', titulo: 'Tipo' },
    { clave: 'monto_recibido', titulo: 'Recibido', render: (f) => dinero(f.monto_recibido) },
    { clave: 'total_mora', titulo: 'Mora', render: (f) => dinero(f.total_mora) },
    { clave: 'total_interes', titulo: 'Interés', render: (f) => dinero(f.total_interes) },
    { clave: 'total_seguro', titulo: 'Seguro', render: (f) => dinero(f.total_seguro) },
    { clave: 'total_capital', titulo: 'Capital', render: (f) => dinero(f.total_capital) },
    { clave: 'balance_posterior', titulo: 'Balance', render: (f) => dinero(f.balance_posterior) },
    { clave: 'estado', titulo: 'Estado', render: (f) => <EstadoBadge estado={f.estado} /> },
]

function Dato({ etiqueta, valor, alerta }) {
    return (
    <div className={`dato ${alerta ? 'alerta' : ''}`}>
        <span>{etiqueta}</span>
        <strong>{valor}</strong>
    </div>
    )
}

// Consultas que se habilitan al seleccionar un préstamo en el módulo de recibos
export default function ConsultasPrestamo({ prestamo, pestanaInicial = 'resumen' }) {
    const [pestana, setPestana] = useState(pestanaInicial)
    const [datos, setDatos] = useState(null) // { resumen, cuotas, pagos }
    const [error, setError] = useState('')

    useEffect(() => {
    let vigente = true
    setDatos(null)
    setError('')

    // Aviso en consola: confirma que el componente se montó con el préstamo correcto
    console.log('ConsultasPrestamo montado con:', prestamo)

    Promise.all([resumenDePrestamo(prestamo.id), cuotasDePrestamo(prestamo.id), historialPagos(prestamo.id)])
        .then(([resumen, cuotas, pagos]) => {
        // Aviso en consola: confirma que las tres consultas respondieron
        console.log('Datos del préstamo:', { resumen, cuotas, pagos })
        if (vigente) setDatos({ resumen, cuotas, pagos })
        })
        .catch((e) => {
        // Aviso en consola: muestra el error real, aunque el mensaje venga vacío
        console.error('Error al cargar el préstamo:', e)
        if (vigente) setError(mensajeDeError(e) || 'No se pudo cargar el préstamo.')
        })

    return () => { vigente = false }
    }, [prestamo.id])

    const r = datos?.resumen

    return (
    <Tarjeta>
        <div className="cabecera-prestamo">
        <div>
            <h2 className="subtitulo">Préstamo {prestamo.numero}</h2>
            <p>{prestamo.cliente} · {prestamo.documento} · {prestamo.tipo}</p>
        </div>
        <EstadoBadge estado={prestamo.estado} />
        </div>

        <Pestanas pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} />
        <ErrorMessage mensaje={error} />
        {!datos && !error && <Loading />}

        {datos && pestana === 'resumen' && (
        <div className="resumen-grid">
            <Dato etiqueta="Monto original" valor={dinero(prestamo.monto)} />
            <Dato etiqueta="Tasa mensual" valor={`${prestamo.tasa}%`} />
            <Dato etiqueta="Capital pendiente" valor={dinero(r.capital_pendiente)} />
            <Dato etiqueta="Interés pendiente" valor={dinero(r.interes_pendiente)} />
            <Dato etiqueta="Seguro pendiente" valor={dinero(r.seguro_pendiente)} />
            <Dato etiqueta="Mora pendiente" valor={dinero(r.mora_pendiente)} alerta={r.mora_pendiente > 0} />
            <Dato etiqueta="Balance a la fecha" valor={dinero(r.balance_a_la_fecha)} />
            <Dato etiqueta="Balance general" valor={dinero(r.balance_general)} />
            <Dato etiqueta="Cuotas pagadas" valor={`${r.cuotas_pagadas} de ${r.cuotas_total}`} />
            <Dato etiqueta="Cuotas vencidas" valor={r.cuotas_vencidas} alerta={r.cuotas_vencidas > 0} />
            <Dato
            etiqueta="Próxima cuota"
            valor={r.proxima_cuota ? `${fechaCorta(r.proxima_cuota.fecha_pago)} · ${dinero(r.proxima_cuota.pendiente_total)}` : 'Sin cuotas pendientes'}
            />
        </div>
        )}

        {datos && pestana === 'cuotas' && (
        <div className="tabla-scroll">
            <Table columnas={columnasCuotas} filas={datos.cuotas} />
        </div>
        )}

        {datos && pestana === 'historial' && (
        datos.pagos.length === 0
            ? <EmptyState mensaje="Este préstamo todavía no tiene pagos." />
            : <div className="tabla-scroll"><Table columnas={columnasPagos} filas={datos.pagos} /></div>
        )}
    </Tarjeta>
    )
}
