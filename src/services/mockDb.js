// Simula la latencia de una red real para ver los estados de "Cargando…"
export const pausa = (ms = 200) => new Promise((resolver) => setTimeout(resolver, ms))