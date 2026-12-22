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
  saveResult: (outputPath: string) => ipcRenderer.invoke('save-result', { outputPath }),
  resolveOutputPath: (payload: { input: string; vadThreshold: string }) =>
    ipcRenderer.invoke('resolve-output-path', payload),
  getPathsForFiles: (files: File[]) =>
    files.map((f) => webUtils.getPathForFile(f)).filter((p): p is string => Boolean(p)),
})
