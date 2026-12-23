import { contextBridge, ipcRenderer, webUtils, type IpcRendererEvent } from 'electron'
import { exposeConveyor } from 'electron-conveyor/preload'

// Expose the minimal conveyor bridge (invoke + subscribe) to the renderer.
// The typed client Proxy is built renderer-side over this.
exposeConveyor()

// Expõe a API de processamento de vídeo ao renderer (conforme PLANO_ELECTRON_MLT.md).
contextBridge.exposeInMainWorld('videoApi', {
  processVideo: (payload: {
    input: string
    output: string
    params: { vadThreshold: string; vadGracePeriod: string; retroactiveVadGracePeriod: string }
  }) => ipcRenderer.invoke('process-video', payload),
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  checkMelt: () => ipcRenderer.invoke('check-melt'),
  onProcessProgress: (callback: (percent: number) => void) => {
    const listener = (_event: IpcRendererEvent, percent: number) => callback(percent)
    ipcRenderer.on('process-progress', listener)
    return () => ipcRenderer.removeListener('process-progress', listener)
  },
  cancelProcess: () => ipcRenderer.invoke('cancel-process'),
  resolveOutputPath: (payload: { input: string; vadThreshold: string }) =>
    ipcRenderer.invoke('resolve-output-path', payload),
  getPathsForFiles: (files: File[]) =>
    files.map((f) => webUtils.getPathForFile(f)).filter((p): p is string => Boolean(p)),
  readFileAsBlob: (path: string) => ipcRenderer.invoke('read-file-blob', path),
  showInFolder: (filePath: string) => ipcRenderer.invoke('show-in-folder', filePath),
  openPath: (filePath: string) => ipcRenderer.invoke('open-path', filePath),
  // Sinaliza o renderer quando o fechamento da janela é barrado por um processo em andamento,
  // para que o modal de confirmação (shadcn) seja exibido em vez do modal nativo do Windows.
  onClosePending: (callback: () => void) => {
    const listener = (_event: IpcRendererEvent) => callback()
    ipcRenderer.on('close-pending', listener)
    return () => ipcRenderer.removeListener('close-pending', listener)
  },
  // Confirma o fechamento após o usuário optar por sair cancelando o processo: define a flag que
  // libera o fechamento e fecha a janela.
  confirmClose: () => ipcRenderer.invoke('confirm-close'),
})
