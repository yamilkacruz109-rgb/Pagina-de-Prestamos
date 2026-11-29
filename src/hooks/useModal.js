// Hook propio para manejar un modal sin repetir el mismo useState
import { useState, useCallback } from 'react'

export default function useModal() {
    const [abierto, setAbierto] = useState(false) // Empieza en false: al entrar a la pantalla no hay nada abierto.
    const abrir = useCallback(() => setAbierto(true), [])// useCallback con [] guarda la misma función entre renders,
    const cerrar = useCallback(() => setAbierto(false), [])
    return { abierto, abrir, cerrar } // modal.abierto, modal.abrir() y modal.cerrar()
}