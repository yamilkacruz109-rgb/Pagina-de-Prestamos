const BASE = import.meta.env.VITE_API_URL ?? '/api'

export class ErrorApi extends Error {
    constructor(status, mensaje, campos = {}) {
    super(mensaje)
    this.status = status
    this.mensaje = mensaje
    this.campos = campos 
    }
}

export async function api(ruta, { metodo = 'GET', cuerpo } = {}) {
    const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    credentials: 'include',
    })
    const datos = await respuesta.json().catch(() => null)

    if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos?.mensaje ?? 'Error en el servidor', datos?.campos)
    }
    return datos
}