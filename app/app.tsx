import { WindowFrame } from './shell'
import { ScrollArea } from './components/ui/scroll-area'
import { Welcome } from './components/welcome'
import './styles/app.css'

export default function App() {
  return (
    <WindowFrame title="Supressor de Ruído para Voz">
      <ScrollArea className="h-full">
        <Welcome />
      </ScrollArea>
    </WindowFrame>
  )
}
