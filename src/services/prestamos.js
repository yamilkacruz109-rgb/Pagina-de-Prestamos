import { api, ErrorApi } from './api'
import { USAR_MOCK } from './config'
import { pausa } from './mockDb'
import { _personasMock } from './clientes'
import { enriquecerCuota, resumirPrestamo, redondear } from '../utils/prestamoCalculos'

function sumarMeses(iso, n) {
    const [a, m, d] = iso.split('-').map(Number)
    const total = m - 1 + n
    const anio = a + Math.floor(total / 12)
    const mes = total % 12
    const ultimo = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate()
    return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(Math.min(d, ultimo)).padStart(2, '0')}`
}

// Montos pensados para respetar el límite de crédito de cada cliente (clientes.js).
const CONFIG = [
    { id: 1, cliente_id: 1, tipo: 'Personal', monto: 30000, plazo: 6, tasa: 5, apertura: '2026-06-15', primerPago: '2026-07-15', pagadas: 4, estado: 'Activo', mora: ['porcentaje', 5], seguro: 150 },
    { id: 2, cliente_id: 3, tipo: 'Vehículo', monto: 36000, plazo: 12, tasa: 3, apertura: '2026-02-01', primerPago: '2026-03-01', pagadas: 8, parcial: true, estado: 'Activo', mora: ['porcentaje', 5], seguro: 300 },
    { id: 3, cliente_id: 1, tipo: 'Comercial', monto: 60000, plazo: 10, tasa: 4, apertura: '2026-09-01', primerPago: '2026-10-01', pagadas: 2, estado: 'Activo', mora: ['monto', 250], seguro: 0 },
    { id: 4, cliente_id: 3, tipo: 'Personal', monto: 15000, plazo: 6, tasa: 5, apertura: '2026-03-10', primerPago: '2026-04-10', pagadas: 6, estado: 'Saldado', mora: ['porcentaje', 5], seguro: 0 },
    { id: 5, cliente_id: 1, tipo: 'Personal', monto: 20000, plazo: 4, tasa: 5, apertura: '2026-01-05', primerPago: '2026-02-05', pagadas: 4, estado: 'Renovado', mora: ['porcentaje', 5], seguro: 0 },
    { id: 6, cliente_id: 3, tipo: 'Comercial', monto: 25000, plazo: 5, tasa: 4, apertura: '2026-10-20', primerPago: '2026-11-20', pagadas: 0, estado: 'Activo', mora: ['porcentaje', 5], seguro: 100 },
    { id: 7, cliente_id: 1, tipo: 'Vehículo', monto: 30000, plazo: 6, tasa: 2, apertura: '2026-11-01', primerPago: '2026-12-01', pagadas: 0, estado: 'Activo', mora: ['porcentaje', 3], seguro: 200 },
    { id: 8, cliente_id: 3, tipo: 'Personal', monto: 8000, plazo: 4, tasa: 5, apertura: '2026-08-01', primerPago: '2026-09-01', pagadas: 3, estado: 'Activo', mora: ['porcentaje', 5], seguro: 0 },
]

const prestamosMock = []
const cuotasMock = {} // prestamo_id -> cuotas "crudas" (sin estado calculado)
const recibosMock = []

CONFIG.forEach((c) => {
    // nombre y documento salen de los clientes de prueba de clientes.js
    const persona = _personasMock().find((x) => x.id === c.cliente_id)
    const cliente = `${persona.nombres} ${persona.apellidos}`
    const documento = persona.numero_documento
    const capitalCuota = redondear(c.monto / c.plazo)
    const capitales = Array.from({ length: c.plazo }, (_, i) => (i < c.plazo - 1 ? capitalCuota : redondear(c.monto - capitalCuota * (c.plazo - 1))))
    const interes = redondear((c.monto * c.tasa) / 100)
    let balance = c.monto

    cuotasMock[c.id] = capitales.map((capital, i) => {
        const numero = i + 1
        balance = redondear(balance - capital)
        const pagada = numero <= c.pagadas
        const parcial = !pagada && c.parcial && numero === c.pagadas + 1 // solo interés y seguro
        const cuota = {
            id: c.id * 100 + numero, prestamo_id: c.id, numero_cuota: numero,
            fecha_pago: sumarMeses(c.primerPago, i), capital, interes, seguro: c.seguro,
            valor_cuota: redondear(capital + interes + c.seguro), mora_acumulada: 0,
            capital_pagado: pagada ? capital : 0,
            interes_pagado: pagada || parcial ? interes : 0,
            seguro_pagado: pagada || parcial ? c.seguro : 0,
            mora_pagada: 0, balance,
        }
        if (cuota.capital_pagado + cuota.interes_pagado + cuota.seguro_pagado > 0) {
            recibosMock.push({
                id: 0, prestamo_id: c.id, cliente, fecha: cuota.fecha_pago, tipo_pago: 'normal',
                monto_recibido: redondear(cuota.capital_pagado + cuota.interes_pagado + cuota.seguro_pagado),
                total_mora: 0, total_interes: cuota.interes_pagado, total_seguro: cuota.seguro_pagado,
                total_capital: cuota.capital_pagado, balance_posterior: redondear(c.monto - capitales.slice(0, pagada ? numero : numero - 1).reduce((t, x) => t + x, 0)),
                estado: 'Activo', cobrado_por: 'admin', cuotas: [numero],
            })
        }
        return cuota
    })

    prestamosMock.push({
        id: c.id, numero: `PR-${String(c.id).padStart(4, '0')}`, cliente_id: c.cliente_id, cliente,
        documento, tipo: c.tipo, monto: c.monto, plazo: c.plazo, tasa: c.tasa,
        fecha_apertura: c.apertura, estado: c.estado, tipo_mora: c.mora[0], valor_mora: c.mora[1],
        capital_pendiente: redondear(c.monto - capitales.slice(0, c.pagadas).reduce((t, x) => t + x, 0)),
    })
})
recibosMock.forEach((r, i) => {
    r.id = i + 1
    r.numero = `RI-${String(i + 1).padStart(5, '0')}`
    const p = prestamosMock.find((x) => x.id === r.prestamo_id)
    r.prestamo = p.numero
})
export const _recibosMock = recibosMock // lo usa services/recibos.js

// consultas
const buscaEnTexto = (texto, ...partes) => partes.join(' ').toLowerCase().includes(texto.trim().toLowerCase())

function cuotasCalculadas(id) {
    const prestamo = prestamosMock.find((p) => p.id === id)
    return (cuotasMock[id] ?? []).map((c) => enriquecerCuota(c, prestamo))
}

async function buscar(texto, soloActivos) {
    if (!USAR_MOCK) return api(`/prestamos?q=${encodeURIComponent(texto)}${soloActivos ? '&estado=Activo' : ''}`)
    await pausa()
    return prestamosMock
        .filter((p) => !soloActivos || p.estado === 'Activo')
        .filter((p) => buscaEnTexto(texto, p.numero, p.cliente, p.documento))
        .sort((a, b) => b.fecha_apertura.localeCompare(a.fecha_apertura) || b.id - a.id)
        .map((p) => {
            const proxima = cuotasCalculadas(p.id).find((c) => c.estado_calculado !== 'Pagada')
            return { id: p.id, numero: p.numero, cliente: p.cliente, documento: p.documento, tipo: p.tipo, monto: p.monto, capital_pendiente: p.capital_pendiente, estado: p.estado, proximo_pago: proxima?.fecha_pago ?? null }
        })
}

// Funciones con referencia fija: ModalConsulta las usa en un useEffect y no deben cambiar entre renders
export const buscarPrestamos = (texto = '') => buscar(texto, false)
export const buscarPrestamosActivos = (texto = '') => buscar(texto, true)

export async function obtenerPrestamo(id) {
    if (!USAR_MOCK) return api(`/prestamos/${id}`)
    await pausa()
    const p = prestamosMock.find((x) => x.id === id)
    if (!p) throw new ErrorApi(404, 'Préstamo no encontrado')
    return { ...p }
}

export async function cuotasDePrestamo(id) {
    if (!USAR_MOCK) return api(`/prestamos/${id}/cuotas`)
    await pausa()
    return cuotasCalculadas(id)
}

export async function resumenDePrestamo(id) {
    if (!USAR_MOCK) return api(`/prestamos/${id}/resumen`)
    await pausa()
    const prestamo = prestamosMock.find((p) => p.id === id)
    if (!prestamo) throw new ErrorApi(404, 'Préstamo no encontrado')
    return resumirPrestamo(prestamo, cuotasCalculadas(id))
}

export async function historialPagos(id) {
    if (!USAR_MOCK) return api(`/prestamos/${id}/pagos`)
    await pausa()
    return recibosMock.filter((r) => r.prestamo_id === id).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)
}