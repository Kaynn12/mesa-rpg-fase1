import { createRoot } from 'react-dom/client'
import './tema.css'
import Mesa from './mesa/Mesa.jsx'
import { local } from './mesa/exemplo.js'
createRoot(document.getElementById('raiz')).render(<Mesa inicial={local()} />)
