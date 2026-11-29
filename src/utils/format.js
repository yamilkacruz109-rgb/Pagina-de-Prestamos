// Funciones para mostrar dinero y fechas igual en toda la app
const formatoDinero = new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }) //formato dominicano

export const dinero = (n) => formatoDinero.format(n ?? 0) //'?? 0' evita que salga "RD$NaN" cuando el valor viene null o undefined.

// '2026-11-29' -> '29/11/2026'
export function fechaCorta(iso) {
    if (!iso) return '—'
    const [anio, mes, dia] = iso.split('-')
    return `${dia}/${mes}/${anio}`
}