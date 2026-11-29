export const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100

// Fecha local de hoy como 'YYYY-MM-DD'
export function hoyISO() {
    const d = new Date()
    const dos = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000)

// Agrega a la cuota su estado "en vivo": pendientes, mora y días de atraso.
export function enriquecerCuota(cuota, prestamo, hoy = hoyISO()) {
    const pendiente_capital = redondear(cuota.capital - cuota.capital_pagado)
    const pendiente_interes = redondear(cuota.interes - cuota.interes_pagado)
    const pendiente_seguro = redondear(cuota.seguro - cuota.seguro_pagado)
    const esta_pagada = pendiente_capital <= 0 && pendiente_interes <= 0 && pendiente_seguro <= 0
    const vence = cuota.fecha_pago < hoy

    // mora: por cada cuota vencida, % de la cuota o monto fijo (menos lo ya pagado)
    let mora_vencida = 0
    if (vence && !esta_pagada) {
        mora_vencida = prestamo.tipo_mora === 'porcentaje'
            ? redondear((cuota.valor_cuota * prestamo.valor_mora) / 100)
            : prestamo.valor_mora
    }
    const mora_pendiente = Math.max(0, redondear(Math.max(cuota.mora_acumulada ?? 0, mora_vencida) - cuota.mora_pagada))

    let estado_calculado = 'Pendiente'
    if (esta_pagada) estado_calculado = 'Pagada'
    else if (vence) estado_calculado = 'Vencida'
    else if (cuota.capital_pagado + cuota.interes_pagado + cuota.seguro_pagado > 0) estado_calculado = 'Parcial'

    return {
        ...cuota,
        pendiente_capital, pendiente_interes, pendiente_seguro, mora_pendiente,
        pendiente_total: redondear(pendiente_capital + pendiente_interes + pendiente_seguro + mora_pendiente),
        estado_calculado,
        dias_atraso: !esta_pagada && vence ? diasEntre(cuota.fecha_pago, hoy) : 0,
    }
}

// Balance del préstamo a partir de sus cuotas ya enriquecidas.
export function resumirPrestamo(prestamo, cuotas, hoy = hoyISO()) {
    const suma = (lista, campo) => redondear(lista.reduce((t, c) => t + c[campo], 0))
    const exigibles = cuotas.filter((c) => c.fecha_pago <= hoy)
    const abiertas = cuotas.filter((c) => c.estado_calculado !== 'Pagada')
    const extras = (lista) => suma(lista, 'pendiente_interes') + suma(lista, 'pendiente_seguro') + suma(lista, 'mora_pendiente')
    const proxima = abiertas[0] ?? null

    return {
        capital_pendiente: prestamo.capital_pendiente,
        interes_pendiente: suma(cuotas, 'pendiente_interes'),
        seguro_pendiente: suma(cuotas, 'pendiente_seguro'),
        mora_pendiente: suma(cuotas, 'mora_pendiente'),
        balance_a_la_fecha: redondear(prestamo.capital_pendiente + extras(exigibles)),
        balance_general: redondear(prestamo.capital_pendiente + extras(cuotas)),
        cuotas_pagadas: cuotas.filter((c) => c.estado_calculado === 'Pagada').length,
        cuotas_vencidas: cuotas.filter((c) => c.estado_calculado === 'Vencida').length,
        cuotas_total: cuotas.length,
        proxima_cuota: proxima && {
            numero_cuota: proxima.numero_cuota,
            fecha_pago: proxima.fecha_pago,
            valor_cuota: proxima.valor_cuota,
            pendiente_total: proxima.pendiente_total,
            estado: proxima.estado_calculado,
        },
    }
}