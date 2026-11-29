import { api } from './api'
import { USAR_MOCK } from './config'
import { buscarClientes } from './clientes'

export async function obtenerResumen() {
    if (!USAR_MOCK) return api('/resumen')

    const clientes = await buscarClientes('')
    return {
    clientes: clientes.length,
    prestamosActivos: 42,
    prestamosVencidos: 5,
    totalPrestado: 1250000,
    movimientos: [
        { id: 1, descripcion: 'Pago recibido · Juan Pérez', fecha: '2026-11-27', monto: 4500 },
        { id: 2, descripcion: 'Préstamo desembolsado · Luis Martínez', fecha: '2026-11-26', monto: 50000 },
        { id: 3, descripcion: 'Pago recibido · María Gómez', fecha: '2026-11-25', monto: 3200 },
    ],
    }
}