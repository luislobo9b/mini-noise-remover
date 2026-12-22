import { WindowFrame } from './shell'
import { ScrollArea } from './components/ui/scroll-area'
import { DenoiserPage } from './components/denoiser/denoiser-page'
import './styles/app.css'

export default function App() {
  return (
    <WindowFrame title="Supressor de Ruído para Voz">
      <ScrollArea className="h-full">
        <DenoiserPage />
      </ScrollArea>
    </WindowFrame>
  )
}
