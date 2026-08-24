import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'leaflet/dist/leaflet.css'
import WorldMap from './WorldMap.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WorldMap />
  </StrictMode>,
)
