import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  // StrictMode avisa de errores comunes en desarrollo
  <StrictMode>
    <App />
  </StrictMode>,
)