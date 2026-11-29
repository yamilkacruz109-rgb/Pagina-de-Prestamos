import { api, ErrorApi } from './api'
import { USAR_MOCK } from './config'
import { pausa } from './mockDb'
import { normalizarDocumento } from '../utils/mascaras'

const laboral = { empresa: 'Comercial Norte', cargo_ocupacion: 'Empleado', tiempo_laborando: '3 años', sueldo: 35000, telefono_empresa: '809-555-0100', direccion_empresa: 'Av. 27 de Febrero #10' }
const referencias = [1, 2, 3].map((n) => ({ nombre: `Referencia ${n}`, telefono: `809-555-020${n}` }))

const persona = (id, nombres, apellidos, documento, extra = {}) => ({
    id, tipo_documento_id: 1, numero_documento: documento, nombres, apellidos,
    nacionalidad_id: 1, fecha_nacimiento: '1990-05-12', estado_civil: 'Soltero/a',
    correo: `persona${id}@correo.com`, direccion: 'Calle Duarte #5, Santiago',
    referencia_direccion: 'Frente al parque', telefonos: [{ tipo: 'celular', numero: '809-555-0001', principal: true }],
    laboral, es_cliente: false, estado: 'Activo', garante_id: null, ...extra,
})

let personas = [
    persona(1, 'Juan', 'Pérez', '001-1234567-8', { es_cliente: true, garante_id: 2, limite_credito: 100000, clasificacion: 'A', referencias }),
    persona(2, 'María', 'Gómez', '001-7654321-0'),
    persona(3, 'Luis', 'Martínez', '402-1111111-2', { es_cliente: true, garante_id: 2, limite_credito: 50000, clasificacion: 'B', referencias }),
]

const aFila = (p) => ({ id: p.id, documento: p.numero_documento, nombres: p.nombres, apellidos: p.apellidos, estado: p.estado })
const vistaCompleta = (p) => ({ ...p, garante: personas.find((x) => x.id === p.garante_id) ?? null })

function guardarPersona(datos, esCliente) {
    const id = datos.id ?? Math.max(0, ...personas.map((p) => p.id)) + 1
    const anterior = personas.find((p) => p.id === id)
    const registro = { ...anterior, ...datos, id, es_cliente: esCliente || anterior?.es_cliente || false }
    personas = anterior ? personas.map((p) => (p.id === id ? registro : p)) : [...personas, registro]
    return registro
}

export async function buscarClientes(texto = '') {
    if (!USAR_MOCK) return api(`/clientes?q=${encodeURIComponent(texto)}`)
    await pausa()
    const t = texto.trim().toLowerCase()
    return personas
    .filter((p) => p.es_cliente)
    .filter((p) => `${p.numero_documento} ${p.nombres} ${p.apellidos}`.toLowerCase().includes(t))
    .map(aFila)
}

export async function obtenerCliente(id) {
    if (!USAR_MOCK) return api(`/clientes/${id}`)
    await pausa()
    const p = personas.find((x) => x.id === id && x.es_cliente)
    if (!p) throw new ErrorApi(404, 'Cliente no encontrado')
    return vistaCompleta(p)
}

export async function guardarCliente(datos) {
    if (!USAR_MOCK) {
    return datos.id
        ? api(`/clientes/${datos.id}`, { metodo: 'PUT', cuerpo: datos })
        : api('/clientes', { metodo: 'POST', cuerpo: datos })
    }
    await pausa(400)
    const doc = normalizarDocumento(datos.numero_documento)
    if (personas.some((p) => p.id !== datos.id && normalizarDocumento(p.numero_documento) === doc)) {
    throw new ErrorApi(409, 'Ya existe una persona con ese documento', { numero_documento: 'Documento repetido' })
    }
    if (datos.garante && normalizarDocumento(datos.garante.numero_documento) === doc) {
    throw new ErrorApi(400, 'El garante no puede ser el mismo cliente')
    }
    const garanteId = datos.garante ? guardarPersona(datos.garante, false).id : null
    const cliente = guardarPersona({ ...datos, garante: undefined, garante_id: garanteId }, true)
    return vistaCompleta(cliente)
}

export async function buscarPorDocumento(documento, rol) {
    if (!USAR_MOCK) {
    return api(`/clientes/buscar-documento?documento=${encodeURIComponent(documento)}&rol=${rol}`)
    }
    await pausa(150)
    const doc = normalizarDocumento(documento)
    const p = personas.find((x) => normalizarDocumento(x.numero_documento) === doc)
    if (!p) return { existe: false, esCliente: false, esGarante: false, persona: null }
    return {
    existe: true,
    esCliente: p.es_cliente,
    esGarante: personas.some((x) => x.garante_id === p.id),
    persona: vistaCompleta(p),
    }
}

// Resumen para la pantalla de inicio, calculado con los mismos datos de prueba de arriba
export async function resumenClientes() {
    if (!USAR_MOCK) return api('/clientes/resumen')
    await pausa()
    const clientes = personas.filter((p) => p.es_cliente)
    return {
    total: clientes.length,
    activos: clientes.filter((p) => p.estado === 'Activo').length,
    conGarante: clientes.filter((p) => p.garante_id).length,
    limiteTotal: clientes.reduce((suma, p) => suma + (p.limite_credito ?? 0), 0),
    recientes: [...clientes]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5)
        .map((p) => ({
        id: p.id,
        nombre: `${p.nombres} ${p.apellidos}`,
        documento: p.numero_documento,
        limite: p.limite_credito ?? 0,
        })),
    }
    
}

// Lo usa services/prestamos.js (datos de prueba) para tomar nombre y documento del cliente
export const _personasMock = () => personas