import { api, ErrorApi } from './api'
import { USAR_MOCK } from './config'
import { pausa } from './mockDb'

function crearServicioCatalogo(ruta, datosIniciales) {
    let tabla = datosIniciales.map((fila) => ({ ...fila }))

    async function buscar(texto = '') {
    if (!USAR_MOCK) return api(`${ruta}?q=${encodeURIComponent(texto)}`)
    await pausa()
    const t = texto.trim().toLowerCase()
    return tabla.filter((fila) => Object.values(fila).join(' ').toLowerCase().includes(t))
    }

    async function guardar(datos) {
    if (!USAR_MOCK) {
        return datos.id
        ? api(`${ruta}/${datos.id}`, { metodo: 'PUT', cuerpo: datos })
        : api(ruta, { metodo: 'POST', cuerpo: datos })
    }
    await pausa()
    const nombre = datos.nombre.trim().toLowerCase()
    if (tabla.some((f) => f.id !== datos.id && f.nombre.toLowerCase() === nombre)) {
        throw new ErrorApi(409, 'Ya existe un registro con ese nombre', { nombre: 'Nombre repetido' })
    }
    if (datos.id) {
        tabla = tabla.map((f) => (f.id === datos.id ? { ...datos } : f))
        return { ...datos }
    }
    const nuevo = { ...datos, id: Math.max(0, ...tabla.map((f) => f.id)) + 1 }
    tabla = [...tabla, nuevo]
    return { ...nuevo }
    }

    async function activos() {
    const todos = await buscar('')
    return todos.filter((f) => f.estado === 'Activo')
    }

    return { buscar, guardar, activos }
}

export const tiposDocumento = crearServicioCatalogo('/tipos-documento', [
    { id: 1, nombre: 'Cédula', mascara: '000-0000000-0', patron: '^\\d{3}-\\d{7}-\\d$', estado: 'Activo' },
    { id: 2, nombre: 'RNC', mascara: '0-00-00000-0', patron: '^\\d-\\d{2}-\\d{5}-\\d$', estado: 'Activo' },
    { id: 3, nombre: 'Pasaporte', mascara: '', patron: '^[A-Z0-9]{6,9}$', estado: 'Activo' },
])

export const nacionalidades = crearServicioCatalogo('/nacionalidades', [
    { id: 1, nombre: 'Dominicana', estado: 'Activo' },
    { id: 2, nombre: 'Haitiana', estado: 'Activo' },
    { id: 3, nombre: 'Venezolana', estado: 'Activo' },
    { id: 4, nombre: 'Colombiana', estado: 'Activo' },
    { id: 5, nombre: 'Estadounidense', estado: 'Activo' },
])

export const tiposPrestamo = crearServicioCatalogo('/tipos-prestamo', [
    { id: 1, nombre: 'Personal', descripcion: 'Préstamo de consumo para personas', estado: 'Activo' },
    { id: 2, nombre: 'Vehículo', descripcion: 'Financiamiento de vehículos', estado: 'Activo' },
    { id: 3, nombre: 'Comercial', descripcion: 'Capital de trabajo para negocios', estado: 'Activo' },
])