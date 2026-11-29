import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Loading from '../components/feedback/Loading'
import ErrorMessage from '../components/feedback/ErrorMessage'
import { resumenClientes } from '../services/clientes'
import { mensajeDeError } from '../utils/errores'
import './inicio.css'

const dinero = new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    maximumFractionDigits: 0,
})

// Iconos simples (trazo) para no depender de ninguna librería
const Icono = ({ children }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
    </svg>
)
const iconos = {
    clientes: <Icono><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2 .7 3.5 2.6 3.5 5.6" /></Icono>,
    activos: <Icono><circle cx="12" cy="12" r="9" /><path d="m8 12.5 3 3 5-6" /></Icono>,
    garante: <Icono><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></Icono>,
    total: <Icono><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></Icono>,
    cliente: <Icono><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" /><path d="M19 3v4M17 5h4" /></Icono>,
    prestamo: <Icono><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></Icono>,
    pago: <Icono><circle cx="12" cy="12" r="9" /><path d="M9 15.5c.7.9 1.8 1.5 3 1.5 1.7 0 3-.9 3-2.2 0-3-6-1.6-6-4.6C9 9 10.3 8 12 8c1.2 0 2.3.5 3 1.4M12 6.5V8m0 9v1.5" /></Icono>,
}

// Ilustración del banner: documento con una pila de monedas
function IlustracionBanner() {
    return (
    <svg className="hero-ilustracion" viewBox="0 0 160 140" fill="none" stroke="#fff"
        strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M52 8h56l28 28v90a4 4 0 0 1-4 4H52a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" />
        <path d="M108 8v26a2 2 0 0 0 2 2h26" />
        <path d="M68 52h50M68 68h50M68 84h30" />
        <ellipse cx="30" cy="118" rx="22" ry="7" />
        <path d="M8 118v8c0 4 10 7 22 7s22-3 22-7v-8" />
        <path d="M8 106v12M52 106v12" />
        <ellipse cx="30" cy="106" rx="22" ry="7" />
    </svg>
    )
}

function TarjetaDato({ icono, tono, titulo, valor }) {
    return (
    <article className="dato">
        <div className="dato-cab">
        <span className={`dato-icono dato-${tono}`}>{icono}</span>
        <span>{titulo}</span>
        </div>
        <p className="dato-valor">{valor}</p>
    </article>
    )
}

export default function PantallaInicio() {
    const navegar = useNavigate()
    const [resumen, setResumen] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
    let activo = true
    resumenClientes()
        .then((datos) => activo && setResumen(datos))
        .catch((e) => activo && setError(mensajeDeError(e)))
    return () => { activo = false }
    }, [])

    return (
    <div className="inicio">
        <section className="hero">
        <div>
            <h1>Sistema de Gestión de Préstamos</h1>
            <p>Bienvenido, revisa el resumen de hoy</p>
        </div>
        <IlustracionBanner />
        </section>

        <ErrorMessage mensaje={error} />
        {!resumen && !error && <Loading />}

        {resumen && (
        <>
            <h2 className="inicio-titulo">Resumen general</h2>
            <div className="datos">
            <TarjetaDato icono={iconos.clientes} tono="verde" titulo="Clientes registrados" valor={resumen.total} />
            <TarjetaDato icono={iconos.activos} tono="rosa" titulo="Clientes activos" valor={resumen.activos} />
            <TarjetaDato icono={iconos.garante} tono="azul" titulo="Clientes con garante" valor={resumen.conGarante} />
            <TarjetaDato icono={iconos.total} tono="coral" titulo="Límite de crédito total" valor={dinero.format(resumen.limiteTotal)} />
            </div>

            <h2 className="inicio-titulo">Accesos rápidos</h2>
            <div className="accesos">
            <button type="button" className="acceso" onClick={() => navegar('/clientes', { state: { nuevo: true } })}>
                <span className="acceso-icono">{iconos.cliente}</span>Nuevo cliente
            </button>
            {/* Se activan cuando existan las pantallas de préstamos y pagos */}
            <button type="button" className="acceso" disabled title="Disponible próximamente">
                <span className="acceso-icono">{iconos.prestamo}</span>Nuevo préstamo
            </button>
            <button type="button" className="acceso" disabled title="Disponible próximamente">
                <span className="acceso-icono">{iconos.pago}</span>Registrar pago
            </button>
            </div>

            <section className="movimientos">
            <h2 className="inicio-titulo">Últimos clientes registrados</h2>
            {resumen.recientes.length === 0 ? (
                <p className="vacio">Aún no hay clientes registrados.</p>
            ) : (
                <table>
                <tbody>
                    {resumen.recientes.map((c) => (
                    <tr key={c.id}>
                        <td>{c.nombre}</td>
                        <td className="mov-fecha">{c.documento}</td>
                        <td className="mov-monto">{dinero.format(c.limite)}</td>
                    </tr>
                    ))}
                </tbody>
                </table>
            )}
            </section>
        </>
        )}
    </div>
    )
}