import { createBrowserRouter } from 'react-router-dom'
import MenuLateral from './layouts/MenuLateral'                  
import PantallaInicio from './pages/PantallaInicio'              
import Error404 from './components/feedback/Error404.jsx'                          
import ListadoClientes from './pages/Clientes/ListadoClientes'   
import PaginaCatalogo from './pages/catalogos/PaginaCatalogo'    
import { CATALOGOS } from './pages/catalogos/catalogosConfig'   
import RecibosPage from './pages/recibos/recibosPage'            

export const router = createBrowserRouter([
    {
    path: '/',                          // ruta raíz: todo lo que esté en children se muestra dentro del menú
    element: <MenuLateral />,           // el menú lateral envuelve a las páginas hijas (con <Outlet />)
    children: [
      { index: true, element: <PantallaInicio /> },   
      { path: 'clientes', element: <ListadoClientes /> },
        { path: 'catalogos/tipos-prestamo', element: <PaginaCatalogo key="tp" config={CATALOGOS.tiposPrestamo} /> },
        { path: 'catalogos/nacionalidades', element: <PaginaCatalogo key="nac" config={CATALOGOS.nacionalidades} /> },
        { path: 'catalogos/tipos-documento', element: <PaginaCatalogo key="td" config={CATALOGOS.tiposDocumento} /> },
      { path: 'recibos', element: <RecibosPage /> },
    ],
    },
  { path: '*', element: <Error404 /> },   // cualquier URL que no exista
])
