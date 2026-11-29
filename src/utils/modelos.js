export const telefonoVacio = (principal = false) => ({ tipo: 'celular', numero: '', principal })

export const laboralVacio = () => ({
    empresa: '', cargo_ocupacion: '', tiempo_laborando: '', sueldo: '', telefono_empresa: '', direccion_empresa: '',
})

export const personaVacia = () => ({
    id: null,
    tipo_documento_id: '', numero_documento: '',
    nombres: '', apellidos: '', nacionalidad_id: '',
    fecha_nacimiento: '', estado_civil: '', correo: '',
    direccion: '', referencia_direccion: '',
    telefonos: [telefonoVacio(true)],
    laboral: laboralVacio(),
})

const familiarVacio = (tipo) => ({ tipo, nombre: '', parentesco: '', telefono: '', direccion: '' })

export const clienteVacio = () => ({
    ...personaVacia(),
    limite_credito: '', clasificacion: '', estado: 'Activo',
    familiares: [familiarVacio('cercano'), familiarVacio('no convive')],
    referencias: [1, 2, 3].map(() => ({ nombre: '', telefono: '' })),
    garante: null,
})

export function completarPersona(datos) {
    const base = personaVacia()
    return {
    ...base,
    ...datos,
    telefonos: datos.telefonos?.length ? datos.telefonos : base.telefonos,
    laboral: { ...base.laboral, ...datos.laboral },
    }
}

export function completar(datos) {
    const base = clienteVacio()
    return {
    ...base,
    ...completarPersona(datos),
    familiares: base.familiares.map((f, i) => ({ ...f, ...datos.familiares?.[i] })),
    referencias: base.referencias.map((r, i) => ({ ...r, ...datos.referencias?.[i] })),
    garante: datos.garante ? completarPersona(datos.garante) : null,
    }
}