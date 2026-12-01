import { validarDocumento, normalizarDocumento, telefonoValido } from './mascaras'

const vacio = (v) => !String(v ?? '').trim()
const req = (v) => (vacio(v) ? 'Campo obligatorio' : '')
// Quita los campos sin error, para que el objeto solo contenga lo que está mal
const sinVacios = (obj) => Object.fromEntries(Object.entries(obj).filter(([, msg]) => msg))

function validarCorreo(v) {
    if (vacio(v)) return 'Campo obligatorio'
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Correo no válido'
}

function validarFechaNacimiento(v) {
    if (vacio(v)) return 'Campo obligatorio'
    const [a, m, d] = v.split('-').map(Number)
    const hoy = new Date()
    let edad = hoy.getFullYear() - a
    const yaCumplio = hoy.getMonth() + 1 > m || (hoy.getMonth() + 1 === m && hoy.getDate() >= d)
    if (!yaCumplio) edad -= 1
    return edad >= 18 && edad < 120 ? '' : 'Debe ser mayor de 18 años'
}

export function validarTelefonos(lista) {
    const llenos = lista.filter((t) => !vacio(t.numero))
    if (llenos.length === 0) return 'Agrega al menos un teléfono'
    if (llenos.some((t) => !telefonoValido(t.numero))) return 'Hay teléfonos con formato inválido (000-000-0000)'
    if (llenos.filter((t) => t.principal).length !== 1) return 'Marca exactamente un teléfono como principal'
    return ''
}

function camposPersona(p, tipos) {
    const tipo = tipos.find((t) => t.id === Number(p.tipo_documento_id))
    return sinVacios({
    tipo_documento_id: req(p.tipo_documento_id),
    numero_documento: validarDocumento(tipo, p.numero_documento),
    nombres: req(p.nombres),
    apellidos: req(p.apellidos),
    nacionalidad_id: req(p.nacionalidad_id),
    fecha_nacimiento: validarFechaNacimiento(p.fecha_nacimiento),
    estado_civil: req(p.estado_civil),
    correo: validarCorreo(p.correo),
    estado: req(p.estado),

    })
}
const camposDireccion = (p) =>
    sinVacios({ direccion: req(p.direccion), referencia_direccion: req(p.referencia_direccion) })

function camposLaborales(l) {
    return sinVacios({
    empresa: req(l.empresa),
    cargo_ocupacion: req(l.cargo_ocupacion),
    tiempo_laborando: req(l.tiempo_laborando),
    sueldo: Number(l.sueldo) > 0 ? '' : 'Indica un sueldo mayor a 0',
    telefono_empresa: telefonoValido(l.telefono_empresa) ? '' : 'Teléfono inválido (000-000-0000)',
    direccion_empresa: req(l.direccion_empresa),
    })
}

export function validarCliente(c, tipos) {
    const errores = {
    generales: camposPersona(c, tipos),
    direccion: camposDireccion(c),
    telefonos: sinVacios({ general: validarTelefonos(c.telefonos) }),
    credito: sinVacios({
        limite_credito: Number(c.limite_credito) > 0 ? '' : 'Indica un límite mayor a 0',
        clasificacion: req(c.clasificacion),
    }),
    laboral: camposLaborales(c.laboral),
    familiares: {},
    referencias: {},
    garante: {},
    }

    c.familiares.forEach((f, i) => {
    if (![f.nombre, f.parentesco, f.telefono, f.direccion].some((x) => !vacio(x))) return
    if (vacio(f.nombre)) errores.familiares[`f${i}_nombre`] = 'Campo obligatorio'
    if (vacio(f.parentesco)) errores.familiares[`f${i}_parentesco`] = 'Campo obligatorio'
    if (!telefonoValido(f.telefono)) errores.familiares[`f${i}_telefono`] = 'Teléfono inválido (000-000-0000)'
    })

    c.referencias.forEach((r, i) => {
    if (vacio(r.nombre)) errores.referencias[`r${i}_nombre`] = 'Campo obligatorio'
    if (!telefonoValido(r.telefono)) errores.referencias[`r${i}_telefono`] = 'Teléfono inválido (000-000-0000)'
    })

    const g = c.garante
    if (!g) {
    errores.garante.general = 'Debes registrar un garante'
    } else {
    Object.assign(
        errores.garante,
        camposPersona(g, tipos),
        camposDireccion(g),
        camposLaborales(g.laboral),
    )
    const tel = validarTelefonos(g.telefonos)
    if (tel) errores.garante.telefonos = tel
    if (normalizarDocumento(g.numero_documento) === normalizarDocumento(c.numero_documento)) {
        errores.garante.numero_documento = 'El garante no puede ser la misma persona que el cliente'
    }
    }
    return errores
}

export const hayErrores = (errores) =>
    Object.values(errores).some((seccion) => Object.keys(seccion).length > 0)