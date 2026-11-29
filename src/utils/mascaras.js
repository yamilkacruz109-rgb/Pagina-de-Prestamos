export function normalizarDocumento(valor = '') {
    return valor.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
}

export function aplicarMascara(valor, mascara) {
    const limpio = valor.replace(/\D/g, '')
    let resultado = ''
    let pos = 0
    for (const caracter of mascara) {
    if (pos >= limpio.length) break
    resultado += caracter === '0' ? limpio[pos++] : caracter
    }
    return resultado
}

export function formatearDocumento(tipo, texto) {
    if (!tipo) return texto
    if (tipo.mascara) return aplicarMascara(texto, tipo.mascara)
    return normalizarDocumento(texto).slice(0, 9)
}

export function validarDocumento(tipo, valor) {
    if (!tipo) return 'Selecciona primero el tipo de documento'
    if (!valor) return 'El documento es obligatorio'
    if (!new RegExp(tipo.patron).test(valor)) {
    return tipo.mascara
        ? `Formato inválido. Usa ${tipo.mascara.replaceAll('0', '#')}`
        : 'Formato inválido (6 a 9 letras o números)'
    }
    return ''
}

export const MASCARA_TELEFONO = '000-000-0000'
export const formatearTelefono = (texto) => aplicarMascara(texto, MASCARA_TELEFONO)
export const telefonoValido = (numero) => /^\d{3}-\d{3}-\d{4}$/.test(numero)