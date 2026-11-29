import { Outlet, NavLink } from 'react-router-dom'

export default function MenuLateral() {
    return (
    <div className="app">
        <aside className="menu">
        <h1 className="menu-logo">Préstamos</h1>
        <nav>
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/clientes">Clientes</NavLink>
            <NavLink to="/recibos">Consulta: Prestamos y Recibos</NavLink>
            <span className="menu-grupo">Catálogos</span>
            <NavLink to="/catalogos/tipos-prestamo">Tipos de préstamo</NavLink>
            <NavLink to="/catalogos/nacionalidades">Nacionalidades</NavLink>
            <NavLink to="/catalogos/tipos-documento">Tipos de documento</NavLink>

        </nav>
        </aside>
        <main className="contenido">
        <Outlet /> {/* es el hueco donde React mete el contenido de la página con la ruta escrita*/}
        </main>
    </div>
    )
}