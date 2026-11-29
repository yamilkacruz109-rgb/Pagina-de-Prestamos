// src/services/recibos.js
// Funciones para hablar con el backend sobre recibos (pagos)
import { api } from './api' 

// Busca recibos según los filtros del modal (número, cliente, fecha...)
export async function buscarRecibos(filtros = {}) {
  const params = new URLSearchParams(filtros) // convierte el objeto en ?clave=valor
  const res = await api.get(`/recibos?${params}`) // llama al backend
    return res.data
}

// Trae un recibo por su id
export async function obtenerRecibo(id) {
    const res = await api.get(`/recibos/${id}`)
    return res.data
}
