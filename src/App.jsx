import { RouterProvider } from 'react-router-dom'  //conecta el router con React y decide qué pantalla mostrar según la URL
import { router } from './Rutas'


export default function App() {  
  return <RouterProvider router={router} />  //pasa el router a RouterProvider: él se encarga de leer la URL y dibujar la ruta que toca
}  