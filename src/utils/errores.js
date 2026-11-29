// Convierte cualquier error en un texto que el usuario pueda entender.
// Se usa en los catch de las pantallas para mostrar el aviso en pantalla.
export function mensajeDeError(error) {
    if (error?.mensaje) return error.mensaje //Si el backend ya mandó un mensaje claro, se usa ese.
    if (error instanceof TypeError) return 'No se pudo conectar con el servidor. Revisa tu conexión.' //error de conexion
    return 'Ocurrió un error inesperado. Intenta de nuevo.' // otro error
}